import { createFileRoute, Link } from "@tanstack/react-router";
import { Check, Download, ArrowRight, LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useRegistration } from "@/components/registration-context";
import { RegistrationSteps } from "@/components/workshop-summary";
import { images } from "@/lib/candle-images";
import { workshop, money, prettyDate, totalPrice, registrationFee, pageHead } from "@/lib/workshop";
export const Route = createFileRoute("/registration-success")({ head: () => pageHead("Workshop Demo Confirmation", "View and download your candle workshop demo details. No payment or actual booking has been made."), component: Success });
function Success() {
  const { session, ready } = useRegistration();
  if (!ready) return <div className="page-intro"><LoaderCircle className="animate-spin mx-auto" aria-label="Loading confirmation" /></div>;
  const { registration: data, result } = session;
  if (!data || !result) return <div className="page-intro"><h1>Let's Create Something Beautiful</h1><p>Complete your demo registration to see your confirmation.</p><Button variant="candle" asChild><Link to="/register">Reserve Your Seat <ArrowRight /></Link></Button></div>;
  async function download() {
    if (!data || !result) return;
    const { jsPDF } = await import("jspdf"); const doc = new jsPDF();
    doc.setFontSize(24); doc.text("THE CANDLE JAR", 20, 28); doc.setFontSize(12); doc.text("Workshop demo registration details", 20, 40);
    const lines = [`Registration ID: ${result.id}`, `Participant: ${data.name}`, `Email: ${data.email}`, `Mobile: ${data.mobile}`, `Workshop: ${workshop.name}`, `Date: ${prettyDate(data.date)} (sample)`, `Participants: ${data.participants}`, `Sample total: INR ${totalPrice(Number(data.participants), registrationFee(data))}`, "Payment status: Demo only - NOT PAID", "Amount paid: INR 0", "This document is not a booking confirmation or payment receipt."];
    let y = 60; for (const line of lines) { const wrapped = doc.splitTextToSize(line, 170) as string[]; doc.text(wrapped, 20, y); y += wrapped.length * 7 + 5; } doc.save(`${result.id}.pdf`);
  }
  return (
    <div className="pt-6 pb-8">
      <RegistrationSteps step={3} />
      <div className="page-width">
        <div className="success-panel success-split">
          <div className="success-intro-col">
            <div className="success-icon">
              <Check size={30} strokeWidth={1.5} />
            </div>
            <h1>Your Little Glow Awaits!</h1>
            <p>
              Thank you for exploring THE CANDLE JAR workshop. Your demo registration is complete — here's a glimpse
              of your creative experience.
            </p>
            <div className="demo-note my-4">
              Demo successfully completed. You are not registered for a real workshop; no seat is reserved and no money
              has been paid.
            </div>
            <div className="hero-actions">
              <Button variant="candle" size="editorial" className="rounded-full" asChild>
                <Link to="/">
                  Back to Home <ArrowRight />
                </Link>
              </Button>
              <Button variant="ivory" size="editorial" className="rounded-full" onClick={() => void download()}>
                <Download /> Download Details as PDF
              </Button>
            </div>
          </div>

          <div className="summary-card">
            <img
              src={images.makingKit}
              alt="THE CANDLE JAR candle making kit with soy wax, fragrance oils, jars, and botanicals"
            />
            <div className="summary-body">
              {[
                ["Registration ID", result.id],
                ["Participant", data.name],
                ["Workshop date", `${prettyDate(data.date)} (sample)`],
                ["Payment status", "Demo only · Not paid"],
                ["Sample total", money(totalPrice(Number(data.participants), registrationFee(data)))],
                ["Amount paid", money(result.amountPaid)],
              ].map(([label, value]) => (
                <div className="summary-row" key={label}>
                  <span>{label}</span>
                  <span>{value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
