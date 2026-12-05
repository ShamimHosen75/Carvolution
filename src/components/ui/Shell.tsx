"use client";
import { useEffect, useRef, useState } from "react";
import Lenis from "lenis";
import { gsap, ScrollTrigger, SplitText, prefersReduced } from "@/lib/motion";

/** Smooth scrolling, intro loader, custom cursor and text reveals for the whole page. */
export default function Shell({ children }: { children: React.ReactNode }) {
  const [loaded, setLoaded] = useState(false);

  // Lenis + ScrollTrigger in one loop
  useEffect(() => {
    if (prefersReduced()) return;
    const lenis = new Lenis({ lerp: 0.09, wheelMultiplier: 0.95, touchMultiplier: 1.3 });
    (window as unknown as { __lenis: Lenis }).__lenis = lenis;
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (t: number) => lenis.raf(t * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, []);

  // Text reveals once the loader is gone
  useEffect(() => {
    if (!loaded) return;
    const reduced = prefersReduced();
    const ctx = gsap.context(() => {
      document.querySelectorAll<HTMLElement>("[data-split]").forEach((el) => {
        if (reduced) return;
        SplitText.create(el, {
          type: "lines",
          mask: "lines",
          linesClass: "split-line",
          autoSplit: true,
          onSplit: (self) =>
            gsap.from(self.lines, {
              yPercent: 110,
              rotate: 2,
              duration: 1.15,
              ease: "expo.out",
              stagger: 0.09,
              scrollTrigger: { trigger: el, start: "top 88%", once: true },
            }),
        });
      });
      document.querySelectorAll<HTMLElement>("[data-reveal]").forEach((el) => {
        if (reduced) return;
        gsap.from(el, {
          y: 40,
          opacity: 0,
          duration: 1.1,
          ease: "expo.out",
          delay: Number(el.dataset.delay ?? 0),
          scrollTrigger: { trigger: el, start: "top 90%", once: true },
        });
      });
      document.querySelectorAll<HTMLElement>("[data-stagger]").forEach((el) => {
        if (reduced) return;
        gsap.from(el.children, {
          y: 60,
          opacity: 0,
          duration: 1.1,
          ease: "expo.out",
          stagger: 0.1,
          scrollTrigger: { trigger: el, start: "top 85%", once: true },
        });
      });
      document.querySelectorAll<HTMLElement>("[data-count]").forEach((el) => {
        const raw = el.dataset.count ?? "";
        const num = parseFloat(raw.replace(/[^0-9.]/g, ""));
        if (isNaN(num) || reduced) return;
        const decimals = raw.includes(".") ? raw.split(".")[1].replace(/[^0-9]/g, "").length : 0;
        const prefix = raw.match(/^[^0-9]*/)?.[0] ?? "";
        const o = { v: 0 };
        gsap.to(o, {
          v: num,
          duration: 2,
          ease: "power3.out",
          scrollTrigger: { trigger: el, start: "top 90%", once: true },
          onUpdate: () => {
            el.textContent = prefix + o.v.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
          },
        });
      });
    });
    ScrollTrigger.refresh();
    return () => ctx.revert();
  }, [loaded]);

  return (
    <>
      <Loader onDone={() => setLoaded(true)} />
      <Cursor />
      {children}
    </>
  );
}

function Loader({ onDone }: { onDone: () => void }) {
  const root = useRef<HTMLDivElement>(null);
  const count = useRef<HTMLSpanElement>(null);
  const bar = useRef<HTMLElement>(null);
  const [gone, setGone] = useState(false);
  useEffect(() => {
    const o = { v: 0 };
    const reduced = prefersReduced();
    const tl = gsap.timeline({
      onComplete: () => {
        setGone(true);
        onDone();
      },
    });
    tl.to(o, {
      v: 100,
      duration: reduced ? 0.2 : 2.1,
      ease: "power2.inOut",
      onUpdate: () => {
        if (count.current) count.current.textContent = String(Math.round(o.v)).padStart(3, "0");
        if (bar.current) bar.current.style.transform = `scaleX(${o.v / 100})`;
      },
    });
    tl.to(root.current, { yPercent: -100, duration: reduced ? 0.2 : 1.1, ease: "expo.inOut" }, "+=0.15");
    tl.add(() => window.dispatchEvent(new Event("axion:intro")), "-=0.7");
    return () => {
      tl.kill();
    };
  }, [onDone]);
  if (gone) return null;
  return (
    <div className="loader" ref={root} aria-hidden>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <span className="eyebrow" style={{ color: "rgba(255,255,255,.6)" }}>Preparing the 3D atelier</span>
        <span className="mono" style={{ fontSize: 11, letterSpacing: ".16em", color: "rgba(255,255,255,.5)" }}>AXION / 2027 LINE-UP</span>
      </div>
      <div>
        <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: 20 }}>
          <span className="loader-count" ref={count}>000</span>
          <span className="serif" style={{ fontSize: "clamp(22px,3vw,42px)", color: "rgba(255,255,255,.7)", paddingBottom: "2vw" }}>assembling every part</span>
        </div>
        <div className="loader-bar" style={{ marginTop: 24 }}><i ref={bar} style={{ transform: "scaleX(0)" }} /></div>
      </div>
    </div>
  );
}

function Cursor() {
  const el = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (window.matchMedia("(hover: none)").matches) return;
    const node = el.current!;
    const xTo = gsap.quickTo(node, "x", { duration: 0.35, ease: "power3" });
    const yTo = gsap.quickTo(node, "y", { duration: 0.35, ease: "power3" });
    const move = (e: PointerEvent) => {
      xTo(e.clientX);
      yTo(e.clientY);
      const t = e.target as HTMLElement;
      const drag = !!t.closest?.("[data-cursor='drag']");
      const big = !drag && !!t.closest?.("a, button, select, input, textarea, label");
      node.classList.toggle("drag", drag);
      node.classList.toggle("big", big);
    };
    window.addEventListener("pointermove", move);
    return () => window.removeEventListener("pointermove", move);
  }, []);
  return (
    <div className="cursor" ref={el} aria-hidden>
      <i />
      <span>DRAG</span>
    </div>
  );
}
