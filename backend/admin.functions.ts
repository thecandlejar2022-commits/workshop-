import { createServerFn } from "@tanstack/react-start";
import {
  formatRegistrationId,
  type QuickRegistration,
  todayDateStamp,
  validateQuickRegistration,
  workshop,
} from "@/lib/workshop";
import { type AdminRegistrationRecord, getAdminStore, type RegistrationStatus } from "./store";

export const getDashboardData = createServerFn({ method: "GET" }).handler(async () => {
  const store = getAdminStore();
  return {
    registrations: store.registrations,
    venues: store.venues,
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
    const store = getAdminStore();
    const matchedVenue = store.venues.find(v => v.id === data.venue);
    const todayPrefix = `CJ${todayDateStamp()}`;
    const todayCount = store.registrations.filter(r => r.id.startsWith(todayPrefix)).length;
    const record: AdminRegistrationRecord = {
      ...data,
      id: formatRegistrationId(todayCount + 1),
      venueName: matchedVenue?.name ?? data.venue,
      status: "demo-pending",
      createdAt: new Date().toISOString(),
    };
    store.registrations = [record, ...store.registrations];
    return record;
  });

export const updateRegistrationStatus = createServerFn({ method: "POST" })
  .inputValidator((data: { id: string; status: RegistrationStatus }) => data)
  .handler(async ({ data }) => {
    const store = getAdminStore();
    store.registrations = store.registrations.map(item =>
      item.id === data.id ? { ...item, status: data.status } : item,
    );
    return store.registrations;
  });

export const deleteRegistration = createServerFn({ method: "POST" })
  .inputValidator((data: { id: string }) => data)
  .handler(async ({ data }) => {
    const store = getAdminStore();
    store.registrations = store.registrations.filter(item => item.id !== data.id);
    return store.registrations;
  });

export const addVenueTimeSlot = createServerFn({ method: "POST" })
  .inputValidator((data: { venueId: string; slot: string }) => data)
  .handler(async ({ data }) => {
    const slot = data.slot.trim();
    if (!slot) throw new Error("Time slot cannot be empty.");
    const store = getAdminStore();
    store.venues = store.venues.map(v =>
      v.id === data.venueId && !v.slots.includes(slot) ? { ...v, slots: [...v.slots, slot] } : v,
    );
    return store.venues;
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
    const slots = data.slots.map(s => s.trim()).filter(Boolean);
    if (!name) throw new Error("Venue name cannot be empty.");
    if (!location) throw new Error("Location cannot be empty.");
    if (!date) throw new Error("Date cannot be empty.");
    if (date < new Date().toLocaleDateString("en-CA")) throw new Error("Past dates are not allowed.");
    if (slots.length === 0) throw new Error("Select or enter at least one time slot.");
    const store = getAdminStore();
    const baseId = name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    const id = store.venues.some(v => v.id === baseId)
      ? `${baseId}-${Date.now().toString(36)}`
      : baseId || `venue-${Date.now().toString(36)}`;
    store.venues = [
      ...store.venues,
      { id, name, location, date, amount, slots: Array.from(new Set(slots)) },
    ];
    return store.venues;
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
    const store = getAdminStore();
    store.venues = store.venues.map(v =>
      v.id === data.id ? { ...v, name, location, date, amount, slots } : v,
    );
    store.registrations = store.registrations.map(r => (r.venue === data.id ? { ...r, venueName: name } : r));
    return { venues: store.venues, registrations: store.registrations };
  });

export const deleteVenue = createServerFn({ method: "POST" })
  .inputValidator((data: { id: string }) => data)
  .handler(async ({ data }) => {
    const store = getAdminStore();
    store.venues = store.venues.filter(v => v.id !== data.id);
    return store.venues;
  });

export const updateRegistration = createServerFn({ method: "POST" })
  .inputValidator((data: { id: string; name: string; contact: string; email: string; venue: string; timeSlot: string }) => data)
  .handler(async ({ data }) => {
    const store = getAdminStore();
    const matchedVenue = store.venues.find(v => v.id === data.venue);
    store.registrations = store.registrations.map(r =>
      r.id === data.id
        ? {
            ...r,
            name: data.name.trim(),
            contact: data.contact.trim(),
            email: data.email.trim(),
            venue: data.venue,
            venueName: matchedVenue?.name ?? r.venueName,
            timeSlot: data.timeSlot,
          }
        : r,
    );
    return store.registrations;
  });
