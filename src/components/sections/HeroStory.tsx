"use client";
import { useEffect, useRef, useState } from "react";
import { getCar } from "@/lib/cars";
import { gsap, prefersReduced, scrollToId } from "@/lib/motion";
import { Arrow } from "@/components/ui/Icons";
import Magnetic from "@/components/ui/Magnetic";

const HERO = getCar("volta");

/**
 * Pieces cut from the supplied photo. l/t/w/h place each piece (in % of the photo) so that,
 * when every offset is zero, the pieces rebuild the original photo pixel for pixel.
 * dx/dy are the exploded offsets in % of the car's width/height; order sets the build sequence.
 */
const PARTS = [
  { name: "nose", label: "Front fascia", l: 2.7778, t: 60.7843, w: 45.8333, h: 33.0532, dx: -14, dy: 24, order: 0 },
  { name: "bonnet", label: "Bonnet", l: 4.4192, t: 27.7311, w: 44.1919, h: 43.6975, dx: -10, dy: -32, order: 1 },
  { name: "door", label: "Door", l: 48.6111, t: 33.0532, w: 26.1364, h: 38.6555, dx: 4, dy: -36, order: 2 },
  { name: "skirt", label: "Side skirt", l: 48.6111, t: 66.3866, w: 26.1364, h: 23.5294, dx: 6, dy: 40, order: 3 },
  { name: "rear", label: "Rear haunch", l: 74.7475, t: 11.2045, w: 22.4747, h: 57.423, dx: 11, dy: -24, order: 4 },
  { name: "glass", label: "Glass canopy", l: 20.3283, t: 6.1625, w: 61.2374, h: 36.6947, dx: 0, dy: -66, order: 5 },
  { name: "wheelF", label: "Forged wheel", l: 47.3485, t: 45.6583, w: 13.5101, h: 44.2577, dx: -4, dy: 64, order: 6 },
  { name: "wheelR", label: "Rear wheel", l: 88.3838, t: 26.0504, w: 8.5859, h: 33.0532, dx: 12, dy: 50, order: 7 },
] as const;

const STAGGER = 0.32;
const LAST = Math.max(...PARTS.map((p) => p.order));
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const smoother = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);

const CHAPTERS = ["Intro", "Parts", "Assembly", "Yours"];
const CH_POS = [0, 0.22, 0.55, 0.95];

