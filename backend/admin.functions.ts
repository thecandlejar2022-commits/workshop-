import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import {
  formatRegistrationId,
  todayDateStamp,
  todayIso,
  validateQuickRegistration,
  workshop,
} from "@/lib/workshop";
import {
  assertAdmin,
  endAdminSession,
  isAdminConfigured,
  isAdminRequest,
  startAdminSession,
} from "./auth";
import { type Db, getDb } from "./db";
import type { AdminRegistrationRecord, RegistrationStatus, VenueRecord } from "./store";

// NOTE: SQL here must run on both MySQL and SQLite (see db.ts): plain `?` placeholders,
// no INSERT OR IGNORE / datetime() / dialect-specific functions.

type VenueRow = {
  id: string;
  name: string;
  location: string;
  workshop_date: string;
  amount: number;
};

type SlotRow = {
  venue_id: string;
  slot_label: string;
};

type RegistrationRow = {
  id: string;
  name: string;
  contact: string;
  email: string;
  venue_id: string | null;
  venue_name: string;
  time_slot: string;
  status: RegistrationStatus;
  created_at: string;
};

// ---- Input schemas (server functions receive untrusted input) ----

const text = (max: number) => z.string().trim().max(max);
const requiredText = (max: number, message: string) => text(max).min(1, message);
const isoDate = z
  .string()
  .trim()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Use a valid date.");
const idSchema = z.object({ id: requiredText(64, "ID is required.") });

const registrationInput = z.object({
  name: text(120),
  contact: text(20),
  email: text(200),
  venue: text(120),
  timeSlot: text(80),
});

const venueInput = z.object({
  name: requiredText(120, "Venue name cannot be empty."),
  location: requiredText(200, "Location cannot be empty."),
  date: isoDate,
  amount: z.coerce
    .number()
    .int("Amount must be a whole number.")
    .positive("Amount must be greater than zero.")
    .max(1_000_000),
  slots: z.array(text(80)).max(30),
});

const statusInput = z.object({
  id: requiredText(64, "ID is required."),
  status: z.enum(["demo-pending", "confirmed", "cancelled"]),
});

// ---- Helpers ----

const nowIso = () => new Date().toISOString();

async function readAllVenues(db: Db): Promise<VenueRecord[]> {
  const venueRows = await db.all<VenueRow>(
    "SELECT id, name, location, workshop_date, amount FROM venues ORDER BY created_at ASC, id ASC",
  );
  const slotRows = await db.all<SlotRow>(
    "SELECT venue_id, slot_label FROM venue_slots ORDER BY id ASC",
  );
  const slotsByVenue = new Map<string, string[]>();
  for (const row of slotRows) {
    const list = slotsByVenue.get(row.venue_id) ?? [];
    list.push(row.slot_label);
    slotsByVenue.set(row.venue_id, list);
  }
  return venueRows.map((v) => ({
    id: v.id,
    name: v.name,
    location: v.location,
    date: v.workshop_date,
    amount: Number(v.amount),
    slots: slotsByVenue.get(v.id) ?? [],
  }));
}

async function readAllRegistrations(db: Db): Promise<AdminRegistrationRecord[]> {
  const rows = await db.all<RegistrationRow>(
    "SELECT id, name, contact, email, venue_id, venue_name, time_slot, status, created_at FROM registrations ORDER BY created_at DESC, id DESC",
  );
  return rows.map((r) => ({
    id: r.id,
    name: r.name,
    contact: r.contact,
    email: r.email,
    venue: r.venue_id ?? "",
    venueName: r.venue_name,
    timeSlot: r.time_slot,
    status: r.status,
    createdAt: String(r.created_at),
  }));
}

async function findVenue(db: Db, venueId: string): Promise<VenueRecord | undefined> {
  return (await readAllVenues(db)).find((v) => v.id === venueId);
}

