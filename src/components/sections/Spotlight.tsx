"use client";
import { useEffect, useRef } from "react";
import { getCar } from "@/lib/cars";
import { gsap, scrollToId } from "@/lib/motion";
import { Arrow } from "@/components/ui/Icons";

const CAR = getCar("volta");

export default function Spotlight() {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(".spot-car", { xPercent: 18, scale: 0.9 }, { xPercent: -10, scale: 1.04, ease: "none", scrollTrigger: { trigger: ".spot-media", start: "top bottom", end: "bottom top", scrub: true } });
      gsap.fromTo(".spot-word", { xPercent: 10 }, { xPercent: -25, ease: "none", scrollTrigger: { trigger: ".spot-media", start: "top bottom", end: "bottom top", scrub: true } });
    }, ref);
    return () => ctx.revert();
  }, []);
  return (
    <section id="model" ref={ref} className="dark spot" data-nav="dark">
      <div className="spot-media">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <div className="spot-glow" aria-hidden />
        <img className="spot-car" src="/cars/volta.webp" alt={CAR.name} />
        <div className="spot-word display" aria-hidden style={{ position: "absolute", top: "14vh", left: 0, fontSize: "22vw", whiteSpace: "nowrap", color: "transparent", WebkitTextStroke: "1px rgba(255,255,255,.18)", zIndex: 1 }}>
          {CAR.wordmark} · {CAR.wordmark}
        </div>
        <div className="spot-title">
          <div className="wrap" style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: 30, flexWrap: "wrap" }}>
            <div>
              <div className="eyebrow" style={{ color: "var(--signal)" }}>The model</div>
              <h2 className="display h2" style={{ margin: "18px 0 14px" }} data-split>{CAR.name}</h2>
              <p className="lede" data-reveal>{CAR.tagline}. Configure it here, then see it in person and book a drive at our atelier.</p>
            </div>
            <button className="btn light" data-reveal onClick={() => scrollToId("test-drive")}>
              Book a test drive <span className="arrow"><Arrow size={15} /></span>
            </button>
          </div>
        </div>
      </div>
      <div className="wrap" style={{ paddingBottom: "clamp(90px,10vw,160px)" }}>
        <div className="big-stats">
          {CAR.specs.map((s) => (
            <div key={s.label}>
              <div className="l">{s.label}</div>
              <div className="n tnum"><span data-count={s.value}>{s.value}</span><small>{s.unit}</small></div>
            </div>
          ))}
        </div>
        <div className="hl-grid" data-stagger>
          {CAR.highlights.map((h, i) => (
            <div key={h.title}>
              <div className="num">{String(i + 1).padStart(2, "0")}</div>
              <h4>{h.title}</h4>
              <p>{h.body}</p>
            </div>
          ))}
        </div>
        <p className="fine" style={{ color: "var(--muted-d)", marginTop: 50 }}>Figures are illustrative for this fictional concept car.</p>
      </div>
    </section>
  );
}
