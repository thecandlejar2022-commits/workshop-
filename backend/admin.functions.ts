import { createServerFn } from "@tanstack/react-start";
import type { Database } from "sql.js";
import {
  formatRegistrationId,
  type QuickRegistration,
  todayDateStamp,
  validateQuickRegistration,
  workshop,
} from "@/lib/workshop";
import { getDatabase, persistDatabase, queryAll } from "./db";
import type { AdminRegistrationRecord, RegistrationStatus, VenueRecord } from "./store";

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

function readAllVenues(db: Database): VenueRecord[] {
  const venueRows = queryAll<VenueRow>(
    db,
    "SELECT id, name, location, workshop_date, amount FROM venues ORDER BY created_at ASC",
  );
  const slotRows = queryAll<SlotRow>(
    db,
    "SELECT venue_id, slot_label FROM venue_slots ORDER BY id ASC",
  );
  const slotsByVenue = new Map<string, string[]>();
  for (const row of slotRows) {
    const list = slotsByVenue.get(row.venue_id) ?? [];
    list.push(row.slot_label);
    slotsByVenue.set(row.venue_id, list);
  }
  return venueRows.map(v => ({
    id: v.id,
    name: v.name,
    location: v.location,
    date: v.workshop_date,
    amount: Number(v.amount),
    slots: slotsByVenue.get(v.id) ?? [],
  }));
}

function readAllRegistrations(db: Database): AdminRegistrationRecord[] {
  const rows = queryAll<RegistrationRow>(
    db,
    "SELECT id, name, contact, email, venue_id, venue_name, time_slot, status, created_at FROM registrations ORDER BY created_at DESC, id DESC",
  );
  return rows.map(r => ({
    id: r.id,
    name: r.name,
    contact: r.contact,
    email: r.email,
    venue: r.venue_id ?? "",
    venueName: r.venue_name,
    timeSlot: r.time_slot,
    status: r.status,
    createdAt: r.created_at,
  }));
}

export const getDashboardData = createServerFn({ method: "GET" }).handler(async () => {
  const db = await getDatabase();
  return {
    registrations: readAllRegistrations(db),
    venues: readAllVenues(db),
    workshopFee: workshop.fee,
    workshopName: workshop.name,
  };
});

export const createWorkshopRegistration = createServerFn({ method: "POST" })
  .inputValidator((data: QuickRegistration) => data)
  .handler(async ({ data }) => {
    const errors = validateQuickRegistration(data);
    if (Object.keys(errors).length > 0) {
      throw new Error("Invalid registration details.");
    }
    const db = await getDatabase();
    const matched = queryAll<{ name: string; amount: number }>(
      db,
      "SELECT name, amount FROM venues WHERE id = ?",
      [data.venue],
    )[0];

    const todayPrefix = `CJ${todayDateStamp()}`;
    const countRow = queryAll<{ cnt: number }>(
      db,
      "SELECT COUNT(*) AS cnt FROM registrations WHERE id LIKE ?",
      [`${todayPrefix}%`],
    )[0];
    const nextSeq = Number(countRow?.cnt ?? 0) + 1;
    const id = formatRegistrationId(nextSeq);
    const createdAt = new Date().toISOString();
    const venueName = matched?.name ?? data.venue;
    const amount = Number(matched?.amount ?? workshop.fee);

    db.run(
      `INSERT INTO registrations (id, name, contact, email, venue_id, venue_name, time_slot, amount, status, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'demo-pending', ?)`,
      [id, data.name.trim(), data.contact.trim(), data.email.trim(), data.venue || null, venueName, data.timeSlot, amount, createdAt],
    );
    persistDatabase(db);

    const record: AdminRegistrationRecord = {
      ...data,
      id,
      venueName,
      status: "demo-pending",
      createdAt,
    };
    return record;
  });

export const updateRegistrationStatus = createServerFn({ method: "POST" })
  .inputValidator((data: { id: string; status: RegistrationStatus }) => data)
  .handler(async ({ data }) => {
    const db = await getDatabase();
    db.run("UPDATE registrations SET status = ? WHERE id = ?", [data.status, data.id]);
    persistDatabase(db);
    return readAllRegistrations(db);
  });

export const deleteRegistration = createServerFn({ method: "POST" })
  .inputValidator((data: { id: string }) => data)
  .handler(async ({ data }) => {
    const db = await getDatabase();
    db.run("DELETE FROM registrations WHERE id = ?", [data.id]);
    persistDatabase(db);
    return readAllRegistrations(db);
  });

