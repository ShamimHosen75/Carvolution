// All cars, options and prices are fictional. Prices are demo figures only.

export type ZoneId = "paint" | "rims" | "calipers" | "interior" | "carbon" | "tint";

export type Swatch = { id: string; label: string; hex: string; price?: number };
export type Finish = {
  id: string;
  label: string;
  note: string;
  price: number;
  roughness: number;
  metalness: number;
  clearcoat: number;
  clearcoatRoughness: number;
};

export type ZoneDef = {
  id: ZoneId;
  label: string;
  hint: string;
  swatches: Swatch[];
  finishes?: Finish[];
};

type Curve = [number, number][];

export type BodySpec = {
  length: number;
  top: Curve; // hull top line (x, y), front (+x) to rear (-x)
  halfWidth: Curve; // (x, half width)
  ride: number; // ground clearance
  tumble: number; // how much the upper hull narrows
  cabin: { from: number; to: number; top: Curve; widthScale: number; roofFrom: number; roofTo: number };
  wheel: { front: number; rear: number; radius: number; width: number; track: number };
  wing: "fixed" | "ducktail" | "blade";
  intake: boolean;
  engine: "v12" | "v6" | "flat6";
};

export type CarDef = {
  id: string;
  name: string;
  family: string;
  tagline: string;
  wordmark: string;
  basePrice: number;
  specs: { label: string; value: string; unit?: string }[];
  highlights: { title: string; body: string }[];
  defaults: Record<ZoneId, string> & { paintFinish: string; rimFinish: string; carbonFinish: string };
  body: BodySpec;
};

export const PAINT_FINISHES: Finish[] = [
  { id: "gloss", label: "Gloss", note: "Deep clear-coat shine", price: 0, roughness: 0.22, metalness: 0.05, clearcoat: 1, clearcoatRoughness: 0.03 },
  { id: "metallic", label: "Metallic", note: "Fine flake under lacquer", price: 3500, roughness: 0.32, metalness: 0.65, clearcoat: 1, clearcoatRoughness: 0.05 },
  { id: "satin", label: "Satin", note: "Soft, low-sheen lacquer", price: 6000, roughness: 0.5, metalness: 0.3, clearcoat: 0.35, clearcoatRoughness: 0.35 },
  { id: "matte", label: "Matte", note: "Flat, light-absorbing", price: 9500, roughness: 0.82, metalness: 0.12, clearcoat: 0, clearcoatRoughness: 1 },
];

export const RIM_FINISHES: Finish[] = [
  { id: "satin-metal", label: "Satin metal", note: "Factory standard", price: 0, roughness: 0.38, metalness: 0.9, clearcoat: 0.2, clearcoatRoughness: 0.3 },
  { id: "polished", label: "Polished", note: "Mirror machined", price: 2400, roughness: 0.1, metalness: 1, clearcoat: 0.6, clearcoatRoughness: 0.05 },
  { id: "forged-matte", label: "Forged matte", note: "Raw forged texture", price: 4200, roughness: 0.7, metalness: 0.75, clearcoat: 0, clearcoatRoughness: 1 },
];

export const CARBON_FINISHES: Finish[] = [
  { id: "gloss", label: "Gloss weave", note: "Lacquered twill", price: 0, roughness: 0.25, metalness: 0.2, clearcoat: 1, clearcoatRoughness: 0.04 },
  { id: "forged", label: "Forged matte", note: "Satin chopped fibre", price: 5200, roughness: 0.6, metalness: 0.15, clearcoat: 0.2, clearcoatRoughness: 0.5 },
];