/** Same rules as the public form, plus the venue must exist and offer the chosen slot. */
async function assertValidRegistration(
  db: Db,
  data: z.infer<typeof registrationInput>,
): Promise<VenueRecord> {
  const errors = validateQuickRegistration(data);
  const firstError = Object.values(errors)[0];
  if (firstError) throw new Error(firstError);
  const venue = await findVenue(db, data.venue);
  if (!venue) throw new Error("The selected venue is no longer available.");
  if (!venue.slots.includes(data.timeSlot))
    throw new Error("The selected time slot is not available for this venue.");
  return venue;
}

/** Next ID uses the highest existing sequence for today (not a row count), so deleted rows never cause duplicates. */
async function nextRegistrationId(db: Db): Promise<string> {
  const prefix = `CJ${todayDateStamp()}`;
  const rows = await db.all<{ id: string }>("SELECT id FROM registrations WHERE id LIKE ?", [
    `${prefix}%`,
  ]);
  const maxSeq = rows.reduce((max, row) => {
    const seq = Number(row.id.slice(prefix.length));
    return Number.isInteger(seq) && seq > max ? seq : max;
  }, 0);
  return formatRegistrationId(maxSeq + 1);
}

function normalizeVenue(data: z.infer<typeof venueInput>) {
  const slots = Array.from(new Set(data.slots.filter(Boolean)));
  if (data.date < todayIso()) throw new Error("Past dates are not allowed.");
  if (slots.length === 0) throw new Error("Select or enter at least one time slot.");
  return { ...data, slots };
}

async function insertSlotIfMissing(db: Db, venueId: string, slot: string) {
  const existing = await db.all<{ id: number }>(
    "SELECT id FROM venue_slots WHERE venue_id = ? AND slot_label = ?",
    [venueId, slot],
  );
  if (existing.length === 0) {
    await db.run("INSERT INTO venue_slots (venue_id, slot_label, created_at) VALUES (?, ?, ?)", [
      venueId,
      slot,
      nowIso(),
    ]);
  }
}

// ---- Admin session ----

export const getAdminSession = createServerFn({ method: "GET" }).handler(async () => ({
  configured: isAdminConfigured(),
  authenticated: isAdminRequest(),
}));

export const adminLogin = createServerFn({ method: "POST" })
  .inputValidator(z.object({ password: z.string().max(200) }))
  .handler(async ({ data }) => {
    // Small fixed delay slows down password guessing.
    await new Promise((resolve) => setTimeout(resolve, 400));
    if (!startAdminSession(data.password)) throw new Error("Incorrect password.");
    return { ok: true };
  });

export const adminLogout = createServerFn({ method: "POST" }).handler(async () => {
  endAdminSession();
  return { ok: true };
});

// ---- Public ----

/** Venue list for the public registration form. Contains no personal data. */
export const getPublicVenues = createServerFn({ method: "GET" }).handler(async () => {
  const db = await getDb();
  const today = todayIso();
  return (await readAllVenues(db)).filter((v) => !v.date || v.date >= today);
});

export const createWorkshopRegistration = createServerFn({ method: "POST" })
  .inputValidator(registrationInput)
  .handler(async ({ data }) => {
    const db = await getDb();
    const venue = await assertValidRegistration(db, data);
    const id = await nextRegistrationId(db);

    await db.run(
      `INSERT INTO registrations (id, name, contact, email, venue_id, venue_name, time_slot, amount, status, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'demo-pending', ?)`,
      [
        id,
        data.name,
        data.contact,
        data.email,
        venue.id,
        venue.name,
        data.timeSlot,
        venue.amount,
        nowIso(),
      ],
    );

    return { id, venueName: venue.name, date: venue.date, amount: venue.amount };
  });

// ---- Admin only ----

export const getDashboardData = createServerFn({ method: "GET" }).handler(async () => {
  assertAdmin();
  const db = await getDb();
  return {
    registrations: await readAllRegistrations(db),
    venues: await readAllVenues(db),
    workshopFee: workshop.fee,
    workshopName: workshop.name,
  };
});

export const updateRegistrationStatus = createServerFn({ method: "POST" })
  .inputValidator(statusInput)
  .handler(async ({ data }) => {
    assertAdmin();
    const db = await getDb();
    await db.run("UPDATE registrations SET status = ? WHERE id = ?", [data.status, data.id]);
    return readAllRegistrations(db);
  });