export const addVenueTimeSlot = createServerFn({ method: "POST" })
  .inputValidator((data: { venueId: string; slot: string }) => data)
  .handler(async ({ data }) => {
    const slot = data.slot.trim();
    if (!slot) throw new Error("Time slot cannot be empty.");
    const db = await getDatabase();
    db.run(
      "INSERT OR IGNORE INTO venue_slots (venue_id, slot_label) VALUES (?, ?)",
      [data.venueId, slot],
    );
    persistDatabase(db);
    return readAllVenues(db);
  });

export const addVenue = createServerFn({ method: "POST" })
  .inputValidator(
    (data: { name: string; location: string; date: string; amount: number; slots: string[] }) => data,
  )
  .handler(async ({ data }) => {
    const name = data.name.trim();
    const location = data.location.trim();
    const date = data.date.trim();
    const amount = Number(data.amount) > 0 ? Number(data.amount) : workshop.fee;
    const slots = Array.from(new Set(data.slots.map(s => s.trim()).filter(Boolean)));
    if (!name) throw new Error("Venue name cannot be empty.");
    if (!location) throw new Error("Location cannot be empty.");
    if (!date) throw new Error("Date cannot be empty.");
    if (date < new Date().toLocaleDateString("en-CA")) throw new Error("Past dates are not allowed.");
    if (slots.length === 0) throw new Error("Select or enter at least one time slot.");

    const db = await getDatabase();
    const baseId = name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    const existing = queryAll<{ id: string }>(db, "SELECT id FROM venues WHERE id = ?", [baseId]);
    const id =
      existing.length > 0
        ? `${baseId}-${Date.now().toString(36)}`
        : baseId || `venue-${Date.now().toString(36)}`;

    db.run(
      "INSERT INTO venues (id, name, location, workshop_date, amount) VALUES (?, ?, ?, ?, ?)",
      [id, name, location, date, amount],
    );
    for (const slot of slots) {
      db.run("INSERT OR IGNORE INTO venue_slots (venue_id, slot_label) VALUES (?, ?)", [id, slot]);
    }
    persistDatabase(db);
    return readAllVenues(db);
  });

export const updateVenue = createServerFn({ method: "POST" })
  .inputValidator(
    (data: { id: string; name: string; location: string; date: string; amount: number; slots: string[] }) => data,
  )
  .handler(async ({ data }) => {
    const name = data.name.trim();
    const location = data.location.trim();
    const date = data.date.trim();
    const amount = Number(data.amount) > 0 ? Number(data.amount) : workshop.fee;
    const slots = Array.from(new Set(data.slots.map(s => s.trim()).filter(Boolean)));
    if (!name) throw new Error("Venue name cannot be empty.");
    if (!location) throw new Error("Location cannot be empty.");
    if (!date) throw new Error("Date cannot be empty.");
    if (date < new Date().toLocaleDateString("en-CA")) throw new Error("Past dates are not allowed.");
    if (slots.length === 0) throw new Error("At least one time slot is required.");

    const db = await getDatabase();
    db.run(
      "UPDATE venues SET name = ?, location = ?, workshop_date = ?, amount = ? WHERE id = ?",
      [name, location, date, amount, data.id],
    );
    db.run("DELETE FROM venue_slots WHERE venue_id = ?", [data.id]);
    for (const slot of slots) {
      db.run("INSERT OR IGNORE INTO venue_slots (venue_id, slot_label) VALUES (?, ?)", [data.id, slot]);
    }
    db.run("UPDATE registrations SET venue_name = ? WHERE venue_id = ?", [name, data.id]);
    persistDatabase(db);
    return { venues: readAllVenues(db), registrations: readAllRegistrations(db) };
  });

export const deleteVenue = createServerFn({ method: "POST" })
  .inputValidator((data: { id: string }) => data)
  .handler(async ({ data }) => {
    const db = await getDatabase();
    db.run("DELETE FROM venues WHERE id = ?", [data.id]);
    persistDatabase(db);
    return readAllVenues(db);
  });

export const updateRegistration = createServerFn({ method: "POST" })
  .inputValidator(
    (data: { id: string; name: string; contact: string; email: string; venue: string; timeSlot: string }) => data,
  )
  .handler(async ({ data }) => {
    const db = await getDatabase();
    const matched = queryAll<{ name: string }>(db, "SELECT name FROM venues WHERE id = ?", [data.venue])[0];
    db.run(
      `UPDATE registrations
       SET name = ?, contact = ?, email = ?, venue_id = ?, venue_name = COALESCE(?, venue_name), time_slot = ?
       WHERE id = ?`,
      [data.name.trim(), data.contact.trim(), data.email.trim(), data.venue || null, matched?.name ?? null, data.timeSlot, data.id],
    );
    persistDatabase(db);
    return readAllRegistrations(db);
  });
