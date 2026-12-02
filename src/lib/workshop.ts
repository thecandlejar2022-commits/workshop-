export const workshop = {
  name: "Handmade Candle Making Workshop",
  fee: 1499,
  date: "2027-01-17",
  time: "10:00 AM – 12:30 PM",
  duration: "2–3 hours",
  venue: "Venue to be announced",
  sample: true,
};
export type QuickRegistration = { name: string; contact: string; email: string; venue: string; timeSlot: string };
export function validateQuickRegistration(data: QuickRegistration): Partial<Record<keyof QuickRegistration, string>> {
  const errors: Partial<Record<keyof QuickRegistration, string>> = {};
  if (!data.name.trim()) errors.name = "Please enter your name.";
  if (!/^[6-9]\d{9}$/.test(data.contact.trim())) errors.contact = "Enter a valid 10-digit contact number.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email.trim())) errors.email = "Please enter a valid email address.";
  if (!data.venue) errors.venue = "Please select a venue location.";
  if (!data.timeSlot) errors.timeSlot = "Please select a time slot for this venue.";
  return errors;
}
export const money = (value: number) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(value);
export const prettyDate = (value: string) => new Date(`${value}T12:00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });
export type Registration = {
  name: string; email: string; mobile: string; whatsapp: string; age: string; gender: string; city: string; address: string; date: string; participants: string; experience: string; requirements: string; source: string; agreed: boolean;
  /** Per-person fee for the chosen session: the venue amount, or the default workshop fee. */
  fee: number;
  /** Server registration ID when the details were sent to the studio (quick registration); empty otherwise. */
  referenceId: string;
};
export const initialRegistration: Registration = { name: "", email: "", mobile: "", whatsapp: "", age: "", gender: "", city: "", address: "", date: "", participants: "1", experience: "Beginner", requirements: "", source: "", agreed: false, fee: workshop.fee, referenceId: "" };
export function validateRegistration(data: Registration): Partial<Record<keyof Registration, string>> {
  const errors: Partial<Record<keyof Registration, string>> = {};
  if (!data.name.trim()) errors.name = "Please enter your full name.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email.trim())) errors.email = "Please enter a valid email address.";
  if (!/^[6-9]\d{9}$/.test(data.mobile.trim())) errors.mobile = "Enter a valid 10-digit Indian mobile number.";
  if (data.whatsapp.trim() && !/^[6-9]\d{9}$/.test(data.whatsapp.trim())) errors.whatsapp = "Enter a valid 10-digit WhatsApp number.";
  if (!/^\d+$/.test(data.age) || Number(data.age) < 1) errors.age = "Please enter your age.";
  if (!data.city.trim()) errors.city = "Please enter your city.";
  if (data.date !== workshop.date) errors.date = "Please select an available workshop date.";
  if (!/^\d+$/.test(data.participants) || Number(data.participants) < 1) errors.participants = "Select at least one participant.";
  if (!data.agreed) errors.agreed = "Please agree to the workshop policies.";
  return errors;
}
export const totalPrice = (participants: number, fee = workshop.fee) => Number.isInteger(participants) && participants > 0 ? participants * fee : 0;
/** Per-person fee for a stored registration; tab sessions saved before the fee field existed fall back to the default. */
export const registrationFee = (data: Partial<Pick<Registration, "fee">>) => (Number(data.fee) > 0 ? Number(data.fee) : workshop.fee);
/** The studio runs in India, so dates are computed in IST regardless of the server's timezone. */
export const STUDIO_TIME_ZONE = "Asia/Kolkata";
export function todayIso(date = new Date()): string {
  return date.toLocaleDateString("en-CA", { timeZone: STUDIO_TIME_ZONE });
}
export function todayDateStamp(date = new Date()): string {
  return todayIso(date).replace(/-/g, "");
}
export function formatRegistrationId(sequence: number, date = new Date()): string {
  return `CJ${todayDateStamp(date)}${String(Math.max(1, sequence)).padStart(3, "0")}`;
}
export type DemoResult = { id: string; status: "demo-success"; amountPaid: 0 };
/**
 * Uses the server registration ID when the studio has a record of this registration;
 * otherwise a clearly-labelled DEMO ID so it can never be mistaken for a real booking reference.
 */
export function createDemoResult(referenceId?: string): DemoResult {
  if (referenceId) return { id: referenceId, status: "demo-success", amountPaid: 0 };
  const stamp = todayDateStamp();
  let nextSeq = 1;
  if (typeof window !== "undefined") {
    try {
      const key = `tcj-seq-${stamp}`;
      nextSeq = Number(window.sessionStorage.getItem(key) || "0") + 1;
      window.sessionStorage.setItem(key, String(nextSeq));
    } catch {
      nextSeq = 1;
    }
  }
  return { id: `DEMO-TCJ-${stamp}-${String(nextSeq).padStart(3, "0")}`, status: "demo-success", amountPaid: 0 };
}
export const pageHead = (title: string, description: string) => ({ meta: [{ title: `${title} | THE CANDLE JAR` }, { name: "description", content: description }, { property: "og:title", content: `${title} | THE CANDLE JAR` }, { property: "og:description", content: description }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] });
