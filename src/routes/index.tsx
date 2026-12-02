import { createFileRoute, Link } from "@tanstack/react-router";
import { Droplets, Flame, Gift, Mail, MapPin, Phone, Sparkles } from "lucide-react";
import { getPublicVenues } from "@backend";
import { Collections, Eyebrow } from "@/components/candle-sections";
import { Button } from "@/components/ui/button";
import { QuickRegisterSection } from "@frontend/components/QuickRegisterSection";
import { WorkshopDetailsSection } from "@frontend/components/WorkshopDetailsSection";
import { images } from "@/lib/candle-images";
import { pageHead } from "@/lib/workshop";

export const Route = createFileRoute("/")({
  loader: async () => ({ venues: await getPublicVenues() }),
  head: () =>
    pageHead(
      "Handmade Candles, Beautiful Moments",
      "Discover premium handcrafted candles, botanical fragrances, thoughtful gifts, and hands-on candle-making workshops at THE CANDLE JAR.",
    ),
  component: Index,
});

const wayFeatures = [
  { icon: Flame, label: "01 · MELT & INFUSE", text: "Pure natural soy wax is gently melted and blended with botanical oils." },
  { icon: Droplets, label: "02 · WICK & POUR", text: "Cotton wicks are centered by hand before slow, small-batch pouring." },
  { icon: Sparkles, label: "03 · SCULPT & BLOOM", text: "Delicate wax petals, botanicals, and gold-leaf details are placed." },
  { icon: Gift, label: "04 · CURE & WRAP", text: "Each candle cures naturally for a clean burn before being wrapped." },
];