export const deleteRegistration = createServerFn({ method: "POST" })
  .inputValidator(idSchema)
  .handler(async ({ data }) => {
    assertAdmin();
    const db = await getDb();
    await db.run("DELETE FROM registrations WHERE id = ?", [data.id]);
    return readAllRegistrations(db);
  });

export const addVenueTimeSlot = createServerFn({ method: "POST" })
  .inputValidator(
    z.object({
      venueId: requiredText(120, "Choose a venue."),
      slot: requiredText(80, "Time slot cannot be empty."),
    }),
  )
  .handler(async ({ data }) => {
    assertAdmin();
    const db = await getDb();
    if (!(await findVenue(db, data.venueId))) throw new Error("Venue not found.");
    await insertSlotIfMissing(db, data.venueId, data.slot);
    return readAllVenues(db);
  });

export const addVenue = createServerFn({ method: "POST" })
  .inputValidator(venueInput)
  .handler(async ({ data }) => {
    assertAdmin();
    const { name, location, date, amount, slots } = normalizeVenue(data);
    const db = await getDb();
    const baseId = name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 100);
    const taken = baseId
      ? (await db.all<{ id: string }>("SELECT id FROM venues WHERE id = ?", [baseId])).length > 0
      : true;
    const id = taken ? `${baseId || "venue"}-${Date.now().toString(36)}` : baseId;

    await db.run(
      "INSERT INTO venues (id, name, location, workshop_date, amount, created_at) VALUES (?, ?, ?, ?, ?, ?)",
      [id, name, location, date, amount, nowIso()],
    );
    for (const slot of slots) await insertSlotIfMissing(db, id, slot);
    return readAllVenues(db);
  });

export const updateVenue = createServerFn({ method: "POST" })
  .inputValidator(venueInput.extend({ id: requiredText(140, "Venue ID is required.") }))
  .handler(async ({ data }) => {
    assertAdmin();
    const { name, location, date, amount, slots } = normalizeVenue(data);
    const db = await getDb();
    if (!(await findVenue(db, data.id))) throw new Error("Venue not found.");
    await db.run(
      "UPDATE venues SET name = ?, location = ?, workshop_date = ?, amount = ? WHERE id = ?",
      [name, location, date, amount, data.id],
    );
    await db.run("DELETE FROM venue_slots WHERE venue_id = ?", [data.id]);
    for (const slot of slots) await insertSlotIfMissing(db, data.id, slot);
    await db.run("UPDATE registrations SET venue_name = ? WHERE venue_id = ?", [name, data.id]);
    return { venues: await readAllVenues(db), registrations: await readAllRegistrations(db) };
  });

export const deleteVenue = createServerFn({ method: "POST" })
  .inputValidator(z.object({ id: requiredText(140, "Venue ID is required.") }))
  .handler(async ({ data }) => {
    assertAdmin();
    const db = await getDb();
    // Done explicitly so it works even where foreign keys are not enforced.
    await db.run("DELETE FROM venue_slots WHERE venue_id = ?", [data.id]);
    await db.run("UPDATE registrations SET venue_id = NULL WHERE venue_id = ?", [data.id]);
    await db.run("DELETE FROM venues WHERE id = ?", [data.id]);
    return readAllVenues(db);
  });

export const updateRegistration = createServerFn({ method: "POST" })
  .inputValidator(registrationInput.extend({ id: requiredText(64, "ID is required.") }))
  .handler(async ({ data }) => {
    assertAdmin();
    const db = await getDb();
    const venue = await assertValidRegistration(db, data);
    await db.run(
      `UPDATE registrations
       SET name = ?, contact = ?, email = ?, venue_id = ?, venue_name = ?, time_slot = ?, amount = ?
       WHERE id = ?`,
      [
        data.name,
        data.contact,
        data.email,
        venue.id,
        venue.name,
        data.timeSlot,
        venue.amount,
        data.id,
      ],
    );
    return readAllRegistrations(db);
  });
