"use client";
import { useState } from "react";
import { getCar } from "@/lib/cars";
import { finance, fmt, usePrice, useStore } from "@/lib/store";
import { scrollToId } from "@/lib/motion";
import AnimatedNumber from "@/components/ui/AnimatedNumber";
import { Arrow, Info } from "@/components/ui/Icons";

const TERMS = [24, 36, 48, 60];

export default function Finance() {
  const price = usePrice();
  const carId = useStore((s) => s.carId);
  const car = getCar(carId);
  const [dep, setDep] = useState(20);
  const [term, setTerm] = useState(48);
  const [apr, setApr] = useState(6.9);
  const f = finance(price.total, dep, term, isNaN(apr) ? 0 : apr);
  return (
    <section id="finance" className="sec" data-nav="light" style={{ background: "var(--paper-2)" }}>
      <div className="wrap fin-grid">
        <div>
          <div className="eyebrow" style={{ color: "var(--muted)" }}>Finance</div>
          <h2 className="display h2" style={{ margin: "18px 0 22px" }} data-split>Plan your<br />payments.</h2>
          <p className="lede" data-reveal>Start from the specification you built above, then adjust the deposit and term to see an illustrative monthly payment. Our team can arrange a tailored plan with finance partners.</p>
          <div className="note" data-reveal>
            <Info size={18} style={{ flex: "none", marginTop: 1 }} />
            <span><b style={{ color: "var(--ink)" }}>Illustration only.</b> This is not a finance offer. The vehicle price is a demo estimate and the rate is an example. Actual terms depend on status and lender approval.</span>
          </div>
        </div>
        <div className="calc" data-reveal>
          <div className="panel">
            <div className="field-label">Vehicle price</div>
            <div style={{ fontSize: 30, fontWeight: 800, letterSpacing: "-0.03em" }}><AnimatedNumber value={price.total} format={fmt} /></div>
            <div className="fine" style={{ marginBottom: 26 }}>{car.name}, as configured (demo estimate)</div>
            <div className="field-label"><span>Deposit</span><b>{dep}% · {fmt(f.deposit)}</b></div>
            <input type="range" min={10} max={50} step={1} value={dep} onChange={(e) => setDep(+e.target.value)} style={{ ["--fill" as string]: `${((dep - 10) / 40) * 100}%` }} aria-label="Deposit percentage" />
            <div className="field-label" style={{ marginTop: 26 }}>Term</div>
            <div className="terms">
              {TERMS.map((t) => (
                <button key={t} className={term === t ? "on" : ""} onClick={() => setTerm(t)}>{t} mo</button>
              ))}
            </div>
            <div className="field-label" style={{ marginTop: 26 }}>Example APR (%)</div>
            <div className="fld"><input type="number" step={0.1} min={0} max={30} value={isNaN(apr) ? "" : apr} onChange={(e) => setApr(parseFloat(e.target.value))} aria-label="Example APR" /></div>
          </div>
          <div className="pay-card">
            <span className="field-label" style={{ color: "var(--muted-d)" }}>Illustrative monthly payment</span>
            <div className="big"><AnimatedNumber value={f.monthly} format={fmt} /></div>
            <div style={{ color: "var(--muted-d)", fontSize: 14, marginBottom: 18 }}>for {term} months</div>
            <div className="pay-row"><span>Deposit</span><span className="tnum">{fmt(f.deposit)}</span></div>
            <div className="pay-row"><span>Amount financed</span><span className="tnum">{fmt(f.financed)}</span></div>
            <div className="pay-row"><span>Total interest</span><span className="tnum">{fmt(f.interest)}</span></div>
            <div className="pay-row" style={{ borderBottom: 0 }}><span>Total payable</span><span className="tnum" style={{ fontWeight: 700 }}>{fmt(f.total)}</span></div>
            <button className="btn light block" style={{ marginTop: "auto" }} onClick={() => scrollToId("test-drive")}>Discuss at a test drive <span className="arrow"><Arrow size={15} /></span></button>
          </div>
        </div>
      </div>
    </section>
  );
}
