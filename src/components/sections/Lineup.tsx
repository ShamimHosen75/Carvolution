"use client";
import { useRef } from "react";
import { CARS, type CarDef } from "@/lib/cars";
import { fmt, useStore } from "@/lib/store";
import { gsap, scrollToId } from "@/lib/motion";
import { Arrow } from "@/components/ui/Icons";

function Card({ car, i }: { car: CarDef; i: number }) {
  const ref = useRef<HTMLElement>(null);
  const selected = useStore((s) => s.carId === car.id);
  const setCar = useStore((s) => s.setCar);
  const setTD = useStore((s) => s.setTestDriveCar);
  const move = (e: React.PointerEvent) => {
    const el = ref.current;
    if (!el || e.pointerType !== "mouse") return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    gsap.to(el, { rotateY: x * 6, rotateX: -y * 6, transformPerspective: 1200, duration: 0.6, ease: "power3.out" });
  };
  const leave = () => gsap.to(ref.current, { rotateX: 0, rotateY: 0, duration: 0.8, ease: "elastic.out(1,0.5)" });
  return (
    <article ref={ref} className={`car-card ${selected ? "selected" : ""}`} onPointerMove={move} onPointerLeave={leave}>
      <div className="shot">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`/renders/${car.id}.webp`} alt={`${car.name} rendered in real-time 3D`} loading="lazy" />
        <span className="idx">{String(i + 1).padStart(2, "0")} / 03</span>
        <span className="chip fam" style={{ background: "rgba(255,255,255,.75)", height: 30, fontSize: 12 }}>{car.family}</span>
      </div>
      <div className="body">
        <div>
          <h3>{car.name}</h3>
          <div className="tag">{car.tagline}</div>
        </div>
        <div className="specs">
          {car.specs.slice(0, 3).map((s) => (
            <div key={s.label}>
              <div className="l">{s.label}</div>
              <div className="v tnum">{s.value}<small>{s.unit}</small></div>
            </div>
          ))}
        </div>
        <div className="price-row">
          <div>
            <div className="from">From</div>
            <div className="p tnum">{fmt(car.basePrice)}</div>
            <div className="demo">Demo estimate, not a real price</div>
          </div>
          <div className="card-actions">
            <button className="btn ghost sm" onClick={() => { setTD(car.id); scrollToId("test-drive"); }}>Test drive</button>
            <button className="btn sm" onClick={() => { setCar(car.id); scrollToId("configure"); }}>
              Configure <span className="arrow"><Arrow size={13} /></span>
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}

export default function Lineup() {
  return (
    <section id="cars" className="sec" data-nav="light">
      <div className="wrap">
        <div className="sec-head">
          <div>
            <div className="eyebrow" style={{ color: "var(--muted)" }}>The line-up</div>
            <h2 className="display h2" style={{ margin: "18px 0 0" }} data-split>Three ways<br />to arrive.</h2>
          </div>
          <p className="lede" data-reveal>Every car here is a full real-time 3D model. Pick one to configure it, plan the finance and book a drive.</p>
        </div>
        <div className="lineup" data-stagger>
          {CARS.map((c, i) => <Card key={c.id} car={c} i={i} />)}
        </div>
      </div>
    </section>
  );
}
