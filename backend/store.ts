import { type QuickRegistration, workshopVenues } from "@/lib/workshop";

export type RegistrationStatus = "demo-pending" | "confirmed" | "cancelled";

export type AdminRegistrationRecord = QuickRegistration & {
  id: string;
  venueName: string;
  status: RegistrationStatus;
  createdAt: string;
};

export type VenueRecord = {
  id: string;
  name: string;
  location: string;
  date: string;
  amount: number;
  slots: string[];
};

export type AdminStore = {
  registrations: AdminRegistrationRecord[];
  venues: VenueRecord[];
};

declare global {
  var __tcjAdminStore: AdminStore | undefined;
}

export function getAdminStore(): AdminStore {
  if (!globalThis.__tcjAdminStore) {
    globalThis.__tcjAdminStore = {
      venues: workshopVenues.map(v => ({
        id: v.id,
        name: v.name,
        location: "",
        date: "",
        amount: 1499,
        slots: [...v.slots],
      })),
      registrations: [],
    };
  }
  return globalThis.__tcjAdminStore;
}
