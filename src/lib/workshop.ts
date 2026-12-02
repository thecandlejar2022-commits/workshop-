export const workshop = {
  name: "Handmade Candle Making Workshop",
  fee: 1499,
  date: "2027-01-17",
  time: "10:00 AM – 12:30 PM",
  duration: "2–3 hours",
  venue: "Venue to be announced",
  sample: true,
};
export const money = (value: number) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(value);
export const prettyDate = (value: string) => new Date(`${value}T12:00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });
export type Registration = {
  name: string; email: string; mobile: string; whatsapp: string; age: string; gender: string; city: string; address: string; date: string; participants: string; experience: string; requirements: string; source: string; agreed: boolean;
};
export const initialRegistration: Registration = { name: "", email: "", mobile: "", whatsapp: "", age: "", gender: "", city: "", address: "", date: "", participants: "1", experience: "Beginner", requirements: "", source: "", agreed: false };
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
export type DemoResult = { id: string; status: "demo-success"; amountPaid: 0 };
export function createDemoResult(): DemoResult { return { id: `DEMO-TCJ-${Date.now().toString(36).toUpperCase()}`, status: "demo-success", amountPaid: 0 }; }
export const pageHead = (title: string, description: string) => ({ meta: [{ title: `${title} | THE CANDLE JAR` }, { name: "description", content: description }, { property: "og:title", content: `${title} | THE CANDLE JAR` }, { property: "og:description", content: description }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] });
