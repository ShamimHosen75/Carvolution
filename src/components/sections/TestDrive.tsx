"use client";
import { useEffect, useRef, useState } from "react";
import { CARS, getCar, SHOWROOMS } from "@/lib/cars";
import { useStore } from "@/lib/store";
import { gsap } from "@/lib/motion";
import { Arrow, Check, Info } from "@/components/ui/Icons";

const SLOTS = ["09:00 – 12:00", "12:00 – 15:00", "15:00 – 18:00"];
type Errors = Partial<Record<"name" | "email" | "phone" | "date", string>>;

export default function TestDrive() {
  const carId = useStore((s) => s.testDriveCar);
  const setCar = useStore((s) => s.setTestDriveCar);
  const [form, setForm] = useState({ name: "", email: "", phone: "", date: "", slot: SLOTS[0], showroom: SHOWROOMS[0].id, notes: "" });
  const [errors, setErrors] = useState<Errors>({});
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const car = getCar(carId);
  const today = new Date().toISOString().slice(0, 10);
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setForm({ ...form, [k]: e.target.value });

  const validate = () => {
    const e: Errors = {};
    if (form.name.trim().length < 2) e.name = "Please enter your full name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = "Please enter a valid email.";
    if (form.phone.replace(/\D/g, "").length < 7) e.phone = "Please enter a phone number.";
    if (!form.date) e.date = "Choose a date.";
    else if (form.date < today) e.date = "Pick a date from today on.";
    else if (new Date(form.date + "T12:00").getDay() === 0) e.date = "We are closed on Sundays.";
    return e;
  };
  const submit = (ev: React.FormEvent) => {
    ev.preventDefault();
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) {
      gsap.fromTo(box.current, { x: -8 }, { x: 0, duration: 0.6, ease: "elastic.out(1,0.3)" });
      return;
    }
    setBusy(true);
    setTimeout(() => {
      setBusy(false);
      setSent(true);
    }, 900);
  };
  useEffect(() => {
    if (sent) gsap.from(".success > *", { y: 30, opacity: 0, stagger: 0.08, duration: 0.9, ease: "expo.out" });
  }, [sent]);

  const room = SHOWROOMS.find((s) => s.id === form.showroom)!;

  return (
    <section id="test-drive" className="sec" data-nav="light">
      <div className="wrap fin-grid">
        <div>
          <div className="eyebrow" style={{ color: "var(--muted)" }}>Test drive</div>
          <h2 className="display h2" style={{ margin: "18px 0 22px" }} data-split>Feel it<br />for yourself.</h2>
          <p className="lede" data-reveal>Choose a date and time and we will prepare the {car.name} for you. The configuration you built above comes with the request, so we can walk through your specification on the day.</p>
          <div className="note" data-reveal><Info size={18} style={{ flex: "none", marginTop: 1 }} /><span>Please bring a valid driving licence. Drives last about 45 minutes.</span></div>
        </div>
        <div className="panel" ref={box} data-reveal>
          {sent ? (
            <div className="success">
              <div className="ok"><Check size={30} /></div>
              <h3 className="display h3" style={{ margin: 0 }}>You are booked in.</h3>
              <p className="lede" style={{ margin: "12px auto 0" }}>This is a demo, so nothing was sent. A real booking would be confirmed by email.</p>
              <div className="ticket">
                <div className="mono" style={{ fontSize: 10, letterSpacing: ".16em", color: "var(--signal)", marginBottom: 10 }}>CARFORGE 3D · DRIVE PASS</div>
                <div className="r"><span>Car</span><span>{car.name}</span></div>
                <div className="r"><span>Driver</span><span>{form.name}</span></div>
                <div className="r"><span>When</span><span>{new Date(form.date + "T12:00").toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })} · {form.slot}</span></div>
                <div className="r"><span>Where</span><span>{room.city} · {room.name}</span></div>
              </div>
              <button className="btn ghost sm" style={{ marginTop: 22 }} onClick={() => { setSent(false); setForm({ ...form, date: "", notes: "" }); }}>Book another</button>
            </div>
          ) : (
            <form className="form" onSubmit={submit} noValidate>
              <div className="fld full">
                <label htmlFor="td-car">Car</label>
                <select id="td-car" value={carId} onChange={(e) => setCar(e.target.value)}>
                  {CARS.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <Field id="name" label="Full name" err={errors.name} full><input id="td-name" autoComplete="name" value={form.name} onChange={set("name")} /></Field>
              <Field id="email" label="Email" err={errors.email}><input id="td-email" type="email" autoComplete="email" value={form.email} onChange={set("email")} /></Field>
              <Field id="phone" label="Phone" err={errors.phone}><input id="td-phone" type="tel" autoComplete="tel" value={form.phone} onChange={set("phone")} /></Field>
              <Field id="date" label="Preferred date" err={errors.date} full><input id="td-date" type="date" min={today} value={form.date} onChange={set("date")} /></Field>
              <div className="fld full">
                <label>Preferred time</label>
                <div className="slots">
                  {SLOTS.map((s) => <button type="button" key={s} className={form.slot === s ? "on" : ""} onClick={() => setForm({ ...form, slot: s })}>{s}</button>)}
                </div>
              </div>
              <div className="fld full">
                <label htmlFor="td-room">Showroom</label>
                <select id="td-room" value={form.showroom} onChange={set("showroom")}>
                  {SHOWROOMS.map((s) => <option key={s.id} value={s.id}>{s.city} — {s.name}</option>)}
                </select>
              </div>
              <div className="fld full">
                <label htmlFor="td-notes">Notes <span style={{ textTransform: "none", letterSpacing: 0 }}>{form.notes.length}/500 · optional</span></label>
                <textarea id="td-notes" maxLength={500} value={form.notes} onChange={set("notes")} />
              </div>
              <div className="full" style={{ display: "flex", justifyContent: "flex-end" }}>
                <button className="btn" type="submit" disabled={busy}>{busy ? "Sending…" : "Request test drive"} <span className="arrow"><Arrow size={15} /></span></button>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}

function Field({ id, label, err, full, children }: { id: string; label: string; err?: string; full?: boolean; children: React.ReactNode }) {
  return (
    <div className={`fld ${full ? "full" : ""} ${err ? "err" : ""}`}>
      <label htmlFor={`td-${id}`}>{label}</label>
      {children}
      {err && <span className="msg" role="alert">{err}</span>}
    </div>
  );
}
