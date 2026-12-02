import { Link } from "@tanstack/react-router";
import { ArrowRight, Clock3, Leaf, Heart, Sparkles, Gift, Users, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { images, collections } from "@/lib/candle-images";
export function Eyebrow({ children }: { children: React.ReactNode }) { return <div className="eyebrow"><span className="eyebrow-line" />{children}</div>; }
const marqueeCollections = [...collections, ...collections];
export function Collections() {
  return (
    <section className="section collection-section" id="collection">
      <div className="page-width">
        <div className="collection-header-row">
          <div>
            <Eyebrow>SMALL-BATCH ARTISAN COLLECTION</Eyebrow>
            <h2 className="hive-section-title">what we craft</h2>
          </div>
          <Link to="/gallery" search={{ category: "All" }} className="text-arrow">
            View all <ArrowRight size={13} />
          </Link>
        </div>
        <div className="collection-marquee">
          <div className="collection-marquee-track">
            {marqueeCollections.map((item, idx) => (
              <Link
                key={`${item.title}-${idx}`}
                to="/gallery"
                search={{ category: item.category }}
                aria-label={`Explore ${item.title}`}
                title={item.title}
                className="collection-round-card"
              >
                <img src={item.image} alt={item.title} loading="lazy" style={{ objectPosition: item.position ?? "center" }} />
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
export function ValuesStrip() { return <div className="values-strip"><div className="page-width values-inner">{[{ icon: Heart, text: "Handcrafted with love" }, { icon: Leaf, text: "Inspired by nature" }, { icon: Sparkles, text: "Beautifully unique designs" }, { icon: Gift, text: "Made for meaningful moments" }].map(({ icon: Icon, text }) => <div className="value" key={text}><Icon strokeWidth={1.5} /><span>{text}</span></div>)}</div></div>; }
export function StorySection({ full = false }: { full?: boolean }) { return <section className="section"><div className="page-width story-grid"><div className="story-copy"><Eyebrow>THE HEART BEHIND THE GLOW</Eyebrow><h2>Crafted with Passion,<br /><em>Inspired by Nature.</em></h2><p>At THE CANDLE JAR, every candle tells a story. We believe in creating beautiful handmade candles that transform ordinary moments into extraordinary experiences.</p><p>Each candle is carefully crafted with creativity, attention to detail and love — a little piece of our heart, made to brighten your home.</p>{full && <p>From choosing harmonious fragrances to adding the final handmade touch, we take time with every detail. Inspired by natural textures and simple everyday rituals, our creations celebrate the beauty of slowing down.</p>}<div className="story-details"><div><strong>Handmade</strong><span>With care, always</span></div><div><strong>Unique</strong><span>By nature & design</span></div><div><strong>Heartfelt</strong><span>For every candle lover</span></div></div><div className="hero-actions"><Button variant="ivory" size="editorial" asChild><Link to={full ? "/gallery" : "/about"}>{full ? "Discover the collection" : "Our story"}<ArrowRight /></Link></Button></div></div><img className="story-photo" src={images.making} alt="An artisan carefully pouring wax into a handmade candle jar" loading="lazy" /></div></section>; }
export function WorkshopSection() { return <section className="section workshop-band"><div className="page-width workshop-grid"><img src={images.making} alt="Hands pouring wax at a candle-making workshop" loading="lazy" /><div><Eyebrow>POUR A LITTLE OF YOURSELF INTO IT</Eyebrow><h2>Create Something Beautiful<br /><em>with Your Own Hands.</em></h2><p>Slow down, get creative, and discover the art of candle making. Join our hands-on workshop and take home a beautiful candle that's entirely your own.</p><div className="workshop-facts"><span><Clock3 size={15} /> 2–3 hours</span><span><Users size={15} /> Beginner friendly</span><span><Check size={15} /> All materials included</span></div><Button variant="botanical" size="editorial" asChild><Link to="/register">Reserve Your Workshop Seat <ArrowRight /></Link></Button></div></div></section>; }
export function PageIntro({ eyebrow, title, description }: { eyebrow: string; title: string; description: string }) { return <div className="page-intro reveal"><Eyebrow>{eyebrow}</Eyebrow><h1>{title}</h1><p>{description}</p></div>; }
