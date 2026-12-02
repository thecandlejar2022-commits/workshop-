import type { QuickRegistration } from "@/lib/workshop";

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
