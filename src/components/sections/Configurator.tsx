"use client";
import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import { CARS, getCar, getZone, ZONES, type ZoneId } from "@/lib/cars";
import { encodeShare, fmt, useConfig, usePrice, useStore, type Config, type ViewPreset } from "@/lib/store";
import { gsap } from "@/lib/motion";
import { PRESETS, viewerApi } from "@/components/three/ConfigViewer";
import AnimatedNumber from "@/components/ui/AnimatedNumber";
import { Arrow, Camera, Check, Expand, Pause, Play, Reset, RotL, RotR, Share, ZoneIcon, ZoomIn, ZoomOut } from "@/components/ui/Icons";

const ConfigViewer = dynamic(() => import("@/components/three/ConfigViewer"), {
  ssr: false,
  loading: () => (
    <div style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center" }}>
      <span className="eyebrow" style={{ color: "var(--muted)" }}>Preparing 3D viewer</span>
    </div>
  ),
});

const FINISH_KEY: Partial<Record<ZoneId, keyof Config>> = { paint: "paintFinish", rims: "rimFinish", carbon: "carbonFinish" };

function Viewer() {
  const env = useStore((s) => s.env);
  const setEnv = useStore((s) => s.setEnv);
  const view = useStore((s) => s.view);
  const setView = useStore((s) => s.setView);
  const autoRotate = useStore((s) => s.autoRotate);
  const setAutoRotate = useStore((s) => s.setAutoRotate);
  const cfg = useConfig();
  const price = usePrice();
  const box = useRef<HTMLDivElement>(null);
  const flash = useRef<HTMLDivElement>(null);
  const first = useRef(true);

  // light sweep across the viewer whenever the spec changes
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    gsap.fromTo(flash.current, { xPercent: -120, opacity: 1 }, { xPercent: 120, opacity: 1, duration: 1.1, ease: "power3.inOut", onComplete: () => { gsap.set(flash.current, { opacity: 0 }); } });
  }, [cfg]);

  const fullscreen = () => {
    const el = box.current;
    if (!el) return;
    if (document.fullscreenElement) document.exitFullscreen();
    else el.requestFullscreen?.();
  };
  const snap = () => {
    const url = viewerApi.snapshot?.();
    if (!url) return;
    const a = document.createElement("a");
    a.href = url;
    a.download = "carforge-3d-configuration.png";
    a.click();
  };

  return (
    <div ref={box} className={`viewer ${env === "brutalist" ? "brutal" : ""}`}>
      <ConfigViewer />
      <div className="flash" ref={flash} />
      <div className="viewer-ui">
        <div className="viewer-bar">
          <div className="seg" role="group" aria-label="Environment">
            <button className={env === "studio" ? "on" : ""} onClick={() => setEnv("studio")}>Studio</button>
            <button className={env === "brutalist" ? "on" : ""} onClick={() => setEnv("brutalist")}>Brutalist</button>
          </div>
          <div style={{ display: "flex", gap: 6 }}>
            <button className="icon-btn" aria-label="Save a snapshot" title="Save a snapshot" onClick={snap}><Camera size={17} /></button>
            <button className="icon-btn" aria-label="Reset camera" title="Reset camera" onClick={() => setView("front34")}><Reset size={17} /></button>
            <button className="icon-btn" aria-label="Full screen" title="Full screen" onClick={fullscreen}><Expand size={17} /></button>
          </div>
        </div>
        <div className="viewer-bottom">
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <div className="views">
              <button aria-label="Rotate left" onClick={() => viewerApi.rotate?.(-45)}><RotL size={14} /></button>
              <button aria-label="Rotate right" onClick={() => viewerApi.rotate?.(45)}><RotR size={14} /></button>
              <button aria-label="Zoom in" onClick={() => viewerApi.zoom?.(1.2)}><ZoomIn size={14} /></button>
              <button aria-label="Zoom out" onClick={() => viewerApi.zoom?.(-1.2)}><ZoomOut size={14} /></button>
              <button className={autoRotate ? "on" : ""} onClick={() => setAutoRotate(!autoRotate)} style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                {autoRotate ? <Pause size={13} /> : <Play size={13} />} Auto-rotate
              </button>
            </div>
            <div className="views">
              {(Object.keys(PRESETS) as ViewPreset[]).map((v) => (
                <button key={v} className={view === v && !autoRotate ? "on" : ""} onClick={() => setView(v)}>{PRESETS[v].label}</button>
              ))}
            </div>
          </div>
          <div className="viewer-price">
            <div className="l">Indicative total</div>
            <div className="v"><AnimatedNumber value={price.total} format={fmt} /></div>
          </div>
        </div>
      </div>
      <div className="viewer-hint">Drag to rotate · scroll to zoom</div>
    </div>
  );
}

