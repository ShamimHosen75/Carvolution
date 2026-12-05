"use client";
import { useEffect, useRef, useState } from "react";
import { getCar } from "@/lib/cars";
import { fmt, usePrice, useStore } from "@/lib/store";
import { gsap, getLenis } from "@/lib/motion";
import { Arrow, Check, Close } from "@/components/ui/Icons";

export default function QuoteModal() {
  const open = useStore((s) => s.quoteOpen);
  const setOpen = useStore((s) => s.setQuoteOpen);
  const carId = useStore((s) => s.carId);
  const price = usePrice();
  const car = getCar(carId);
  const [step, setStep] = useState(0);
  const [f, setF] = useState({ name: "", email: "", company: "", qty: 1, notes: "" });
  const [err, setErr] = useState<Record<string, string>>({});
  const bg = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    setStep(0);
    getLenis()?.stop();
    gsap.fromTo(bg.current, { opacity: 0 }, { opacity: 1, duration: 0.4 });
    gsap.fromTo(card.current, { y: 60, opacity: 0, scale: 0.96 }, { y: 0, opacity: 1, scale: 1, duration: 0.7, ease: "expo.out" });
    const esc = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", esc);
    return () => {
      window.removeEventListener("keydown", esc);
      getLenis()?.start();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const close = () => {
    gsap.to(card.current, { y: 40, opacity: 0, duration: 0.3, ease: "power2.in" });
    gsap.to(bg.current, { opacity: 0, duration: 0.35, onComplete: () => setOpen(false) });
  };
  const next = () => {
    const e: Record<string, string> = {};
    if (f.name.trim().length < 2) e.name = "Please enter your name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email)) e.email = "Please enter a valid email.";
    if (f.qty < 1 || f.qty > 20) e.qty = "Between 1 and 20.";
    setErr(e);
    if (!Object.keys(e).length) setStep(1);
  };

  if (!open) return null;
  return (
    <div className="modal-bg" ref={bg} onClick={(e) => e.target === bg.current && close()} data-lenis-prevent>
      <div className="modal" ref={card} role="dialog" aria-modal="true" aria-labelledby="quote-title">
        <button className="icon-btn close" aria-label="Close" onClick={close}><Close size={16} /></button>
        <div className="eyebrow" style={{ color: "var(--muted)" }}>Request a quote</div>
        <h3 id="quote-title" className="display h3" style={{ margin: "12px 0 6px" }}>{car.name}</h3>
        <div className="steps"><i className="on" /><i className={step >= 1 ? "on" : ""} /><i className={step >= 2 ? "on" : ""} /></div>
        {step === 0 && (
          <div className="form">
            <div className={`fld full ${err.name ? "err" : ""}`}><label>Name</label><input value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} autoFocus />{err.name && <span className="msg">{err.name}</span>}</div>
            <div className={`fld ${err.email ? "err" : ""}`}><label>Email</label><input type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} />{err.email && <span className="msg">{err.email}</span>}</div>
            <div className="fld"><label>Company <span style={{ textTransform: "none", letterSpacing: 0 }}>optional</span></label><input value={f.company} onChange={(e) => setF({ ...f, company: e.target.value })} /></div>
            <div className={`fld ${err.qty ? "err" : ""}`}><label>Quantity</label><input type="number" min={1} max={20} value={f.qty} onChange={(e) => setF({ ...f, qty: +e.target.value })} />{err.qty && <span className="msg">{err.qty}</span>}</div>
            <div className="fld full"><label>Notes <span style={{ textTransform: "none", letterSpacing: 0 }}>{f.notes.length}/1000</span></label><textarea maxLength={1000} value={f.notes} onChange={(e) => setF({ ...f, notes: e.target.value })} /></div>
            <div className="full" style={{ display: "flex", justifyContent: "flex-end" }}><button className="btn" onClick={next}>Review <span className="arrow"><Arrow size={15} /></span></button></div>
          </div>
        )}
        {step === 1 && (
          <div>
            <p className="fine" style={{ fontSize: 13, marginTop: 0 }}>Your configuration is attached to the request.</p>
            {price.lines.map((l) => (
              <div className="summary-row" key={l.label}><span className="k">{l.label}</span><span className="v"><i style={{ background: l.hex }} />{l.detail}</span></div>
            ))}
            <div className="summary-row"><span className="k">Contact</span><span className="v">{f.name} · {f.email}</span></div>
            <div className="summary-row"><span className="k">Quantity</span><span className="v">{f.qty}</span></div>
            <div className="total"><span className="l">Indicative total{f.qty > 1 ? ` × ${f.qty}` : ""}</span><span className="v tnum">{fmt(price.total * f.qty)}</span></div>
            <div style={{ display: "flex", justifyContent: "space-between", gap: 10 }}>
              <button className="btn ghost sm" onClick={() => setStep(0)}>Edit</button>
              <button className="btn" onClick={() => setStep(2)}>Send request <span className="arrow"><Arrow size={15} /></span></button>
            </div>
          </div>
        )}
        {step === 2 && (
          <div className="success">
            <div className="ok"><Check size={30} /></div>
            <h3 className="display h3" style={{ margin: 0 }}>Request ready.</h3>
            <p className="lede" style={{ margin: "12px auto 22px" }}>This demo does not send anything. A real site would email your quote within one working day.</p>
            <button className="btn" onClick={close}>Back to the car <span className="arrow"><Arrow size={15} /></span></button>
          </div>
        )}
      </div>
    </div>
  );
}