export const ZONES: ZoneDef[] = [
  {
    id: "paint",
    label: "Exterior paint",
    hint: "Body, doors, bonnet, roof, wings and mirrors.",
    finishes: PAINT_FINISHES,
    swatches: [
      { id: "ember", label: "Ember Orange", hex: "#ff4f12" },
      { id: "glacier", label: "Glacier White", hex: "#eceef0" },
      { id: "basalt", label: "Basalt Grey", hex: "#4a4f55" },
      { id: "obsidian", label: "Obsidian", hex: "#0d0e10" },
      { id: "solar", label: "Solar Yellow", hex: "#ffc21a" },
      { id: "acid", label: "Acid Lime", hex: "#8fd61f" },
      { id: "voltage", label: "Voltage Blue", hex: "#1c4fe0" },
      { id: "rosso", label: "Rosso Fuoco", hex: "#b8101c" },
      { id: "midnight", label: "Midnight Navy", hex: "#141b2e" },
      { id: "sage", label: "Sage Mist", hex: "#8c9a8a" },
    ],
  },
  {
    id: "rims",
    label: "Wheel rims",
    hint: "Forged 21/22-inch centre-lock wheels.",
    finishes: RIM_FINISHES,
    swatches: [
      { id: "gunmetal", label: "Gunmetal", hex: "#2f3236" },
      { id: "silver", label: "Silver", hex: "#c5c9ce" },
      { id: "black", label: "Gloss Black", hex: "#0b0b0c" },
      { id: "bronze", label: "Bronze", hex: "#8a5a2b", price: 1500 },
      { id: "gold", label: "Gold", hex: "#c69a3c", price: 1800 },
      { id: "white", label: "White", hex: "#f2f2f2", price: 900 },
    ],
  },
  {
    id: "calipers",
    label: "Brake calipers",
    hint: "Carbon-ceramic brakes, painted calipers.",
    swatches: [
      { id: "black", label: "Black", hex: "#121212" },
      { id: "red", label: "Red", hex: "#d1121b", price: 1200 },
      { id: "yellow", label: "Yellow", hex: "#ffc800", price: 1200 },
      { id: "orange", label: "Orange", hex: "#ff5a12", price: 1200 },
      { id: "green", label: "Green", hex: "#3fb24a", price: 1200 },
      { id: "blue", label: "Blue", hex: "#1f5bd8", price: 1200 },
      { id: "silver", label: "Silver", hex: "#bfc3c8", price: 800 },
    ],
  },
  {
    id: "interior",
    label: "Interior",
    hint: "Seats, dashboard and door cards in full-grain leather.",
    swatches: [
      { id: "nero", label: "Nero", hex: "#141414" },
      { id: "rosso", label: "Rosso", hex: "#7d1416", price: 2800 },
      { id: "cognac", label: "Cognac", hex: "#8c4a22", price: 2800 },
      { id: "ice", label: "Ice White", hex: "#e8e4dc", price: 3400 },
      { id: "ocean", label: "Ocean Blue", hex: "#1d3557", price: 2800 },
      { id: "terra", label: "Terra", hex: "#a86b45", price: 2800 },
    ],
  },
  {
    id: "carbon",
    label: "Carbon trim",
    hint: "Splitter, side skirts, diffuser and rear wing.",
    finishes: CARBON_FINISHES,
    swatches: [
      { id: "natural", label: "Natural", hex: "#1a1b1d" },
      { id: "blue", label: "Blue tint", hex: "#13284f", price: 2500 },
      { id: "red", label: "Red tint", hex: "#4d1214", price: 2500 },
      { id: "bronze", label: "Bronze tint", hex: "#4b3518", price: 2500 },
      { id: "green", label: "Green tint", hex: "#173d22", price: 2500 },
    ],
  },
  {
    id: "tint",
    label: "Window tint",
    hint: "Heat-rejecting ceramic film.",
    swatches: [
      { id: "clear", label: "Clear", hex: "#cfe3ee" },
      { id: "light", label: "Light", hex: "#8fa3ad", price: 600 },
      { id: "dark", label: "Dark", hex: "#3b464c", price: 900 },
      { id: "limo", label: "Limo", hex: "#0f1214", price: 1200 },
    ],
  },
];

export const TINT_OPACITY: Record<string, number> = { clear: 0.28, light: 0.5, dark: 0.72, limo: 0.9 };

