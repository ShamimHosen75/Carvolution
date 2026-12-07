"use client";
import { useEffect, useRef, useState } from "react";
import { CARS, getCar, type CarDef } from "@/lib/cars";
import { gsap, prefersReduced, scrollToId } from "@/lib/motion";
import { Arrow } from "@/components/ui/Icons";
import Magnetic from "@/components/ui/Magnetic";

const HERO = getCar("volta");
const GT = getCar("raijin");
const SPORT = getCar("strada");

const CHAPTERS = ["Intro", GT.name, SPORT.name, "Yours"];
const CH_POS = [0, 0.33, 0.62, 0.96];

function Specs({ car }: { car: CarDef }) {
  return (
    <div className="stat-row">
      {car.specs.slice(0, 3).map((s) => (
        <div key={s.label}>
          <div className="n tnum">{s.value}<span style={{ fontSize: "0.4em", color: "var(--signal)", marginLeft: 4 }}>{s.unit}</span></div>
          <div className="l">{s.label}</div>
        </div>
      ))}
    </div>
  );
}

export default function HeroStory() {
  const section = useRef<HTMLElement>(null);
  const [chapter, setChapter] = useState(0);
  const pct = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const reduced = prefersReduced();
    const ctx = gsap.context(() => {
      const chapters = gsap.utils.toArray<HTMLElement>(".chapter");
      gsap.set(chapters.slice(1), { autoAlpha: 0 });
      gsap.set(".hcar-raijin, .hcar-strada", { autoAlpha: 0 });

      const tl = gsap.timeline({
        defaults: { ease: "power2.inOut" },
        scrollTrigger: {
          trigger: section.current,
          start: "top top",
          end: "bottom bottom",
          scrub: reduced ? true : 1,
          onUpdate: (s) => {
            const p = s.progress;
            setChapter(p < 0.2 ? 0 : p < 0.47 ? 1 : p < 0.76 ? 2 : 3);
            if (pct.current) pct.current.textContent = String(Math.round(p * 100)).padStart(2, "0");
          },
        },
      });

      const out = (el: HTMLElement, at: number) => tl.to(el, { autoAlpha: 0, y: -70, filter: "blur(8px)", duration: 0.06, ease: "power1.in" }, at);
      const into = (el: HTMLElement, at: number) => tl.fromTo(el, { autoAlpha: 0, y: 70, filter: "blur(8px)" }, { autoAlpha: 1, y: 0, filter: "blur(0px)", duration: 0.07, ease: "power2.out" }, at);
      out(chapters[0], 0.13);
      into(chapters[1], 0.21);
      out(chapters[1], 0.42);
      into(chapters[2], 0.5);
      out(chapters[2], 0.71);
      into(chapters[3], 0.84);

      // Cars: each one drives off to the left as the next arrives from the right.
      const leave = (sel: string, at: number) => tl.to(sel, { xPercent: -75, autoAlpha: 0, filter: "blur(10px)", scale: 0.92, duration: 0.12, ease: "power2.in" }, at);
      const arrive = (sel: string, at: number) => tl.fromTo(sel, { xPercent: 75, autoAlpha: 0, filter: "blur(10px)", scale: 0.92 }, { xPercent: 0, autoAlpha: 1, filter: "blur(0px)", scale: 1, duration: 0.14, ease: "power3.out" }, at);
      tl.fromTo(".hcar-volta", { scale: 1 }, { scale: 1.06, duration: 0.12, ease: "none" }, 0);
      leave(".hcar-volta", 0.12);
      arrive(".hcar-raijin", 0.2);
      tl.to(".hcar-raijin", { scale: 1.05, duration: 0.12, ease: "none" }, 0.32);
      leave(".hcar-raijin", 0.42);
      arrive(".hcar-strada", 0.49);
      tl.to(".hcar-strada", { scale: 1.05, duration: 0.12, ease: "none" }, 0.62);

      // Finale: the three cars line up together.
      tl.to(".hcar-strada", { xPercent: -36, yPercent: -20, scale: 0.56, duration: 0.14 }, 0.72);
      tl.fromTo(".hcar-raijin", { xPercent: 24, yPercent: -20, scale: 0.56, autoAlpha: 0, filter: "blur(0px)", immediateRender: false }, { autoAlpha: 1, duration: 0.12, immediateRender: false }, 0.76);
      tl.fromTo(".hcar-volta", { xPercent: 70, yPercent: 10, scale: 0.9, autoAlpha: 0, filter: "blur(10px)" }, { xPercent: -2, yPercent: 10, scale: 0.96, autoAlpha: 1, filter: "blur(0px)", duration: 0.14, ease: "power3.out", immediateRender: false }, 0.8);
      tl.to({}, { duration: 0.06 }, 0.94);

      tl.fromTo(".hero-glow", { xPercent: 0 }, { xPercent: -8, duration: 1, ease: "none" }, 0);
      tl.fromTo(".story-word", { xPercent: -42 }, { xPercent: -58, duration: 1, ease: "none" }, 0);
      tl.fromTo(".hero-streaks", { xPercent: 0 }, { xPercent: -40, duration: 1, ease: "none" }, 0);
    }, section);

    const intro = () => {
      gsap.from(".chapter-0 .split-line > span, .chapter-0 [data-intro]", { yPercent: 110, opacity: 0, duration: 1.4, ease: "expo.out", stagger: 0.08 });
      gsap.from(".story-word", { opacity: 0, y: 120, duration: 2, ease: "expo.out" });
      gsap.fromTo(".hero-cars", { xPercent: 30, opacity: 0, filter: "blur(12px)" }, { xPercent: 0, opacity: 1, filter: "blur(0px)", duration: 1.8, ease: "expo.out", delay: 0.15 });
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
      <div className="story-sticky">
        <div className="story-bg" />
        <div className="story-grid" />
        <div className="story-word" aria-hidden>CARFORGE</div>
        <div className="hero-streaks" aria-hidden />
        <div className="hero-glow" aria-hidden />
        <div className="hero-cars">
          {CARS.map((c) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={c.id} className={`hcar hcar-${c.id}`} src={`/cars/${c.id}.webp`} alt={c.name} />
          ))}
        </div>

        <div className="chapter chapter-0">
          <div className="inner">
            <div className="eyebrow" data-intro style={{ color: "rgba(255,255,255,.65)" }}>CarForge 3D · Car configurator</div>
            <h1 className="display h1" style={{ margin: "22px 0 26px" }}>
              <span className="split-line"><span>Build your</span></span>
              <span className="split-line"><span>own <span className="serif" style={{ color: "var(--signal)" }}>legend.</span></span></span>
            </h1>
            <p className="lede" data-intro>
              Pick a car, choose its paint and finish, build your specification and book a private drive at our showroom.
            </p>
            <div className="hero-actions" data-intro>
              <Magnetic>
                <button className="btn signal" onClick={() => scrollToId("configure")}>
                  Start configuring <span className="arrow"><Arrow size={15} /></span>
                </button>
              </Magnetic>
              <span className="scroll-hint"><span className="mouse" /> Scroll to explore</span>
            </div>
          </div>
        </div>

        <div className="chapter">
          <div className="inner">
            <div className="eyebrow" style={{ color: "var(--signal)" }}>02 — {GT.family}</div>
            <h2 className="display h2" style={{ margin: "20px 0 22px" }}>{GT.name.split(" ")[0]}<br /><span className="serif">{GT.name.split(" ").slice(1).join(" ")}.</span></h2>
            <p className="lede">{GT.tagline}. Built for long roads and fast ones.</p>
            <Specs car={GT} />
          </div>
        </div>

        <div className="chapter">
          <div className="inner">
            <div className="eyebrow" style={{ color: "var(--signal)" }}>03 — {SPORT.family}</div>
            <h2 className="display h2" style={{ margin: "20px 0 22px" }}>{SPORT.name.split(" ")[0]}<br /><span className="serif">{SPORT.name.split(" ").slice(1).join(" ")}.</span></h2>
            <p className="lede">{SPORT.tagline}. Light, precise and made for every day.</p>
            <Specs car={SPORT} />
          </div>
        </div>

        <div className="chapter chapter-final">
          <div className="inner">
            <div className="eyebrow" style={{ color: "var(--signal)" }}>04 — Yours</div>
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
          <span>{[HERO, GT, SPORT][Math.min(chapter, 2)].name} · {[HERO, GT, SPORT][Math.min(chapter, 2)].tagline}</span>
          <span><span ref={pct}>00</span>%</span>
        </div>
      </div>
    </section>
  );
}