function Customise() {
  const zone = useStore((s) => s.zone);
  const setZone = useStore((s) => s.setZone);
  const setOption = useStore((s) => s.setOption);
  const reset = useStore((s) => s.reset);
  const carId = useStore((s) => s.carId);
  const cfg = useConfig();
  const z = getZone(zone);
  const car = getCar(carId);
  const current = z.swatches.find((s) => s.id === cfg[zone]) ?? z.swatches[0];
  const fKey = FINISH_KEY[zone];
  const isDefault = JSON.stringify(cfg) === JSON.stringify(car.defaults);
  const body = useRef<HTMLDivElement>(null);
  useEffect(() => {
    gsap.fromTo(body.current, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.6, ease: "expo.out" });
  }, [zone]);

  return (
    <div className="panel">
      <div className="panel-head">
        <h4>Customise</h4>
        <button className="link-btn" onClick={reset} disabled={isDefault} style={{ opacity: isDefault ? 0.4 : 1 }}><Reset size={13} /> Reset</button>
      </div>
      <div className="zones" role="tablist" aria-label="Zones">
        {ZONES.map((zz) => {
          const sw = zz.swatches.find((s) => s.id === cfg[zz.id]) ?? zz.swatches[0];
          return (
            <button key={zz.id} role="tab" aria-selected={zone === zz.id} className={`zone ${zone === zz.id ? "on" : ""}`} onClick={() => setZone(zz.id)}>
              <ZoneIcon zone={zz.id} />
              <span className="zl">{zz.label}</span>
              <span className="dot" style={{ background: sw.hex }} />
            </button>
          );
        })}
      </div>
      <div ref={body}>
        <p className="zone-hint">{z.hint}</p>
        <div className="row-label">
          <span className="k">Colour</span>
          <span className="v">{current.label} {current.id === car.defaults[zone] ? <em>· factory</em> : current.price ? <em>· +{fmt(current.price)}</em> : null}</span>
        </div>
        <div className="swatches" role="radiogroup" aria-label={`${z.label} colour`}>
          {z.swatches.map((s) => (
            <button key={s.id} role="radio" aria-checked={cfg[zone] === s.id} aria-label={s.label} title={s.label} className={`sw ${cfg[zone] === s.id ? "on" : ""}`} style={{ background: s.hex }} onClick={() => setOption(zone, s.id)}>
              <span className="tick" style={{ color: isLight(s.hex) ? "#000" : "#fff" }}><Check size={15} /></span>
              {s.price ? <span className="plus">+</span> : null}
            </button>
          ))}
        </div>
        {z.finishes && fKey && (
          <>
            <div className="row-label"><span className="k">Finish</span></div>
            <div className="finishes" role="radiogroup" aria-label={`${z.label} finish`}>
              {z.finishes.map((f) => (
                <button key={f.id} role="radio" aria-checked={cfg[fKey] === f.id} className={`finish ${cfg[fKey] === f.id ? "on" : ""}`} onClick={() => setOption(fKey, f.id)}>
                  <div className="t">{f.label}<span>{f.price ? `+${fmt(f.price)}` : "Incl."}</span></div>
                  <div className="d">{f.note}</div>
                </button>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function Summary() {
  const price = usePrice();
  const carId = useStore((s) => s.carId);
  const cfg = useConfig();
  const setQuote = useStore((s) => s.setQuoteOpen);
  const [copied, setCopied] = useState(false);
  const share = async () => {
    const url = window.location.origin + window.location.pathname + encodeShare(carId, cfg);
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      window.history.replaceState(null, "", encodeShare(carId, cfg));
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2200);
  };
  return (
    <div className="panel">
      <div className="panel-head">
        <h4>Your configuration</h4>
        <button className="link-btn" onClick={share}>{copied ? <><Check size={13} /> Link copied</> : <><Share size={13} /> Share</>}</button>
      </div>
      {price.lines.map((l) => (
        <div className="summary-row" key={l.label}>
          <span className="k">{l.label}</span>
          <span className="v"><i style={{ background: l.hex }} />{l.detail}{l.price ? <small>+{fmt(l.price)}</small> : null}</span>
        </div>
      ))}
      <div className="summary-row"><span className="k">Base price</span><span className="v tnum">{fmt(price.base)}</span></div>
      <div className="summary-row"><span className="k">Options</span><span className="v tnum">+<AnimatedNumber value={price.options} format={fmt} /></span></div>
      <div className="total">
        <span className="l">Indicative total</span>
        <span className="v"><AnimatedNumber value={price.total} format={fmt} /></span>
      </div>
      <button className="btn block" onClick={() => setQuote(true)}>Request a quote <span className="arrow"><Arrow size={15} /></span></button>
      <p className="fine" style={{ marginTop: 14 }}>Demo estimate. Placeholder figures for demonstration only, not real prices.</p>
    </div>
  );
}

const isLight = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114 > 160;
};

export default function Configurator() {
  const carId = useStore((s) => s.carId);
  const setCar = useStore((s) => s.setCar);
  const loadConfig = useStore((s) => s.loadConfig);
  const car = getCar(carId);
  const title = useRef<HTMLSpanElement>(null);

  // Restore a shared configuration from the URL
  const restore = useCallback(() => {
    const h = window.location.hash;
    if (!h.startsWith("#configure?")) return;
    const p = new URLSearchParams(h.split("?")[1]);
    const id = p.get("car");
    if (!id || !CARS.some((c) => c.id === id)) return;
    const cfg: Partial<Config> = {};
    p.forEach((v, k) => {
      if (k !== "car") (cfg as Record<string, string>)[k] = v;
    });
    loadConfig(id, cfg);
  }, [loadConfig]);
  useEffect(() => {
    restore();
  }, [restore]);

  useEffect(() => {
    if (!title.current) return;
    gsap.fromTo(title.current, { yPercent: 100, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.9, ease: "expo.out" });
  }, [carId]);

  return (
    <section id="configure" className="sec cfg" data-nav="light">
      <div className="wrap">
        <div className="sec-head">
          <div>
            <div className="eyebrow" style={{ color: "var(--muted)" }}>Configurator</div>
            <h2 className="display h2" style={{ margin: "18px 0 0" }}>
              Design your<br />
              <span style={{ display: "inline-block", overflow: "hidden", verticalAlign: "bottom" }}>
                <span ref={title} className="serif" style={{ display: "inline-block" }}>{car.name}</span>
              </span>
            </h2>
          </div>
          <p className="lede" data-reveal>Drag to rotate, scroll or pinch to zoom. Every change is applied to the live 3D model and the price updates as you go.</p>
        </div>
        <div className="cfg-top">
          <div className="car-tabs" role="tablist" aria-label="Choose a car">
            {CARS.map((c) => (
              <button key={c.id} role="tab" aria-selected={carId === c.id} className={`chip ${carId === c.id ? "on" : ""}`} onClick={() => setCar(c.id)}>{c.name}</button>
            ))}
          </div>
          <span className="mono" style={{ fontSize: 11, letterSpacing: ".14em", color: "var(--muted)", textTransform: "uppercase" }}>{car.family} · from {fmt(car.basePrice)}</span>
        </div>
        <div className="cfg-grid">
          <Viewer />
          <div>
            <Customise />
            <Summary />
          </div>
        </div>
      </div>
    </section>
  );
}
