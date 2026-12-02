import { useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ArrowRight, Check } from "lucide-react";
import { toast } from "sonner";
import { createWorkshopRegistration, getPublicVenues, type VenueRecord } from "@backend";
import { Eyebrow } from "@/components/candle-sections";
import { useRegistration } from "@/components/registration-context";
import { Button } from "@/components/ui/button";
import {
  initialRegistration,
  money,
  prettyDate,
  type QuickRegistration,
  validateQuickRegistration,
  workshop,
} from "@/lib/workshop";

const initialQuickForm: QuickRegistration = {
  name: "",
  contact: "",
  email: "",
  venue: "",
  timeSlot: "",
};

export function QuickRegisterSection({ initialVenues = [] }: { initialVenues?: VenueRecord[] }) {
  const { saveRegistration } = useRegistration();
  const navigate = useNavigate();
  const [venues, setVenues] = useState<VenueRecord[]>(initialVenues);
  const [form, setForm] = useState<QuickRegistration>(initialQuickForm);
  const [errors, setErrors] = useState<Partial<Record<keyof QuickRegistration, string>>>({});
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (initialVenues.length > 0) {
      setVenues(initialVenues);
    }
  }, [initialVenues]);

  useEffect(() => {
    // Re-fetch when the tab regains focus so venue/slot changes made by the studio show up.
    const syncVenues = () => {
      getPublicVenues()
        .then(setVenues)
        .catch(() => {
          // Keep the venues already on screen if the refresh fails.
        });
    };
    window.addEventListener("focus", syncVenues);
    return () => window.removeEventListener("focus", syncVenues);
  }, []);

  const selectedVenue = venues.find((v) => v.id === form.venue);

  function updateField(key: keyof QuickRegistration, value: string) {
    setForm((prev) =>
      key === "venue" ? { ...prev, venue: value, timeSlot: "" } : { ...prev, [key]: value },
    );
    setErrors((prev) =>
      key === "venue" ? { ...prev, venue: "", timeSlot: "" } : { ...prev, [key]: "" },
    );
    setSubmitted(false);
  }

  async function handleQuickSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const found = validateQuickRegistration(form);
    setErrors(found);
    if (Object.keys(found).length > 0) {
      toast.error("Please fill in all required registration details.");
      return;
    }
    if (submitting) return;
    setSubmitting(true);
    try {
      const saved = await createWorkshopRegistration({ data: form });
      saveRegistration({
        ...initialRegistration,
        name: form.name.trim(),
        email: form.email.trim(),
        mobile: form.contact.trim(),
        city: selectedVenue
          ? `${selectedVenue.name}${selectedVenue.location ? `, ${selectedVenue.location}` : ""}`
          : saved.venueName,
        address: form.timeSlot,
        date: saved.date || workshop.date,
        participants: "1",
        agreed: true,
        fee: saved.amount,
        referenceId: saved.id,
      });
      setSubmitted(true);
      toast.success("Details sent to the studio. Continuing to the payment demo…");
      await navigate({ to: "/payment" });
    } catch (error) {
      toast.error(
        error instanceof Error && error.message
          ? error.message
          : "Could not submit registration. Please try again.",
      );
      // The venue list may be stale (e.g. a slot was removed), so refresh it.
      getPublicVenues()
        .then(setVenues)
        .catch(() => {});
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="hive-quick-register" id="register">
      <div className="page-width">
        <div className="quick-register-card">
          <div className="quick-register-grid">
            <div className="quick-register-copy">
              <Eyebrow>RESERVE YOUR SPOT</Eyebrow>
              <h2 className="hive-section-title plum">register for the workshop</h2>
              <p>
                Pick your preferred studio location to view its available time slots and session
                details. All materials are included.
              </p>
              <div className="demo-note">
                Your name, contact number, email, venue and time slot are sent to THE CANDLE JAR
                studio team so they can contact you. Submitting does not reserve a seat, and no
                payment is taken on this website.
              </div>
            </div>

            <form onSubmit={handleQuickSubmit} noValidate>
              <div className="form-grid">
                <div className="field">
                  <label htmlFor="qr-name">Full Name *</label>
                  <input
                    id="qr-name"
                    type="text"
                    placeholder="Your name"
                    value={form.name}
                    onChange={(e) => updateField("name", e.target.value)}
                    aria-invalid={Boolean(errors.name)}
                  />
                  {errors.name && <span className="field-error">{errors.name}</span>}
                </div>
                <div className="field">
                  <label htmlFor="qr-contact">Contact Number *</label>
                  <input
                    id="qr-contact"
                    type="tel"
                    placeholder="10-digit mobile"
                    value={form.contact}
                    onChange={(e) => updateField("contact", e.target.value)}
                    aria-invalid={Boolean(errors.contact)}
                  />
                  {errors.contact && <span className="field-error">{errors.contact}</span>}
                </div>
                <div className="field">
                  <label htmlFor="qr-email">Email Address *</label>
                  <input
                    id="qr-email"
                    type="email"
                    placeholder="you@example.com"
                    value={form.email}
                    onChange={(e) => updateField("email", e.target.value)}
                    aria-invalid={Boolean(errors.email)}
                  />
                  {errors.email && <span className="field-error">{errors.email}</span>}
                </div>
                <div className="field">
                  <label htmlFor="qr-venue">Location / Venue *</label>
                  <select
                    id="qr-venue"
                    value={form.venue}
                    onChange={(e) => updateField("venue", e.target.value)}
                    aria-invalid={Boolean(errors.venue)}
                  >
                    <option value="">Select a venue location</option>
                    {venues.map((venue) => (
                      <option key={venue.id} value={venue.id}>
                        {venue.name}
                        {venue.location ? ` · ${venue.location}` : ""}
                      </option>
                    ))}
                  </select>
                  {errors.venue && <span className="field-error">{errors.venue}</span>}
                </div>

                {selectedVenue && (
                  <div className="field wide">
                    <label>
                      Available Time Slots for {selectedVenue.name}
                      {selectedVenue.date ? ` · ${prettyDate(selectedVenue.date)}` : ""}
                      {selectedVenue.amount ? ` · ${money(selectedVenue.amount)}` : ""} *
                    </label>
                    <div className="slot-options">
                      {selectedVenue.slots.map((slot) => (
                        <Button
                          key={slot}
                          type="button"
                          size="sm"
                          variant={form.timeSlot === slot ? "botanical" : "ivory"}
                          className="rounded-full"
                          aria-pressed={form.timeSlot === slot}
                          onClick={() => updateField("timeSlot", slot)}
                        >
                          {form.timeSlot === slot && <Check size={14} />}
                          {slot}
                        </Button>
                      ))}
                    </div>
                    {errors.timeSlot && <span className="field-error">{errors.timeSlot}</span>}
                  </div>
                )}
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-3">
                <Button
                  type="submit"
                  variant="candle"
                  size="editorial"
                  className="rounded-full"
                  disabled={submitting}
                >
                  {submitting ? "Sending…" : "Submit Registration"} <ArrowRight size={15} />
                </Button>
                {submitted && selectedVenue && (
                  <span className="text-xs text-sage-dark font-medium">
                    Details sent for {selectedVenue.name} ({form.timeSlot}).
                  </span>
                )}
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
