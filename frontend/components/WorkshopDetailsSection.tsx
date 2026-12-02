import { Link } from "@tanstack/react-router";
import { ArrowRight, Calendar, Clock3, Compass, IndianRupee, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Eyebrow } from "@/components/candle-sections";
import { money, prettyDate, workshop } from "@/lib/workshop";

const workshopDetails = [
  { icon: Calendar, label: "DATE", value: prettyDate(workshop.date) },
  { icon: Clock3, label: "TIME SLOT", value: `${workshop.time} (${workshop.duration})` },
  { icon: MapPin, label: "VENUE", value: workshop.venue },
  { icon: Compass, label: "LOCATIONS", value: "In-person studio & city pop-ups" },
  { icon: IndianRupee, label: "AMOUNT", value: `${money(workshop.fee)} per person` },
];

export function WorkshopDetailsSection() {
  return (
    <section className="hive-workshop-details">
      <div className="page-width">
        <div className="workshop-details-card">
          <div className="workshop-details-head">
            <div>
              <Eyebrow>UPCOMING STUDIO SESSION</Eyebrow>
              <h2 className="hive-section-title">{workshop.name.toLowerCase()}</h2>
            </div>
            <div className="workshop-details-actions">
              <Button variant="candle" size="editorial" className="rounded-full" asChild>
                <Link to="/register">
                  Register Now <ArrowRight size={15} />
                </Link>
              </Button>
              <Button variant="ivory" size="editorial" className="rounded-full" asChild>
                <Link to="/workshop">View Details</Link>
              </Button>
            </div>
          </div>
          <div className="workshop-details-grid">
            {workshopDetails.map(({ icon: Icon, label, value }) => (
              <div className="workshop-detail-pill" key={label}>
                <div className="workshop-detail-icon">
                  <Icon size={16} strokeWidth={1.6} />
                </div>
                <div>
                  <span>{label}</span>
                  <strong>{value}</strong>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
