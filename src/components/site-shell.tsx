import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ArrowRight, ArrowUp, Menu, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import logoUrl from "@assets/candle-jar-logo.jpg";
const navigation = [
  { href: "/#home", section: "home", label: "Home" },
  { href: "/#collection", section: "collection", label: "Collection" },
  { href: "/#workshop", section: "workshop", label: "Workshop" },
  { href: "/#about", section: "about", label: "Our Craft" },
  { href: "/#contact", section: "contact", label: "Contact" },
] as const;
export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState("home");
  useEffect(() => {
    const sections = ["home", "collection", "workshop", "about", "contact"];
    const onScroll = () => {
      setScrolled(window.scrollY > 15);
      if (window.location.pathname !== "/") return;
      const offset = window.scrollY + 140;
      let current = "home";
      for (const id of sections) {
        const el = document.getElementById(id);
        if (el && el.offsetTop <= offset) current = id;
      }
      setActiveSection(current);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return (
    <header className={`site-header ${scrolled ? "scrolled" : ""}`}>
      <div className="page-width header-inner">
        <Link to="/" aria-label="The Candle Jar home" className="brand-link" onClick={() => setOpen(false)}>
          <img className="brand-logo" src={logoUrl} alt="THE CANDLE JAR – Handmade Candles" />
        </Link>
        <nav aria-label="Main navigation" className={`nav-links ${open ? "open" : ""}`}>
          {navigation.map(item => (
            <a
              key={item.href}
              href={item.href}
              data-status={activeSection === item.section ? "active" : undefined}
              onClick={() => {
                setActiveSection(item.section);
                setOpen(false);
              }}
            >
              {item.label}
            </a>
          ))}
          <Button variant="candle" size="editorial" asChild>
            <a href="/#register" className="nav-cta mobile-only-cta rounded-full" onClick={() => setOpen(false)}>
              Register Now <ArrowRight size={14} />
            </a>
          </Button>
        </nav>
        <div className="header-actions">
          <Button variant="candle" size="editorial" className="rounded-full desktop-cta" asChild>
            <a href="/#register" className="nav-cta" onClick={() => setOpen(false)}>
              Register Now <ArrowRight size={14} />
            </a>
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="mobile-menu-button"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            onClick={() => setOpen(!open)}
          >
            {open ? <X /> : <Menu />}
          </Button>
        </div>
      </div>
    </header>
  );
}
export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="page-width">
        <div className="footer-top-bar">
          <div className="footer-brand">
            <Link to="/" aria-label="The Candle Jar home">
              <img src={logoUrl} alt="The Candle Jar logo" />
            </Link>
            <div>
              <strong>THE CANDLE JAR</strong>
              <p>A little warmth. A little wonder. Thoughtfully handmade candles for life's beautiful moments.</p>
            </div>
          </div>
          <Button variant="candle" size="editorial" className="rounded-full" asChild>
            <a href="/#register">
              Join a Workshop <ArrowRight size={14} />
            </a>
          </Button>
        </div>

        <div className="footer-grid">
          <div>
            <h4>EXPLORE</h4>
            <a href="/#home">Home</a>
            <a href="/#collection">The collection</a>
            <a href="/#workshop">Our workshops</a>
            <a href="/#about">Our craft</a>
          </div>
          <div>
            <h4>STUDIO &amp; GIFTS</h4>
            <a href="/#register">Reserve a seat</a>
            <a href="/#collection">Gift collections</a>
            <a href="/#workshop">Studio locations</a>
          </div>
          <div>
            <h4>LET'S CONNECT</h4>
            <a href="/#contact">Contact us</a>
            <a href="/#register">Workshop registration</a>
            <div className="flex gap-3 mt-3 items-center">
              <Button
                variant="ghost"
                size="icon"
                className="rounded-full h-8 w-8 p-0 bg-transparent hover:bg-transparent border-0 shadow-none"
                title="Instagram"
                aria-label="Instagram"
                onClick={() => toast.info("Our Instagram profile will be added soon.")}
              >
                <svg viewBox="0 0 24 24" className="!h-6 !w-6" aria-hidden="true">
                  <defs>
                    <linearGradient id="ig-grad" x1="0%" y1="100%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#f58529" />
                      <stop offset="50%" stopColor="#dd2a7b" />
                      <stop offset="100%" stopColor="#8134af" />
                    </linearGradient>
                  </defs>
                  <rect x="2" y="2" width="20" height="20" rx="5.5" fill="url(#ig-grad)" />
                  <circle cx="12" cy="12" r="4.2" fill="none" stroke="#fff" strokeWidth="1.8" />
                  <circle cx="17.2" cy="6.8" r="1.1" fill="#fff" />
                </svg>
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="rounded-full h-8 w-8 p-0 bg-transparent hover:bg-transparent border-0 shadow-none"
                title="Facebook"
                aria-label="Facebook"
                onClick={() => toast.info("Our Facebook page will be added soon.")}
              >
                <svg viewBox="0 0 24 24" className="!h-6 !w-6" aria-hidden="true">
                  <circle cx="12" cy="12" r="10" fill="#1877F2" />
                  <path
                    d="M13.5 21v-7.2h2.4l.4-2.8h-2.8V9.2c0-.8.2-1.4 1.4-1.4h1.5V5.3c-.3 0-1.2-.1-2.2-.1-2.2 0-3.7 1.3-3.7 3.8v2H8v2.8h2.5V21h3z"
                    fill="#fff"
                  />
                </svg>
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="rounded-full h-8 w-8 p-0 bg-transparent hover:bg-transparent border-0 shadow-none"
                title="WhatsApp"
                aria-label="WhatsApp"
                onClick={() => toast.info("WhatsApp contact details will be available soon.")}
              >
                <svg viewBox="0 0 24 24" className="!h-6 !w-6" aria-hidden="true">
                  <circle cx="12" cy="12" r="10" fill="#25D366" />
                  <path
                    d="M16.6 14.3c-.2-.1-1.4-.7-1.6-.8-.2-.1-.4-.1-.6.1-.2.2-.7.8-.8.9-.1.1-.3.2-.5.1-.3-.1-1-.4-2-1.2-.7-.6-1.2-1.4-1.4-1.7-.1-.2 0-.4.1-.5l.4-.4.3-.5c.1-.2 0-.3 0-.4-.1-.1-.6-1.4-.8-1.9-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.5.1-.7.3-.2.3-.9.9-.9 2.2s.9 2.5 1 2.7c.1.2 1.8 2.8 4.4 3.9.6.3 1.1.4 1.5.5.6.2 1.2.2 1.6.1.5-.1 1.4-.6 1.6-1.1.2-.6.2-1 .1-1.1-.1-.1-.2-.2-.5-.3z"
                    fill="#fff"
                  />
                </svg>
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="rounded-full h-8 w-8 p-0 bg-transparent hover:bg-transparent border-0 shadow-none"
                title="YouTube"
                aria-label="YouTube"
                onClick={() => toast.info("Our YouTube channel will be added soon.")}
              >
                <svg viewBox="0 0 24 24" className="!h-6 !w-6" aria-hidden="true">
                  <rect x="2" y="5" width="20" height="14" rx="4" fill="#FF0000" />
                  <path d="M10 9.2l5.6 2.8L10 14.8V9.2z" fill="#fff" />
                </svg>
              </Button>
            </div>
          </div>
          <div>
            <h4>MADE WITH INTENTION</h4>
            <p>Small batches. Pure natural wax.<br />Botanical scents crafted to feel like home.</p>
            <Link to="/register" className="text-arrow mt-2">
              Make a candle with us <ArrowRight size={12} />
            </Link>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} THE CANDLE JAR. All rights reserved.</span>
          <span>Handmade with Love · Crafted to Glow</span>
        </div>
      </div>
    </footer>
  );
}
export function FloatingTools() {
  const [visible, setVisible] = useState(false);
  useEffect(() => { const check = () => setVisible(window.scrollY > 500); window.addEventListener("scroll", check, { passive: true }); return () => window.removeEventListener("scroll", check); }, []);
  return <>{visible && <Button className="back-top" variant="ivory" size="icon" aria-label="Back to top" title="Back to top" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}><ArrowUp /></Button>}<Button className="floating-contact rounded-full h-12 w-12 p-0 bg-transparent hover:bg-transparent border-0 shadow-none" variant="ghost" size="icon" aria-label="WhatsApp contact" title="WhatsApp contact" onClick={() => toast.info("WhatsApp contact details will be available soon.")}><svg viewBox="0 0 24 24" className="!h-11 !w-11 drop-shadow-md" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="#25D366" /><path d="M16.6 14.3c-.2-.1-1.4-.7-1.6-.8-.2-.1-.4-.1-.6.1-.2.2-.7.8-.8.9-.1.1-.3.2-.5.1-.3-.1-1-.4-2-1.2-.7-.6-1.2-1.4-1.4-1.7-.1-.2 0-.4.1-.5l.4-.4.3-.5c.1-.2 0-.3 0-.4-.1-.1-.6-1.4-.8-1.9-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.5.1-.7.3-.2.3-.9.9-.9 2.2s.9 2.5 1 2.7c.1.2 1.8 2.8 4.4 3.9.6.3 1.1.4 1.5.5.6.2 1.2.2 1.6.1.5-.1 1.4-.6 1.6-1.1.2-.6.2-1 .1-1.1-.1-.1-.2-.2-.5-.3z" fill="#fff" /></svg></Button></>;
}