export const CARS: CarDef[] = [
  {
    id: "volta",
    name: "Volta V12",
    family: "Hypercar",
    tagline: "V12 hybrid hypercar",
    wordmark: "VOLTA",
    basePrice: 520000,
    specs: [
      { label: "System output", value: "1,040", unit: "hp" },
      { label: "0–100 km/h", value: "2.4", unit: "s" },
      { label: "Top speed", value: ">350", unit: "km/h" },
      { label: "Engine", value: "V12", unit: "6.6 L" },
    ],
    highlights: [
      { title: "Hybrid V12", body: "A naturally aspirated 6.6-litre V12 paired with three electric motors and a compact rear battery." },
      { title: "Carbon tub", body: "A one-piece carbon monocoque with dihedral doors and an active aero package." },
      { title: "8-speed DCT", body: "A transverse dual-clutch gearbox mounted behind the engine for a low centre of mass." },
    ],
    defaults: { paint: "ember", paintFinish: "gloss", rims: "gunmetal", rimFinish: "satin-metal", calipers: "black", interior: "nero", carbon: "natural", carbonFinish: "gloss", tint: "light" },
    body: {
      length: 4.75,
      top: [[2.4, 0.34], [2.25, 0.5], [1.95, 0.66], [1.5, 0.86], [1.0, 0.9], [0.5, 0.95], [-0.4, 0.98], [-1.2, 1.0], [-1.8, 0.98], [-2.2, 0.9], [-2.38, 0.7], [-2.4, 0.5]],
      halfWidth: [[2.4, 0.55], [2.2, 0.86], [1.7, 0.99], [1.4, 1.0], [0.6, 0.94], [-0.4, 0.96], [-1.3, 1.02], [-1.9, 1.01], [-2.3, 0.94], [-2.4, 0.78]],
      ride: 0.11,
      tumble: 0.42,
      cabin: { from: 1.15, to: -1.55, top: [[1.15, 0.92], [0.75, 1.08], [0.2, 1.2], [-0.4, 1.21], [-1.0, 1.14], [-1.55, 1.0]], widthScale: 0.78, roofFrom: 0.35, roofTo: -0.95 },
      wheel: { front: 1.48, rear: -1.5, radius: 0.36, width: 0.3, track: 0.83 },
      wing: "fixed",
      intake: true,
      engine: "v12",
    },
  },
  {
    id: "raijin",
    name: "Raijin GT",
    family: "Grand Tourer",
    tagline: "Twin-turbo V6 all-wheel-drive coupé",
    wordmark: "RAIJIN",
    basePrice: 230000,
    specs: [
      { label: "Max power", value: "610", unit: "hp" },
      { label: "Max torque", value: "660", unit: "Nm" },
      { label: "0–100 km/h", value: "2.9", unit: "s" },
      { label: "Engine", value: "V6", unit: "3.8 L" },
    ],
    highlights: [
      { title: "Hand-built V6", body: "Each twin-turbo 3.8-litre V6 is assembled by a single technician and signed." },
      { title: "Torque-split AWD", body: "A rear transaxle splits torque between the axles in milliseconds." },
      { title: "Track aero", body: "A fixed carbon wing and vented wings for real downforce at speed." },
    ],
    defaults: { paint: "glacier", paintFinish: "gloss", rims: "black", rimFinish: "satin-metal", calipers: "yellow", interior: "nero", carbon: "natural", carbonFinish: "gloss", tint: "dark" },
    body: {
      length: 4.7,
      top: [[2.35, 0.44], [2.2, 0.64], [1.8, 0.8], [1.45, 0.88], [1.2, 0.9], [0.8, 0.94], [0.4, 0.98], [-1.2, 1.02], [-1.9, 1.0], [-2.25, 0.96], [-2.35, 0.7], [-2.36, 0.52]],
      halfWidth: [[2.35, 0.7], [2.15, 0.9], [1.6, 0.97], [0.8, 0.95], [-0.5, 0.96], [-1.6, 0.98], [-2.2, 0.93], [-2.36, 0.8]],
      ride: 0.13,
      tumble: 0.34,
      cabin: { from: 0.75, to: -1.7, top: [[0.75, 0.96], [0.35, 1.18], [-0.1, 1.33], [-0.7, 1.34], [-1.3, 1.24], [-1.7, 1.02]], widthScale: 0.74, roofFrom: -0.05, roofTo: -1.1 },
      wheel: { front: 1.45, rear: -1.35, radius: 0.36, width: 0.29, track: 0.8 },
      wing: "blade",
      intake: false,
      engine: "v6",
    },
  },
  {
    id: "strada",
    name: "Strada RS",
    family: "Sports Car",
    tagline: "Rear-engined twin-turbo sports car",
    wordmark: "STRADA",
    basePrice: 175000,
    specs: [
      { label: "Max power", value: "490", unit: "hp" },
      { label: "0–100 km/h", value: "3.3", unit: "s" },
      { label: "Max torque", value: "580", unit: "Nm" },
      { label: "Engine", value: "Flat-6", unit: "3.0 L" },
    ],
    highlights: [
      { title: "Flat-six", body: "A twin-turbo boxer engine slung low behind the rear axle." },
      { title: "Daily-ready", body: "Two rear seats, a front boot and a ride that settles on any road." },
      { title: "Rear-wheel steer", body: "Agile at low speed, planted at high speed." },
    ],
    defaults: { paint: "midnight", paintFinish: "metallic", rims: "black", rimFinish: "satin-metal", calipers: "red", interior: "cognac", carbon: "natural", carbonFinish: "gloss", tint: "light" },
    body: {
      length: 4.55,
      top: [[2.27, 0.42], [2.15, 0.6], [1.85, 0.78], [1.5, 0.88], [1.1, 0.9], [0.8, 0.92], [-0.8, 0.98], [-1.6, 0.96], [-2.05, 0.86], [-2.25, 0.66], [-2.28, 0.5]],
      halfWidth: [[2.27, 0.62], [2.05, 0.86], [1.5, 0.93], [0.7, 0.88], [-0.6, 0.92], [-1.4, 0.98], [-2.0, 0.92], [-2.28, 0.74]],
      ride: 0.12,
      tumble: 0.38,
      cabin: { from: 0.85, to: -2.0, top: [[0.85, 0.92], [0.45, 1.12], [0.0, 1.26], [-0.5, 1.29], [-1.1, 1.2], [-1.6, 1.06], [-2.0, 0.9]], widthScale: 0.72, roofFrom: 0.05, roofTo: -1.05 },
      wheel: { front: 1.38, rear: -1.18, radius: 0.35, width: 0.28, track: 0.77 },
      wing: "ducktail",
      intake: false,
      engine: "flat6",
    },
  },
];

export const getCar = (id: string) => CARS.find((c) => c.id === id) ?? CARS[0];
export const getZone = (id: ZoneId) => ZONES.find((z) => z.id === id)!;
export const findSwatch = (zone: ZoneId, id: string) => getZone(zone).swatches.find((s) => s.id === id) ?? getZone(zone).swatches[0];

export const SHOWROOMS = [
  { id: "miami", city: "Miami", name: "Harbour Point", address: "1200 Harbour Point Drive, Miami, FL 33131", hours: [["Mon – Fri", "09:00 – 19:00"], ["Saturday", "10:00 – 17:00"], ["Sunday", "By appointment"]] },
  { id: "la", city: "Los Angeles", name: "Sunset Atelier", address: "8800 Sunset Boulevard, West Hollywood, CA 90069", hours: [["Mon – Fri", "10:00 – 19:00"], ["Saturday", "10:00 – 18:00"], ["Sunday", "Closed"]] },
  { id: "ny", city: "New York", name: "Hudson Yard", address: "512 West 29th Street, New York, NY 10001", hours: [["Mon – Fri", "09:00 – 18:00"], ["Saturday", "10:00 – 16:00"], ["Sunday", "Closed"]] },
];