export default function HeroStory() {
  const section = useRef<HTMLElement>(null);
  const sticky = useRef<HTMLDivElement>(null);
  const car = useRef<HTMLDivElement>(null);
  const pieces = useRef<(HTMLDivElement | null)[]>([]);
  const assembly = useRef(0);
  const [chapter, setChapter] = useState(0);
  const pct = useRef<HTMLSpanElement>(null);
  const pct2 = useRef<HTMLSpanElement>(null);

  // Per-frame assembly: each piece glides in a straight line to its seat, staggered by order.
  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    let smooth = assembly.current;
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const goal = assembly.current;
      smooth += (goal - smooth) * (1 - Math.exp(-dt * 4));
      if (Math.abs(goal - smooth) < 1e-4) smooth = goal;
      const box = car.current;
      if (box) {
        const W = box.offsetWidth;
        const H = box.offsetHeight;
        const t = now / 1000;
        const s = smoother(clamp01(smooth));
        box.style.transform = s >= 0.9999 ? "none" : `scale(${0.76 + 0.24 * s})`;
        PARTS.forEach((p, i) => {
          const el = pieces.current[i];
          if (!el) return;
          const delay = (p.order / LAST) * STAGGER;
          const inv = 1 - smoother(clamp01((smooth - delay) / (1 - STAGGER)));
          if (inv < 0.0005) {
            el.style.transform = "none";
            return;
          }
          const bob = Math.sin(t * 0.8 + i * 1.7) * 6 * inv;
          el.style.transform = `translate3d(${(p.dx / 100) * W * inv}px, ${(p.dy / 100) * H * inv + bob}px, 0)`;
        });
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  useEffect(() => {
    const reduced = prefersReduced();
    if (reduced) assembly.current = 1;
    const ctx = gsap.context(() => {
      const chapters = gsap.utils.toArray<HTMLElement>(".chapter");
      gsap.set(chapters.slice(1), { autoAlpha: 0 });
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: section.current,
          start: "top top",
          end: "bottom bottom",
          scrub: reduced ? true : 1,
          onUpdate: (s) => {
            const a = clamp01((s.progress - 0.2) / 0.62);
            assembly.current = reduced ? 1 : a;
            setChapter(s.progress < 0.12 ? 0 : s.progress < 0.4 ? 1 : s.progress < 0.83 ? 2 : 3);
            if (pct.current) pct.current.textContent = String(Math.round(a * 100)).padStart(3, "0");
            if (pct2.current) pct2.current.textContent = String(Math.round(s.progress * 100)).padStart(2, "0");
            sticky.current?.style.setProperty("--labels", String(clamp01((s.progress - 0.08) / 0.07) * Math.max(0, 1 - a / 0.3)));
          },
        },
      });
      const out = (el: HTMLElement, at: number) => tl.to(el, { autoAlpha: 0, y: -80, filter: "blur(8px)", duration: 0.06 }, at);
      const into = (el: HTMLElement, at: number) => tl.fromTo(el, { autoAlpha: 0, y: 80, filter: "blur(8px)" }, { autoAlpha: 1, y: 0, filter: "blur(0px)", duration: 0.06 }, at);
      out(chapters[0], 0.08);
      into(chapters[1], 0.13);
      out(chapters[1], 0.37);
      into(chapters[2], 0.42);
      out(chapters[2], 0.79);
      into(chapters[3], 0.85);
      tl.to({}, { duration: 0.08 }, 0.92);
      tl.fromTo(".story-word", { xPercent: -42 }, { xPercent: -58, duration: 1 }, 0);
      tl.to(".story-bg", { opacity: 0.6, duration: 0.4 }, 0.3);
      tl.fromTo(".hero-glow", { opacity: 0.35, scale: 0.8 }, { opacity: 1, scale: 1, duration: 0.62 }, 0.2);
    }, section);

    const intro = () => {
      gsap.from(".chapter-0 .split-line > span, .chapter-0 [data-intro]", { yPercent: 110, opacity: 0, duration: 1.4, ease: "expo.out", stagger: 0.08 });
      gsap.from(".story-word", { opacity: 0, y: 120, duration: 2, ease: "expo.out" });
      gsap.fromTo(".hero-stage", { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 1.8, ease: "power2.out" });
    };
    window.addEventListener("carforge:intro", intro, { once: true });
    return () => {
      ctx.revert();
      window.removeEventListener("carforge:intro", intro);
    };
  }, []);

  const jump = (i: number) => {
    const el = section.current;
    if (!el) return;
    const y = el.offsetTop + (el.offsetHeight - window.innerHeight) * CH_POS[i];
    const l = (window as unknown as { __lenis?: { scrollTo: (y: number, o: object) => void } }).__lenis;
    if (l) l.scrollTo(y, { duration: 2 });
    else window.scrollTo({ top: y, behavior: "smooth" });
  };

  return (
    <section id="top" ref={section} className="story" data-nav="dark">
      <div className="story-sticky" ref={sticky}>
        <div className="story-bg" />
        <div className="story-grid" />
        <div className="story-word" aria-hidden>{HERO.wordmark}</div>
        <div className="hero-glow" aria-hidden />
        <div className="hero-stage">
          <div className="hero-car" ref={car} role="img" aria-label={HERO.name}>
            {PARTS.map((p, i) => (
              <div
                key={p.name}
                ref={(el) => { pieces.current[i] = el; }}
                className="hero-part"
                style={{ left: `${p.l}%`, top: `${p.t}%`, width: `${p.w}%`, height: `${p.h}%` }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/cars/volta-parts/${p.name}.webp`} alt="" draggable={false} />
                <span className="part-label"><i /><span>{p.label}</span></span>
              </div>
            ))}
          </div>
        </div>

        <div className="chapter chapter-0">
          <div className="inner">
            <div className="eyebrow" data-intro style={{ color: "rgba(255,255,255,.65)" }}>CarForge 3D · Car configurator</div>
            <h1 className="display h1" style={{ margin: "22px 0 26px" }}>
              <span className="split-line"><span>Build your</span></span>
              <span className="split-line"><span>own <span className="serif" style={{ color: "var(--signal)" }}>legend.</span></span></span>
            </h1>
            <p className="lede" data-intro>
              Explore every part of the {HERO.name}, build your own specification and book a private drive at our showroom.
            </p>
            <div className="hero-actions" data-intro>
              <Magnetic>
                <button className="btn signal" onClick={() => scrollToId("configure")}>
                  Start configuring <span className="arrow"><Arrow size={15} /></span>
                </button>
              </Magnetic>
              <span className="scroll-hint"><span className="mouse" /> Scroll to assemble</span>
            </div>
          </div>
        </div>

        <div className="chapter">
          <div className="inner">
            <div className="eyebrow" style={{ color: "var(--signal)" }}>01 — Every part</div>
            <h2 className="display h2" style={{ margin: "20px 0 22px" }}>
              Every part,<br /><span className="serif">engineered.</span>
            </h2>
            <p className="lede">Bonnet, doors, glass, haunches and wheels, each one shaped and finished before it meets the rest.</p>
            <div className="stat-row">
              <div><div className="n tnum">{PARTS.length}</div><div className="l">Parts</div></div>
              <div><div className="n tnum">10</div><div className="l">Paints</div></div>
              <div><div className="n tnum">4</div><div className="l">Finishes</div></div>
            </div>
          </div>
        </div>

        <div className="chapter">
          <div className="inner">
            <div className="eyebrow" style={{ color: "var(--signal)" }}>02 — Assembly</div>
            <h2 className="display h2" style={{ margin: "20px 0 22px" }}>
              Coming<br /><span className="serif">together.</span>
            </h2>
            <p className="lede">Keep scrolling. Each part glides out of the dark and locks into place.</p>
            <div className="stat-row">
              <div><div className="n tnum"><span ref={pct}>000</span><span style={{ fontSize: "0.45em", color: "var(--signal)" }}>%</span></div><div className="l">Assembled</div></div>
            </div>
          </div>
        </div>

        <div className="chapter">
          <div className="inner">
            <div className="eyebrow" style={{ color: "var(--signal)" }}>03 — Yours</div>
            <h2 className="display h2" style={{ margin: "20px 0 26px" }}>
              Now, make<br />it <span className="serif" style={{ color: "var(--signal)" }}>yours.</span>
            </h2>
            <div className="hero-actions" style={{ marginTop: 0 }}>
              <Magnetic>
                <button className="btn signal" onClick={() => scrollToId("configure")}>
                  Open the configurator <span className="arrow"><Arrow size={15} /></span>
                </button>
              </Magnetic>
              <button className="btn ghost" style={{ color: "#fff" }} onClick={() => scrollToId("cars")}>Meet the line-up</button>
            </div>
          </div>
        </div>

        <div className="story-progress" aria-label="Story chapters">
          {CHAPTERS.map((c, i) => (
            <button key={c} className={chapter === i ? "on" : ""} onClick={() => jump(i)}>
              {String(i + 1).padStart(2, "0")} {c} <i />
            </button>
          ))}
        </div>
        <div className="story-foot">
          <span>{HERO.name} · {HERO.tagline}</span>
          <span><span ref={pct2}>00</span>%</span>
        </div>
      </div>
    </section>
  );
}
