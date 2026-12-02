import { describe, expect, it } from "vitest";
import {
  initialRegistration,
  workshop,
  validateRegistration,
  validateQuickRegistration,
  totalPrice,
  registrationFee,
  createDemoResult,
  formatRegistrationId,
  todayIso,
} from "@/lib/workshop";
const valid = { ...initialRegistration, name: "Ananya Rao", email: "ananya@example.com", mobile: "9876543210", age: "28", city: "Pune", date: workshop.date, agreed: true };
describe("Workshop registration rules", () => {
  it("rejects an empty form", () => { const errors = validateRegistration(initialRegistration); expect(Object.keys(errors)).toEqual(expect.arrayContaining(["name", "email", "mobile", "age", "city", "date", "agreed"])); });
  it("requires a valid email", () => { expect(validateRegistration({ ...valid, email: "ananya@" }).email).toBeDefined(); expect(validateRegistration(valid).email).toBeUndefined(); });
  it("requires a ten-digit Indian mobile number", () => { expect(validateRegistration({ ...valid, mobile: "1234567890" }).mobile).toBeDefined(); expect(validateRegistration({ ...valid, mobile: "987654321" }).mobile).toBeDefined(); expect(validateRegistration(valid).mobile).toBeUndefined(); });
  it("requires consent to workshop policies", () => { expect(validateRegistration({ ...valid, agreed: false }).agreed).toBeDefined(); });
  it("calculates total dynamically for participant count", () => { expect(totalPrice(3, 1499)).toBe(4497); expect(totalPrice(2, 2000)).toBe(4000); });
  it("prevents zero or fractional participants", () => { expect(validateRegistration({ ...valid, participants: "0" }).participants).toBeDefined(); expect(validateRegistration({ ...valid, participants: "1.5" }).participants).toBeDefined(); });
  it("never marks a demo payment as paid", () => { const result = createDemoResult(); expect(result.status).toBe("demo-success"); expect(result.amountPaid).toBe(0); expect(result.id.startsWith("DEMO-TCJ-")).toBe(true); });
  it("reuses the server registration ID when there is one, still unpaid", () => { const result = createDemoResult("CJ20270117004"); expect(result.id).toBe("CJ20270117004"); expect(result.amountPaid).toBe(0); });
  it("accepts a complete valid registration", () => { expect(validateRegistration(valid)).toEqual({}); });
});
describe("Venue pricing", () => {
  it("uses the venue fee stored with the registration", () => { expect(registrationFee({ fee: 2499 })).toBe(2499); });
  it("falls back to the default fee for older sessions without a fee", () => { expect(registrationFee({})).toBe(workshop.fee); expect(registrationFee({ fee: 0 })).toBe(workshop.fee); });
});
describe("Quick registration", () => {
  const quick = { name: "Ravi", contact: "9876543210", email: "ravi@example.com", venue: "jubilee-hills", timeSlot: "10:00 AM – 12:30 PM" };
  it("accepts complete details", () => { expect(validateQuickRegistration(quick)).toEqual({}); });
  it("requires a venue and time slot", () => { const errors = validateQuickRegistration({ ...quick, venue: "", timeSlot: "" }); expect(errors.venue).toBeDefined(); expect(errors.timeSlot).toBeDefined(); });
});
describe("Studio dates use India time", () => {
  it("rolls over to the next day at IST midnight, not server midnight", () => {
    // 2027-01-16 19:00 UTC is 2027-01-17 00:30 IST.
    const instant = new Date("2027-01-16T19:00:00Z");
    expect(todayIso(instant)).toBe("2027-01-17");
    expect(formatRegistrationId(4, instant)).toBe("CJ20270117004");
  });
});
