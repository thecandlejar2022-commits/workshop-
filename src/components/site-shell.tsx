import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ArrowRight, ArrowUp, Instagram, Facebook, Menu, MessageCircle, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import logo from "@/assets/logo.png.asset.json";
const navigation = [{ to: "/", label: "Home" }, { to: "/about", label: "About" }, { to: "/gallery", label: "Gallery" }, { to: "/workshop", label: "Workshop" }, { to: "/contact", label: "Contact" }] as const;
export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => { const onScroll = () => setScrolled(window.scrollY > 15); onScroll(); window.addEventListener("scroll", onScroll, { passive: true }); return () => window.removeEventListener("scroll", onScroll); }, []);
  return <header className={`site-header ${scrolled ? "scrolled" : ""}`}><div className="page-width header-inner"><Link to="/" aria-label="The Candle Jar home" onClick={() => setOpen(false)}><img className="brand-logo" src={logo.url} alt="THE CANDLE JAR – Handmade Candles" /></Link><nav aria-label="Main navigation" className={`nav-links ${open ? "open" : ""}`}>{navigation.map(item => <Link key={item.to} to={item.to} activeOptions={{ exact: true }} onClick={() => setOpen(false)}>{item.label}</Link>)}<Button variant="candle" size="editorial" asChild><Link to="/register" className="nav-cta" onClick={() => setOpen(false)}>Register Now <ArrowRight size={14} /></Link></Button></nav><Button variant="ghost" size="icon" className="mobile-menu-button" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</Button></div></header>;
}
export function SiteFooter() {
  return <footer className="site-footer"><div className="page-width"><div className="footer-grid"><div className="footer-brand"><Link to="/"><img src={logo.url} alt="The Candle Jar original logo" /></Link><p>A little warmth. A little wonder.<br />Thoughtfully handmade candles for life's beautiful moments.</p></div><div><h4>EXPLORE</h4><Link to="/about">Our story</Link><Link to="/gallery">The collection</Link><Link to="/workshop">Our workshops</Link></div><div><h4>LET'S CONNECT</h4><Link to="/contact">Contact us</Link><Link to="/register">Workshop registration</Link><div className="flex gap-2"><Button variant="ghost" size="icon" title="Instagram" aria-label="Instagram" onClick={() => toast.info("Our Instagram profile will be added soon.")}><Instagram /></Button><Button variant="ghost" size="icon" title="Facebook" aria-label="Facebook" onClick={() => toast.info("Our Facebook page will be added soon.")}><Facebook /></Button></div></div><div><h4>MADE WITH INTENTION</h4><p>Small batches. Beautiful details.<br />A glow that feels like home.</p><Link to="/register" className="text-arrow">Make a candle with us <ArrowRight size={12} /></Link></div></div><div className="footer-bottom"><span>© {new Date().getFullYear()} THE CANDLE JAR. All rights reserved.</span><span>Handmade with Love, Crafted to Glow.</span></div></div></footer>;
}
export function FloatingTools() {
  const [visible, setVisible] = useState(false);
  useEffect(() => { const check = () => setVisible(window.scrollY > 500); window.addEventListener("scroll", check, { passive: true }); return () => window.removeEventListener("scroll", check); }, []);
  return <>{visible && <Button className="back-top" variant="ivory" size="icon" aria-label="Back to top" title="Back to top" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}><ArrowUp /></Button>}<Button className="floating-contact rounded-full h-11 w-11 shadow-sm" variant="botanical" size="icon" aria-label="WhatsApp contact" title="WhatsApp contact" onClick={() => toast.info("WhatsApp contact details will be available soon.")}><MessageCircle /></Button></>;
}
