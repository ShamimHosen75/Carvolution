"use client";
import { useEffect, useRef } from "react";
import { gsap, scrollToId } from "@/lib/motion";
import { Arrow } from "@/components/ui/Icons";

export default function Craft() {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ scrollTrigger: { trigger: ref.current, start: "top 80%", end: "center center", scrub: 0.8 } });
      tl.fromTo(".craft-media", { clipPath: "inset(18% 14% 18% 14% round 32px)" }, { clipPath: "inset(0% 0% 0% 0% round 0px)", ease: "none" });
      gsap.fromTo(".craft-car", { xPercent: 14, scale: 0.92 }, { xPercent: -4, scale: 1.04, ease: "none", scrollTrigger: { trigger: ref.current, start: "top bottom", end: "bottom top", scrub: true } });
    }, ref);
    return () => ctx.revert();
  }, []);
  return (
    <section ref={ref} className="craft" data-nav="dark">
      <div className="craft-media">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <div className="craft-glow" aria-hidden />
        <img className="craft-car" src="/cars/raijin.webp" alt="Raijin GT" />
      </div>
      <div className="craft-copy">
        <div className="wrap">
          <div className="eyebrow" style={{ color: "var(--signal)" }}>Craftsmanship</div>
          <h2 className="display h2" style={{ margin: "18px 0 22px" }} data-split>Every detail,<br />your way.</h2>
          <p className="lede" style={{ color: "rgba(255,255,255,.72)" }} data-reveal>Paint, wheels, brake calipers, leather and carbon. Choose each one and build a specification that is yours alone.</p>
          <div style={{ marginTop: 30 }} data-reveal>
            <button className="btn light" onClick={() => scrollToId("configure")}>Configure yours <span className="arrow"><Arrow size={15} /></span></button>
          </div>
        </div>
      </div>
    </section>
  );
}
