import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageIntro } from "@/components/candle-sections";
import { images } from "@/lib/candle-images";
import { pageHead } from "@/lib/workshop";
const categories = ["All", "Scented", "Decorative", "Jar Candles", "Gifts", "Workshop"];
const photos = [
  { src: images.scented, title: "A quiet botanical glow", category: "Scented" },
  { src: images.hero, title: "The everyday ritual", category: "Jar Candles" },
  { src: images.decorative, title: "Sculpted to be beautiful", category: "Decorative" },
  { src: images.making, title: "A little handmade magic", category: "Workshop" },
  { src: images.gift, title: "Wrapped with love", category: "Gifts" },
  { src: images.lotusPond, title: "Lotus pond botanical tray", category: "Decorative" },
  { src: images.terracottaFloral, title: "Terracotta floral & gold-leaf bowl", category: "Decorative" },
  { src: images.holidaySculpted, title: "Festive holiday sculpted trio", category: "Decorative" },
  { src: images.teddyGift, title: "Ribboned teddy bear gift candles", category: "Gifts" },
  { src: images.archSculpture, title: "Classical arch sculpted candle", category: "Decorative" },
  { src: images.floralPetals, title: "Colorful floral petal candles", category: "Scented" },
  { src: images.creamTeddy, title: "Cream teddy bear ribbon candle", category: "Gifts" },
  { src: images.heartRoses, title: "Heart-shaped rose candles", category: "Gifts" },
];
export const Route = createFileRoute("/gallery")({ validateSearch: (search: Record<string, unknown>): { category?: string } => typeof search["category"] === "string" ? { category: search["category"] } : {}, head: () => pageHead("The Candle Collection", "Explore scented candles, sculptural designs, luxury jars, candle gift collections, and workshop moments."), component: Gallery });
function Gallery() {
  const { category: requested = "All" } = Route.useSearch();
  const [category, setCategory] = useState(categories.includes(requested) ? requested : "All");
  const [selected, setSelected] = useState<number | null>(null);
  useEffect(() => setCategory(categories.includes(requested) ? requested : "All"), [requested]);
  const filtered = photos.filter(photo => category === "All" || photo.category === category);
  const active = selected === null ? null : filtered[selected];
  useEffect(() => {
    if (selected === null) return;
    const before = document.body.style.overflow; document.body.style.overflow = "hidden";
    const key = (event: KeyboardEvent) => { if (event.key === "Escape") setSelected(null); if (event.key === "ArrowRight") setSelected(value => value === null ? null : (value + 1) % filtered.length); if (event.key === "ArrowLeft") setSelected(value => value === null ? null : (value + filtered.length - 1) % filtered.length); };
    document.addEventListener("keydown", key); return () => { document.body.style.overflow = before; document.removeEventListener("keydown", key); };
  }, [selected, filtered.length]);
  return <><PageIntro eyebrow="OUR LITTLE WORLD OF CANDLES" title="A Little Glow, A Lot of Beauty." description="From the first pour to the final flicker — explore our handcrafted creations and the moments behind them." /><div className="page-width pb-16"><div className="filters" aria-label="Collection filters">{categories.map(item => <Button key={item} variant={item === category ? "soft" : "ghost"} size="sm" aria-pressed={item === category} onClick={() => { setCategory(item); setSelected(null); }}>{item}</Button>)}</div><div className="gallery-grid">{filtered.map((photo, index) => <Button variant="ghost" className="gallery-item" key={photo.title} aria-label={`View ${photo.title}`} onClick={() => setSelected(index)}><img src={photo.src} alt={photo.title} loading="lazy" /><span className="gallery-caption">{photo.title}</span></Button>)}</div></div>{active && <div className="lightbox" role="dialog" aria-modal="true" aria-label={active.title} onClick={() => setSelected(null)}><Button variant="ivory" size="icon" className="lightbox-close" aria-label="Close image" autoFocus onClick={() => setSelected(null)}><X /></Button><Button variant="ivory" size="icon" className="lightbox-prev" aria-label="Previous image" onClick={event => { event.stopPropagation(); setSelected(value => value === null ? null : (value + filtered.length - 1) % filtered.length); }}><ArrowLeft /></Button><img src={active.src} alt={active.title} onClick={event => event.stopPropagation()} /><Button variant="ivory" size="icon" className="lightbox-next" aria-label="Next image" onClick={event => { event.stopPropagation(); setSelected(value => value === null ? null : (value + 1) % filtered.length); }}><ArrowRight /></Button></div>}</>;
}
