"use client";
import { useState } from "react";
import { SHOWROOMS } from "@/lib/cars";
import { scrollToId } from "@/lib/motion";
import { Arrow, Clock, Pin } from "@/components/ui/Icons";

const WHY = [
  ["Private test drives", "Drive any car in the line-up with a product specialist riding along."],
  ["Personal configuration", "Build your spec in 3D at home, then refine it with us in the atelier."],
  ["Tailored finance", "Payment plans arranged with our finance partners around you."],
  ["Part exchange", "Bring your current car for a valuation towards your new one."],
];

export default function WhyShowroom() {
  const [city, setCity] = useState(SHOWROOMS[0].id);
  const room = SHOWROOMS.find((s) => s.id === city)!;
  return (
    <section id="showroom" className="sec dark" data-nav="dark">
      <div className="wrap">
        <div className="eyebrow" style={{ color: "var(--muted-d)", marginBottom: 30 }}>Why CarForge 3D</div>
        <div className="why" data-stagger>
          {WHY.map(([t, d], i) => (
            <div key={t}>
              <div className="num">{String(i + 1).padStart(2, "0")}</div>
              <h4>{t}</h4>
              <p>{d}</p>
            </div>
          ))}
        </div>
        <div className="show-grid" style={{ marginTop: "clamp(90px,10vw,160px)" }}>
          <div>
            <div className="eyebrow" style={{ color: "var(--signal)" }}>Showrooms</div>
            <h2 className="display h2" style={{ margin: "18px 0 22px" }} data-split>Ready when<br />you are.</h2>
            <p className="lede" data-reveal>Visit us to see the cars in person, or send your configuration ahead and we will have it waiting.</p>
            <div style={{ marginTop: 30 }} data-reveal>
              <button className="btn signal" onClick={() => scrollToId("test-drive")}>Plan a visit <span className="arrow"><Arrow size={15} /></span></button>
            </div>
          </div>
          <div className="show-card" data-reveal>
            <div className="city-tabs">
              {SHOWROOMS.map((s) => <button key={s.id} className={city === s.id ? "on" : ""} onClick={() => setCity(s.id)}>{s.city}</button>)}
            </div>
            <div style={{ display: "flex", gap: 12, alignItems: "flex-start", marginBottom: 22 }}>
              <Pin size={18} style={{ color: "var(--signal)", flex: "none", marginTop: 3 }} />
              <div>
                <div style={{ fontWeight: 700, fontSize: 18 }}>{room.name}</div>
                <div style={{ color: "var(--muted-d)" }}>{room.address}</div>
              </div>
            </div>
            <div className="field-label" style={{ color: "var(--muted-d)", display: "flex", gap: 8, justifyContent: "flex-start" }}><Clock size={13} /> Opening hours</div>
            <div className="hours">
              {room.hours.map(([d, h]) => <div className="r" key={d}><span>{d}</span><span>{h}</span></div>)}
            </div>
            <p className="fine" style={{ color: "var(--muted-d)", marginTop: 16 }}>Demo details. Addresses are placeholders.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
