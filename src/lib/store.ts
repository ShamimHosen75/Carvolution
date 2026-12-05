"use client";
import { create } from "zustand";
import { CARS, findSwatch, getCar, PAINT_FINISHES, RIM_FINISHES, CARBON_FINISHES, type ZoneId } from "./cars";

export type Config = Record<ZoneId, string> & { paintFinish: string; rimFinish: string; carbonFinish: string };
export type ViewPreset = "front34" | "front" | "side" | "rear" | "top";
export type EnvMode = "studio" | "brutalist";

type State = {
  carId: string;
  configs: Record<string, Config>;
  zone: ZoneId;
  env: EnvMode;
  view: ViewPreset;
  viewNonce: number;
  autoRotate: boolean;
  quoteOpen: boolean;
  testDriveCar: string;
  setCar: (id: string) => void;
  setZone: (z: ZoneId) => void;
  setOption: (key: keyof Config, value: string) => void;
  reset: () => void;
  setEnv: (e: EnvMode) => void;
  setView: (v: ViewPreset) => void;
  setAutoRotate: (v: boolean) => void;
  setQuoteOpen: (v: boolean) => void;
  setTestDriveCar: (id: string) => void;
  loadConfig: (carId: string, cfg: Partial<Config>) => void;
};

const initialConfigs = Object.fromEntries(CARS.map((c) => [c.id, { ...c.defaults }])) as Record<string, Config>;

export const useStore = create<State>((set) => ({
  carId: CARS[0].id,
  configs: initialConfigs,
  zone: "paint",
  env: "studio",
  view: "front34",
  viewNonce: 0,
  autoRotate: false,
  quoteOpen: false,
  testDriveCar: CARS[0].id,
  setCar: (id) => set({ carId: id, testDriveCar: id }),
  setZone: (zone) => set({ zone }),
  setOption: (key, value) =>
    set((s) => ({ configs: { ...s.configs, [s.carId]: { ...s.configs[s.carId], [key]: value } } })),
  reset: () => set((s) => ({ configs: { ...s.configs, [s.carId]: { ...getCar(s.carId).defaults } } })),
  setEnv: (env) => set({ env }),
  setView: (view) => set((s) => ({ view, viewNonce: s.viewNonce + 1, autoRotate: false })),
  setAutoRotate: (autoRotate) => set({ autoRotate }),
  setQuoteOpen: (quoteOpen) => set({ quoteOpen }),
  setTestDriveCar: (testDriveCar) => set({ testDriveCar }),
  loadConfig: (carId, cfg) =>
    set((s) => ({ carId, testDriveCar: carId, configs: { ...s.configs, [carId]: { ...s.configs[carId], ...cfg } } })),
}));

export const useConfig = () => useStore((s) => s.configs[s.carId]);

export type PriceLine = { label: string; detail: string; hex?: string; price: number };

export function priceBreakdown(carId: string, cfg: Config) {
  const car = getCar(carId);
  const pf = PAINT_FINISHES.find((f) => f.id === cfg.paintFinish) ?? PAINT_FINISHES[0];
  const rf = RIM_FINISHES.find((f) => f.id === cfg.rimFinish) ?? RIM_FINISHES[0];
  const cf = CARBON_FINISHES.find((f) => f.id === cfg.carbonFinish) ?? CARBON_FINISHES[0];
  const paint = findSwatch("paint", cfg.paint);
  const rims = findSwatch("rims", cfg.rims);
  const cal = findSwatch("calipers", cfg.calipers);
  const int = findSwatch("interior", cfg.interior);
  const carb = findSwatch("carbon", cfg.carbon);
  const tint = findSwatch("tint", cfg.tint);
  const lines: PriceLine[] = [
    { label: "Exterior paint", detail: `${paint.label} · ${pf.label}`, hex: paint.hex, price: (paint.price ?? 0) + pf.price },
    { label: "Wheel rims", detail: `${rims.label} · ${rf.label}`, hex: rims.hex, price: (rims.price ?? 0) + rf.price },
    { label: "Brake calipers", detail: cal.label, hex: cal.hex, price: cal.price ?? 0 },
    { label: "Interior", detail: int.label, hex: int.hex, price: int.price ?? 0 },
    { label: "Carbon trim", detail: `${carb.label} · ${cf.label}`, hex: carb.hex, price: (carb.price ?? 0) + cf.price },
    { label: "Window tint", detail: tint.label, hex: tint.hex, price: tint.price ?? 0 },
  ];
  const options = lines.reduce((a, l) => a + l.price, 0);
  return { base: car.basePrice, options, total: car.basePrice + options, lines };
}

export const usePrice = () => {
  const carId = useStore((s) => s.carId);
  const cfg = useConfig();
  return priceBreakdown(carId, cfg);
};

export const fmt = (n: number) => "$" + Math.round(n).toLocaleString("en-US");

export function finance(price: number, depositPct: number, months: number, apr: number) {
  const deposit = (price * depositPct) / 100;
  const financed = price - deposit;
  const r = apr / 100 / 12;
  const monthly = r === 0 ? financed / months : (financed * r) / (1 - Math.pow(1 + r, -months));
  const interest = monthly * months - financed;
  return { deposit, financed, monthly, interest, total: monthly * months + deposit };
}

export function encodeShare(carId: string, cfg: Config) {
  const p = new URLSearchParams({ car: carId, ...cfg });
  return `#configure?${p.toString()}`;
}
