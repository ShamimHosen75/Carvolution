"use client";
import { useEffect, useRef, useState } from "react";
import { gsap, ScrollTrigger, scrollToId } from "@/lib/motion";
import { Arrow, BrandMark, Close, Menu } from "./Icons";

const LINKS = [
  ["cars", "Cars"],
  ["model", "Model"],
  ["configure", "Configure"],
  ["finance", "Finance"],
  ["showroom", "Showroom"],
] as const;

export default function Nav() {
  const nav = useRef<HTMLElement>(null);
  const bar = useRef<HTMLElement>(null);
  const [light, setLight] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [active, setActive] = useState("");
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const triggers: ScrollTrigger[] = [];
    document.querySelectorAll<HTMLElement>("[data-nav]").forEach((sec) => {
      triggers.push(
        ScrollTrigger.create({
          trigger: sec,
          start: "top 40px",
          end: "bottom 40px",
          onToggle: (s) => s.isActive && setLight(sec.dataset.nav === "light"),
        }),
      );
    });
    LINKS.forEach(([id]) => {
      const el = document.getElementById(id);
      if (!el) return;
      triggers.push(ScrollTrigger.create({ trigger: el, start: "top 50%", end: "bottom 50%", onToggle: (s) => s.isActive && setActive(id), onLeaveBack: () => id === "cars" && setActive("") }));
    });
    triggers.push(
      ScrollTrigger.create({
        start: 0,
        end: "max",
        onUpdate: (s) => {
          if (bar.current) bar.current.style.transform = `scaleX(${s.progress})`;
          setHidden(s.direction === 1 && s.scroll() > 600 && Math.abs(s.getVelocity()) > 300);
          if (s.direction === -1) setHidden(false);
        },
      }),
    );
    const intro = () => gsap.fromTo(nav.current, { y: -90, opacity: 0 }, { y: 0, opacity: 1, duration: 1.2, ease: "expo.out", delay: 0.3, clearProps: "transform" });
    window.addEventListener("carforge:intro", intro, { once: true });
    return () => {
      triggers.forEach((t) => t.kill());
      window.removeEventListener("carforge:intro", intro);
    };
  }, []);

  const go = (id: string) => {
    setOpen(false);
    scrollToId(id);
  };

  return (
    <>
      <nav ref={nav} className={`nav ${hidden && !open ? "hidden" : ""}`} aria-label="Main">
        <a href="#top" className="brand" onClick={(e) => { e.preventDefault(); go("top"); }}>
          <BrandMark className="brand-mark" />
          <span>CARFORGE<b className="brand-3d">3D</b></span>
        </a>
        <div className="nav-links">
          {LINKS.map(([id, label]) => (
            <a key={id} href={`#${id}`} className={active === id ? "active" : ""} onClick={(e) => { e.preventDefault(); go(id); }}>
              {label}
            </a>
          ))}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <button className="btn sm signal" onClick={() => go("test-drive")}>
            Book a test drive
            <span className="arrow"><Arrow size={14} /></span>
          </button>
          <button className="burger" aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen((o) => !o)}>
            {open ? <Close size={20} /> : <Menu size={20} />}
          </button>
        </div>
        <div className="nav-progress"><i ref={bar} /></div>
      </nav>
      {open && (
        <div className="mobile-menu">
          {LINKS.map(([id, label]) => (
            <a key={id} href={`#${id}`} onClick={(e) => { e.preventDefault(); go(id); }}>{label}</a>
          ))}
          <a href="#test-drive" style={{ color: "var(--signal)" }} onClick={(e) => { e.preventDefault(); go("test-drive"); }}>Test drive</a>
        </div>
      )}
    </>
  );
}
