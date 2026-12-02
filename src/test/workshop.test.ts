import { describe, expect, it } from "vitest";
import { initialRegistration, workshop, validateRegistration, totalPrice, createDemoResult } from "@/lib/workshop";
const valid = { ...initialRegistration, name: "Ananya Rao", email: "ananya@example.com", mobile: "9876543210", age: "28", city: "Pune", date: workshop.date, agreed: true };
describe("Workshop registration rules", () => {
  it("rejects an empty form", () => { const errors = validateRegistration(initialRegistration); expect(Object.keys(errors)).toEqual(expect.arrayContaining(["name", "email", "mobile", "age", "city", "date", "agreed"])); });
  it("requires a valid email", () => { expect(validateRegistration({ ...valid, email: "ananya@" }).email).toBeDefined(); expect(validateRegistration(valid).email).toBeUndefined(); });
  it("requires a ten-digit Indian mobile number", () => { expect(validateRegistration({ ...valid, mobile: "1234567890" }).mobile).toBeDefined(); expect(validateRegistration({ ...valid, mobile: "987654321" }).mobile).toBeDefined(); expect(validateRegistration(valid).mobile).toBeUndefined(); });
  it("requires consent to workshop policies", () => { expect(validateRegistration({ ...valid, agreed: false }).agreed).toBeDefined(); });
  it("calculates total dynamically for participant count", () => { expect(totalPrice(3, 1499)).toBe(4497); expect(totalPrice(2, 2000)).toBe(4000); });
  it("prevents zero or fractional participants", () => { expect(validateRegistration({ ...valid, participants: "0" }).participants).toBeDefined(); expect(validateRegistration({ ...valid, participants: "1.5" }).participants).toBeDefined(); });
  it("never marks a demo payment as paid", () => { const result = createDemoResult(); expect(result.status).toBe("demo-success"); expect(result.amountPaid).toBe(0); expect(result.id.startsWith("DEMO-TCJ-")).toBe(true); });
  it("accepts a complete valid registration", () => { expect(validateRegistration(valid)).toEqual({}); });
});
