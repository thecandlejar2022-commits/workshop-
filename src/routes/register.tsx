import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowRight, LoaderCircle } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { PageIntro } from "@/components/candle-sections";
import { WorkshopSummary, RegistrationSteps } from "@/components/workshop-summary";
import { useRegistration } from "@/components/registration-context";
import { initialRegistration, validateRegistration, type Registration, workshop, money, prettyDate, totalPrice, pageHead } from "@/lib/workshop";
export const Route = createFileRoute("/register")({ head: () => pageHead("Reserve Your Workshop Seat", "Register for THE CANDLE JAR handmade candle-making workshop. Choose your session and participant details."), component: Register });
function Register() {
  const { saveRegistration } = useRegistration();
  const navigate = useNavigate();
  const [data, setData] = useState<Registration>(initialRegistration);
  const [errors, setErrors] = useState<Partial<Record<keyof Registration, string>>>({});
  const [submitting, setSubmitting] = useState(false);
  const [policies, setPolicies] = useState(false);
  function change(key: keyof Registration, value: string | boolean) { setData(prev => ({ ...prev, [key]: value })); setErrors(prev => ({ ...prev, [key]: "" })); }
  const fields: { key: Exclude<keyof Registration, "agreed">; label: string; type?: string; required?: boolean; options?: { value: string; label: string }[]; wide?: boolean }[] = [
    { key: "name", label: "Full Name", required: true }, { key: "email", label: "Email Address", type: "email", required: true },
    { key: "mobile", label: "Mobile Number", type: "tel", required: true }, { key: "whatsapp", label: "WhatsApp Number", type: "tel" },
    { key: "age", label: "Age", type: "number", required: true }, { key: "gender", label: "Gender", options: [{ value: "", label: "Prefer not to say" }, ...["Female", "Male", "Non-binary", "Self-describe"].map(value => ({ value, label: value }))] },
    { key: "city", label: "City", required: true }, { key: "address", label: "Complete Address" },
    { key: "date", label: "Workshop Date", required: true, options: [{ value: "", label: "Select a date" }, { value: workshop.date, label: `${prettyDate(workshop.date)} (sample)` }] },
    { key: "participants", label: "Number of Participants", type: "number", required: true },
    { key: "experience", label: "Previous Candle-Making Experience", wide: true, options: ["Beginner", "Intermediate", "Professional"].map(value => ({ value, label: value })) },
    { key: "requirements", label: "Special Requirements", type: "textarea", wide: true },
    { key: "source", label: "How did you hear about us?", wide: true, options: [{ value: "", label: "Select an option" }, ...["Instagram", "Friends or family", "Google", "Other"].map(value => ({ value, label: value }))] },
  ];
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); if (submitting) return;
    const found = validateRegistration(data); setErrors(found);
    if (Object.keys(found).length) { toast.error("Please check the highlighted details."); return; }
    setSubmitting(true); saveRegistration(data); toast.success("Your demo details are ready. Continue to payment."); await navigate({ to: "/payment" });
  }
  return <><PageIntro eyebrow="YOUR NEXT CREATIVE MOMENT" title="Reserve Your Seat" description="Join us for a creative experience and make your own beautiful handmade candles." /><RegistrationSteps step={1} /><div className="page-width registration-layout"><WorkshopSummary /><form className="form-panel" onSubmit={submit} noValidate><h2>A Little About You</h2><p>Fields marked * are required. This is a demo registration.</p><div className="form-grid">{fields.map(field => <div className={`field ${field.wide ? "wide" : ""}`} key={field.key}><label htmlFor={field.key}>{field.label}{field.required ? " *" : ""}</label>{field.options ? <select id={field.key} value={data[field.key]} onChange={event => change(field.key, event.target.value)} aria-invalid={Boolean(errors[field.key])} aria-describedby={errors[field.key] ? `${field.key}-error` : undefined}>{field.options.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}</select> : field.type === "textarea" ? <textarea id={field.key} rows={3} value={data[field.key]} onChange={event => change(field.key, event.target.value)} /> : <input id={field.key} type={field.type ?? "text"} min={field.type === "number" ? 1 : undefined} step={field.type === "number" ? 1 : undefined} autoComplete={field.key === "name" ? "name" : field.key === "email" ? "email" : field.key === "mobile" ? "tel" : undefined} value={data[field.key]} onChange={event => change(field.key, event.target.value)} aria-required={field.required} aria-invalid={Boolean(errors[field.key])} aria-describedby={errors[field.key] ? `${field.key}-error` : undefined} />}{errors[field.key] && <span className="field-error" id={`${field.key}-error`}>{errors[field.key]}</span>}</div>)}</div><label className="consent"><input type="checkbox" checked={data.agreed} onChange={event => change("agreed", event.target.checked)} /><span>I agree to the <Button type="button" variant="link" className="p-0 h-auto text-xs text-sage-dark" onClick={() => setPolicies(!policies)}>terms and workshop policies</Button>.</span></label>{policies && <div className="demo-note">This demo does not reserve seats or collect payments. Actual workshop terms, age guidance, cancellation and refund policies will be provided before real bookings open. Your demo details remain in this browser tab only.</div>}{errors.agreed && <p className="field-error">{errors.agreed}</p>}<div className="form-total"><span>{data.participants || "0"} participant(s) · Sample total</span><strong>{money(totalPrice(Number(data.participants)))}</strong></div><Button variant="candle" size="editorial" type="submit" className="w-full" disabled={submitting}>{submitting ? <><LoaderCircle className="animate-spin" /> Preparing details…</> : <>Submit Registration <ArrowRight /></>}</Button><p className="text-xs text-muted-foreground text-center mt-4">No payment is taken at this step.</p></form></div></>;
}
