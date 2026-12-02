import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { CreditCard, Smartphone, ShieldCheck, ArrowRight, LoaderCircle, CircleAlert, ExternalLink } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { PageIntro } from "@/components/candle-sections";
import { RegistrationSteps } from "@/components/workshop-summary";
import { useRegistration } from "@/components/registration-context";
import { workshop, money, prettyDate, totalPrice, createDemoResult, pageHead, upiDeepLink, type UpiApp } from "@/lib/workshop";
export const Route = createFileRoute("/payment")({ head: () => pageHead("Complete Your Workshop Registration", "Review your candle workshop registration and explore the payment demonstration. Real payments are not enabled."), component: Payment });
function Payment() {
  const { session, ready, saveResult } = useRegistration(); const navigate = useNavigate();
  const [method, setMethod] = useState("PhonePe"); const [status, setStatus] = useState<"idle" | "processing" | "failed">("idle");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);
  if (!ready) return <div className="page-intro"><LoaderCircle className="animate-spin mx-auto" aria-label="Loading registration" /></div>;
  const data = session.registration;
  if (!data) return <div className="page-intro"><h1>Your Creative Moment Awaits</h1><p>Add your workshop details before continuing to payment.</p><Button variant="candle" size="editorial" asChild><Link to="/register">Register for a workshop <ArrowRight /></Link></Button></div>;
  const total = totalPrice(Number(data.participants));
  const isUpiApp = method === "PhonePe" || method === "Google Pay" || method === "Paytm";
  function openUpiApp(app: UpiApp) {
    setMethod(app);
    const link = upiDeepLink(app, total);
    toast.info(`Opening ${app}… (works on mobile devices with ${app} installed; demo only).`);
    window.location.href = link;
  }
  function demo(outcome: "success" | "failure") { if (status === "processing") return; setStatus("processing"); timer.current = setTimeout(() => { if (outcome === "failure") { setStatus("failed"); } else { saveResult(createDemoResult()); void navigate({ to: "/registration-success" }); } }, 1300); }
  return <><PageIntro eyebrow="ONE STEP CLOSER TO YOUR OWN LITTLE GLOW" title="Complete Your Workshop Registration" description="Review your details and choose your preferred payment method." /><RegistrationSteps step={2} /><div className="payment-layout page-width"><div className="summary-card"><div className="summary-body"><h2>Your Workshop Summary</h2>{[["Participant", data.name], ["Email", data.email], ["Mobile", data.mobile], ["Workshop", workshop.name], ["Date", `${prettyDate(data.date)} (sample)`], ["Participants", data.participants], ["Price per person", `${money(workshop.fee)} (sample)`]].map(([label, value]) => <div className="summary-row" key={label}><span>{label}</span><span>{value}</span></div>)}<div className="form-total"><span>Total amount</span><strong>{money(total)}</strong></div><Button variant="link" className="text-sage-dark px-0" asChild><Link to="/register">Start a new registration</Link></Button></div></div><div className="form-panel"><h2>A Little Peace of Mind</h2><div className="demo-note">Payment demonstration only. Razorpay is not connected; no money will be charged and no seat will be reserved.</div><div className="payment-options" role="radiogroup" aria-label="Payment methods">{[{ label: "PhonePe", icon: Smartphone }, { label: "Google Pay", icon: Smartphone }, { label: "Paytm", icon: Smartphone }, { label: "Credit / Debit Card", icon: CreditCard }].map(({ label, icon: Icon }) => <label key={label} className={`payment-option ${method === label ? "selected" : ""}`} onClick={() => { if (label === "PhonePe" || label === "Google Pay" || label === "Paytm") openUpiApp(label); }}><input type="radio" name="payment" value={label} checked={method === label} onChange={() => setMethod(label)} disabled={status === "processing"} /><Icon size={18} />{label}</label>)}</div>{status === "failed" && <div role="alert" className="demo-note flex gap-2 items-start text-destructive"><CircleAlert size={18} className="shrink-0 mt-1" /><span>Demo payment failed. Nothing was charged. You can try again.</span></div>}<div className="payment-actions">{isUpiApp ? <Button variant="candle" size="editorial" onClick={() => openUpiApp(method as UpiApp)}>Open {method} · {money(total)} <ExternalLink /></Button> : <Button variant="candle" size="editorial" disabled title="Real payment requires a connected and verified payment service">Pay Now · {money(total)} <ShieldCheck /></Button>}<Button variant="botanical" size="editorial" disabled={status === "processing"} onClick={() => demo("success")}>{status === "processing" ? <><LoaderCircle className="animate-spin" /> Processing demo…</> : <>{status === "failed" ? "Retry Demo Payment" : "Try Successful Demo Payment"}<ArrowRight /></>}</Button><Button variant="ghost" disabled={status === "processing"} onClick={() => demo("failure")}>Simulate Failed Payment</Button></div><p className="text-xs text-muted-foreground text-center leading-6 mt-4">Real payment will only be confirmed after secure verification. Demo results are never marked as paid.</p></div></div></>;
}