function Index() {
  const { venues } = Route.useLoaderData();
  return (
    <>
      <section className="hive-hero" id="home">
        <div className="page-width hive-hero-grid reveal">
          <img
            className="hive-hero-photo"
            src={images.makingStudio}
            alt="Artisan pouring natural soy wax into a botanical candle jar"
            fetchPriority="high"
          />
          <div className="hive-hero-card">
            <h1>Create Something Beautiful with Your Own Hands</h1>
            <p>
              Discover the creator within you, with the art of hand-poured botanical candles and studio workshops.
            </p>
            <Button variant="ivory" size="editorial" className="rounded-full" asChild>
              <a href="#register">GET STARTED</a>
            </Button>
            <svg
              className="hero-floral-accent"
              viewBox="0 0 180 140"
              fill="none"
              aria-hidden="true"
            >
              {/* Lavender stems */}
              <path d="M140 138 C135 102, 146 66, 156 26" stroke="rgba(230,208,114,0.45)" strokeWidth="1.5" strokeLinecap="round" />
              <path d="M114 138 C114 108, 122 78, 130 46" stroke="rgba(255,255,255,0.28)" strokeWidth="1.3" strokeLinecap="round" />
              <path d="M158 138 C156 112, 164 88, 172 62" stroke="rgba(255,255,255,0.25)" strokeWidth="1.2" strokeLinecap="round" />
              {/* Lavender buds */}
              <ellipse cx="155" cy="28" rx="3.2" ry="5.5" transform="rotate(-14 155 28)" fill="rgba(230,208,114,0.55)" />
              <ellipse cx="149" cy="40" rx="3" ry="5" transform="rotate(-32 149 40)" fill="rgba(230,208,114,0.45)" />
              <ellipse cx="157" cy="42" rx="3" ry="5" transform="rotate(18 157 42)" fill="rgba(230,208,114,0.45)" />
              <ellipse cx="145" cy="54" rx="3.2" ry="5.2" transform="rotate(-28 145 54)" fill="rgba(230,208,114,0.4)" />
              <ellipse cx="153" cy="56" rx="3.2" ry="5.2" transform="rotate(20 153 56)" fill="rgba(230,208,114,0.4)" />
              <ellipse cx="142" cy="68" rx="3" ry="5" transform="rotate(-25 142 68)" fill="rgba(230,208,114,0.35)" />
              <ellipse cx="150" cy="70" rx="3" ry="5" transform="rotate(22 150 70)" fill="rgba(230,208,114,0.35)" />
              {/* Secondary lavender buds */}
              <ellipse cx="129" cy="48" rx="2.6" ry="4.5" transform="rotate(-12 129 48)" fill="rgba(255,255,255,0.35)" />
              <ellipse cx="123" cy="59" rx="2.5" ry="4.2" transform="rotate(-30 123 59)" fill="rgba(255,255,255,0.28)" />
              <ellipse cx="131" cy="61" rx="2.5" ry="4.2" transform="rotate(18 131 61)" fill="rgba(255,255,255,0.28)" />
              <ellipse cx="120" cy="72" rx="2.6" ry="4.4" transform="rotate(-24 120 72)" fill="rgba(255,255,255,0.24)" />
              <ellipse cx="128" cy="74" rx="2.6" ry="4.4" transform="rotate(20 128 74)" fill="rgba(255,255,255,0.24)" />
              {/* Simple 5-petal blossom */}
              <g transform="translate(88 106)">
                <ellipse cx="0" cy="-9" rx="4.5" ry="7.5" fill="rgba(230,208,114,0.32)" />
                <ellipse cx="0" cy="-9" rx="4.5" ry="7.5" transform="rotate(72)" fill="rgba(230,208,114,0.32)" />
                <ellipse cx="0" cy="-9" rx="4.5" ry="7.5" transform="rotate(144)" fill="rgba(230,208,114,0.32)" />
                <ellipse cx="0" cy="-9" rx="4.5" ry="7.5" transform="rotate(216)" fill="rgba(230,208,114,0.32)" />
                <ellipse cx="0" cy="-9" rx="4.5" ry="7.5" transform="rotate(288)" fill="rgba(230,208,114,0.32)" />
                <circle cx="0" cy="0" r="3.2" fill="rgba(255,255,255,0.45)" />
              </g>
              {/* Small leaf */}
              <path d="M102 136 Q94 116 74 112 Q86 128 102 136 Z" fill="rgba(255,255,255,0.18)" />
            </svg>
          </div>
        </div>
      </section>

      <Collections />

      <div id="workshop">
        <WorkshopDetailsSection />
      </div>

      <section className="hive-way-band" id="about">
        <div className="page-width hive-way-grid">
          <div>
            <h2>we do it the candle jar way</h2>
            <div className="hive-way-features">
              {wayFeatures.map(({ icon: Icon, label, text }) => (
                <div className="hive-way-item" key={label}>
                  <div className="hive-way-icon">
                    <Icon size={18} strokeWidth={1.5} />
                  </div>
                  <span>{label}</span>
                  <p>{text}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="hive-way-collage">
            <div className="collage-col">
              <div className="collage-card collage-arch-purple">
                <img
                  src={images.makingKit}
                  alt="THE CANDLE JAR candle making kit"
                  loading="lazy"
                />
              </div>
              <div className="collage-pill-gold">
                <span className="collage-stars">★★★★★</span>
                <strong>250+ Candles Poured</strong>
              </div>
              <div className="collage-card collage-pink-badge">
                <span>All Materials Included</span>
                <small>Soy wax, wicks &amp; botanicals</small>
              </div>
            </div>
            <div className="collage-col">
              <div className="collage-card collage-blue-stat">
                <img
                  src={images.lotusPond}
                  alt="Lotus pond botanical candle"
                  loading="lazy"
                />
              </div>
              <div className="collage-card collage-coral-oval">
                <img
                  src={images.terracottaFloral}
                  alt="Terracotta floral handmade candle"
                  loading="lazy"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <QuickRegisterSection initialVenues={venues} />

      <section className="hive-involved">
        <div className="page-width">
          <h2 className="hive-section-title plum">go creative and get involved</h2>
          <p className="hive-involved-intro">
            We craft sculptural botanical candles, seasonal keepsakes, and extra special gifts for every occasion — or
            join our weekend studio to pour your own.
          </p>
          <div className="hive-involved-grid">
            <article className="hive-involved-card">
              <img src={images.workshopCreative} alt="Artisan hands pouring soy wax at THE CANDLE JAR workshop studio" loading="lazy" />
              <span className="hive-involved-tag">WORKSHOPS</span>
              <h3>Hands-on candle making studio</h3>
              <p>An intimate environment to slow down, blend fragrances, and pour your own handmade candle.</p>
              <Button variant="candle" size="editorial" className="rounded-full" asChild>
                <a href="#register">BOOK NOW</a>
              </Button>
            </article>
            <article className="hive-involved-card">
              <img src={images.giftsCreative} alt="Luxury handmade candle gift box with sage ribbon and eucalyptus" loading="lazy" />
              <span className="hive-involved-tag">GIFT COLLECTIONS</span>
              <h3>Thoughtful gifts with a warm glow</h3>
              <p>Curated handmade candle gifts wrapped with love for birthdays, celebrations, and home.</p>
              <Button variant="ivory" size="editorial" className="rounded-full" asChild>
                <a href="#collection">SHOP GIFTS</a>
              </Button>
            </article>
          </div>
        </div>
      </section>

      <section className="hive-contact-band" id="contact">
        <div className="page-width">
          <div className="contact-strip-card">
            <div>
              <Eyebrow>GET IN TOUCH</Eyebrow>
              <h2 className="hive-section-title plum">connect with our studio</h2>
              <p className="text-xs text-muted-foreground m-0">
                Questions about private workshops, custom gift hampers, or bulk orders? Reach out anytime.
              </p>
            </div>
            <div className="contact-strip-items">
              <div className="contact-strip-item">
                <Mail size={16} />
                <div>
                  <span>EMAIL</span>
                  <strong>hello@thecandlejar.in</strong>
                </div>
              </div>
              <div className="contact-strip-item">
                <Phone size={16} />
                <div>
                  <span>STUDIO LINE</span>
                  <strong>+91 98765 43210</strong>
                </div>
              </div>
              <div className="contact-strip-item">
                <MapPin size={16} />
                <div>
                  <span>STUDIOS</span>
                  <strong>Hyderabad &amp; Bengaluru</strong>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
