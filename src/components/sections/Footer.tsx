"use client";
import { scrollToId } from "@/lib/motion";
import { BrandMark } from "@/components/ui/Icons";

export default function Footer() {
  const l = (id: string, t: string) => (<a href={`#${id}`} onClick={(e) => { e.preventDefault(); scrollToId(id); }}>{t}</a>);
  return (
    <footer className="footer" data-nav="dark">
      <div className="wrap">
        <div className="footer-cols">
          <div>
            <div className="brand" style={{ marginBottom: 16 }}><BrandMark className="brand-mark" /> AXION</div>
            <p style={{ color: "var(--muted-d)", maxWidth: "38ch", margin: 0 }}>A concept showroom for fictional cars. Built to show what a real-time 3D buying journey can feel like.</p>
          </div>
          <div><h5>Explore</h5>{l("cars", "Line-up")}{l("model", "The model")}{l("configure", "Configurator")}</div>
          <div><h5>Buy</h5>{l("finance", "Finance")}{l("test-drive", "Test drive")}{l("showroom", "Showrooms")}</div>
          <div><h5>Contact</h5><a href="#showroom" onClick={(e) => { e.preventDefault(); scrollToId("showroom"); }}>hello@axion.example</a><a href="#showroom" onClick={(e) => { e.preventDefault(); scrollToId("showroom"); }}>+1 (555) 010 2027</a></div>
        </div>
        <div className="footer-word" aria-hidden>AXION</div>
        <div className="footer-base">
          <span>© 2027 AXION Atelier. Concept project: cars, prices and contacts are made up.</span>
          <span>Requests are only checked in your browser and are not sent anywhere.</span>
        </div>
      </div>
    </footer>
  );
}
