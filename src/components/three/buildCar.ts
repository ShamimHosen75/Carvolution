import * as THREE from "three";
import type { BodySpec } from "@/lib/cars";

/* ------------------------------------------------------------------ */
/*  Procedural, fully original car generator.                          */
/*  Every car is built from parametric surfaces, so each part is a     */
/*  real separate object that can be exploded and re-assembled.        */
/* ------------------------------------------------------------------ */

type Curve = [number, number][];

/** Cubic (Catmull-Rom style) sampling of a curve whose points are ordered by x (any direction). */
export function sample(curve: Curve, x: number): number {
  const pts = curve[0][0] > curve[curve.length - 1][0] ? [...curve].reverse() : curve;
  if (x <= pts[0][0]) return pts[0][1];
  if (x >= pts[pts.length - 1][0]) return pts[pts.length - 1][1];
  let i = 0;
  while (i < pts.length - 2 && x > pts[i + 1][0]) i++;
  const p0 = pts[Math.max(0, i - 1)];
  const p1 = pts[i];
  const p2 = pts[i + 1];
  const p3 = pts[Math.min(pts.length - 1, i + 2)];
  const dx = p2[0] - p1[0];
  const t = (x - p1[0]) / dx;
  const m1 = ((p2[1] - p0[1]) / (p2[0] - p0[0] || 1)) * dx;
  const m2 = ((p3[1] - p1[1]) / (p3[0] - p1[0] || 1)) * dx;
  const t2 = t * t;
  const t3 = t2 * t;
  return (2 * t3 - 3 * t2 + 1) * p1[1] + (t3 - 2 * t2 + t) * m1 + (-2 * t3 + 3 * t2) * p2[1] + (t3 - t2) * m2;
}

type SurfaceOpts = {
  x0: number;
  x1: number;
  round0: number; // range used for end rounding
  round1: number;
  roundPow: number;
  nx: number;
  nt: number;
  tFrom: number;
  tTo: number;
  yb: (x: number) => number;
  yt: (x: number) => number;
  w: (x: number) => number;
  tumble: number;
  n: number;
};

function ring(o: SurfaceOpts, x: number) {
  const mid = (o.round0 + o.round1) / 2;
  const half = Math.abs(o.round1 - o.round0) / 2;
  const u = Math.min(1, Math.abs(x - mid) / half);
  const f = Math.pow(Math.max(0, 1 - Math.pow(u, o.roundPow)), 1 / 3.2);
  const yb = o.yb(x);
  const yt = o.yt(x);
  const yc = (yb + yt) / 2;
  // Height collapses towards the lower part of the section, giving a wedge nose/tail
  const hy0 = (yt - yb) / 2;
  const hy = Math.max(0.001, hy0 * (0.45 + 0.55 * f));
  return { yc: yc - (hy0 - hy) * 0.35, hy, W: Math.max(0.001, o.w(x) * f) };
}

function surface(o: SurfaceOpts) {
  const pos: number[] = [];
  const idx: number[] = [];
  const e = 2 / o.n;
  for (let i = 0; i <= o.nx; i++) {
    const u = i / o.nx;
    const x = o.x0 + (o.x1 - o.x0) * (0.5 - 0.5 * Math.cos(Math.PI * u));
    const { yc, hy, W } = ring(o, x);
    for (let j = 0; j <= o.nt; j++) {
      const t = o.tFrom + (o.tTo - o.tFrom) * (j / o.nt);
      const s = Math.sin(t);
      const c = Math.cos(t);
      const ny = Math.sign(s) * Math.pow(Math.abs(s), e);
      const nz = Math.sign(c) * Math.pow(Math.abs(c), e);
      const up = Math.max(0, ny);
      const down = Math.max(0, -ny);
      const z = W * nz * (1 - o.tumble * up * up) * (1 - 0.1 * down * down * down);
      pos.push(x, yc + hy * ny, z);
    }
  }
  const row = o.nt + 1;
  for (let i = 0; i < o.nx; i++) {
    for (let j = 0; j < o.nt; j++) {
      const a = i * row + j;
      const b = (i + 1) * row + j;
      const c = i * row + j + 1;
      const d = (i + 1) * row + j + 1;
      idx.push(a, b, c, b, d, c);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/* ------------------------------ textures ------------------------------ */

let carbonTex: THREE.Texture | null = null;
function carbonTexture() {
  if (carbonTex || typeof document === "undefined") return carbonTex;
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d")!;
  g.fillStyle = "#5a5a5a";
  g.fillRect(0, 0, 128, 128);
  const s = 16;
  for (let y = 0; y < 128 / s; y++) {
    for (let x = 0; x < 128 / s; x++) {
      const odd = (x + Math.floor(y / 1)) % 2 === 0;
      const grad = odd ? g.createLinearGradient(x * s, 0, x * s + s, 0) : g.createLinearGradient(0, y * s, 0, y * s + s);
      grad.addColorStop(0, "#3a3a3a");
      grad.addColorStop(0.5, "#9a9a9a");
      grad.addColorStop(1, "#3a3a3a");
      g.fillStyle = grad;
      g.fillRect(x * s + 1, y * s + 1, s - 2, s - 2);
    }
  }
  carbonTex = new THREE.CanvasTexture(c);
  carbonTex.wrapS = carbonTex.wrapT = THREE.RepeatWrapping;
  carbonTex.repeat.set(6, 6);
  carbonTex.colorSpace = THREE.SRGBColorSpace;
  return carbonTex;
}

/* ------------------------------ materials ----------------------------- */

export type CarMaterials = ReturnType<typeof createMaterials>;

export function createMaterials() {
  return {
    paint: new THREE.MeshPhysicalMaterial({ color: "#ff4f12", roughness: 0.22, metalness: 0.05, clearcoat: 1, clearcoatRoughness: 0.03, side: THREE.DoubleSide }),
    rim: new THREE.MeshPhysicalMaterial({ color: "#2f3236", roughness: 0.38, metalness: 0.9, clearcoat: 0.2 }),
    caliper: new THREE.MeshPhysicalMaterial({ color: "#121212", roughness: 0.35, metalness: 0.2, clearcoat: 1 }),
    leather: new THREE.MeshPhysicalMaterial({ color: "#141414", roughness: 0.62, sheen: 0.6, sheenRoughness: 0.5 }),
    carbon: new THREE.MeshPhysicalMaterial({ color: "#1a1b1d", roughness: 0.25, metalness: 0.2, clearcoat: 1, clearcoatRoughness: 0.04, map: carbonTexture() ?? undefined }),
    glass: new THREE.MeshPhysicalMaterial({ color: "#8fa3ad", roughness: 0.04, metalness: 0.2, transparent: true, opacity: 0.5, clearcoat: 1, side: THREE.DoubleSide, depthWrite: false }),
    tire: new THREE.MeshStandardMaterial({ color: "#151515", roughness: 0.86, metalness: 0 }),
    darkMetal: new THREE.MeshStandardMaterial({ color: "#3b3d40", roughness: 0.45, metalness: 0.85 }),
    trim: new THREE.MeshStandardMaterial({ color: "#0c0c0d", roughness: 0.55, metalness: 0.1 }),
    liner: new THREE.MeshStandardMaterial({ color: "#050505", roughness: 0.95, side: THREE.DoubleSide }),
    chrome: new THREE.MeshStandardMaterial({ color: "#d8dadc", roughness: 0.12, metalness: 1 }),
    headlight: new THREE.MeshStandardMaterial({ color: "#ffffff", emissive: "#e8f3ff", emissiveIntensity: 3, toneMapped: false }),
    taillight: new THREE.MeshStandardMaterial({ color: "#ff1a1a", emissive: "#ff1020", emissiveIntensity: 2.6, toneMapped: false }),
  };
}

/* ------------------------------ builder ------------------------------- */

export type CarParts = Record<string, THREE.Object3D>;
export type PartMeta = { name: string; label: string; offset: THREE.Vector3; rot: THREE.Euler; order: number };

const mesh = (g: THREE.BufferGeometry, m: THREE.Material, cast = true) => {
  const o = new THREE.Mesh(g, m);
  o.castShadow = cast;
  o.receiveShadow = true;
  return o;
};

function roundedBox(w: number, h: number, d: number, r: number) {
  const shape = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;
  shape.moveTo(x + r, y);
  shape.lineTo(x + w - r, y);
  shape.quadraticCurveTo(x + w, y, x + w, y + r);
  shape.lineTo(x + w, y + h - r);
  shape.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  shape.lineTo(x + r, y + h);
  shape.quadraticCurveTo(x, y + h, x, y + h - r);
  shape.lineTo(x, y + r);
  shape.quadraticCurveTo(x, y, x + r, y);
  const g = new THREE.ExtrudeGeometry(shape, { depth: d - r * 2 > 0 ? d - r * 2 : 0.001, bevelEnabled: true, bevelSize: r * 0.6, bevelThickness: r, bevelSegments: 3, curveSegments: 6 });
  g.translate(0, 0, -(d - r * 2) / 2);
  return g;
}

function buildWheel(spec: BodySpec["wheel"], m: CarMaterials) {
  const r = spec.radius;
  const w = spec.width;
  const wheel = new THREE.Group();
  const spin = new THREE.Group();
  wheel.add(spin);

  // Tyre: lathe of a rounded profile
  const prof: THREE.Vector2[] = [];
  const inner = r * 0.68;
  const steps = 10;
  prof.push(new THREE.Vector2(inner, -w / 2));
  for (let i = 0; i <= steps; i++) {
    const a = -Math.PI / 2 + (Math.PI * i) / steps;
    prof.push(new THREE.Vector2(r - 0.05 + Math.cos(a) * 0.05, Math.sin(a) * (w / 2)));
  }
  prof.push(new THREE.Vector2(inner, w / 2));
  const tyreG = new THREE.LatheGeometry(prof, 56);
  tyreG.rotateX(Math.PI / 2);
  spin.add(mesh(tyreG, m.tire));

  // Rim barrel
  const barrel = new THREE.CylinderGeometry(inner * 0.98, inner * 0.98, w * 0.86, 48, 1, true);
  barrel.rotateX(Math.PI / 2);
  spin.add(mesh(barrel, m.rim));
  // Lip
  const lip = new THREE.TorusGeometry(inner * 0.97, 0.012, 8, 64);
  lip.translate(0, 0, w * 0.43);
  spin.add(mesh(lip, m.chrome));

  // Forged wheel face: a disc with ten windows cut between the spokes
  const face = w * 0.4;
  const R = inner * 0.97;
  const disc2 = new THREE.Shape();
  disc2.absarc(0, 0, R, 0, Math.PI * 2, false);
  const N = 10;
  for (let i = 0; i < N; i++) {
    const a0 = (i / N) * Math.PI * 2;
    const a1 = ((i + 1) / N) * Math.PI * 2;
    const gapO = i % 2 ? 0.09 : 0.05;
    const gapI = i % 2 ? 0.22 : 0.14;
    const ro = R * 0.86;
    const ri = R * 0.36;
    const hole = new THREE.Path();
    hole.moveTo(Math.cos(a0 + gapI) * ri, Math.sin(a0 + gapI) * ri);
    hole.lineTo(Math.cos(a0 + gapO) * ro, Math.sin(a0 + gapO) * ro);
    hole.absarc(0, 0, ro, a0 + gapO, a1 - gapO, false);
    hole.lineTo(Math.cos(a1 - gapI) * ri, Math.sin(a1 - gapI) * ri);
    hole.absarc(0, 0, ri, a1 - gapI, a0 + gapI, true);
    disc2.holes.push(hole);
  }
  const faceG = new THREE.ExtrudeGeometry(disc2, { depth: 0.03, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.008, bevelSegments: 2, curveSegments: 48 });
  const faceM = mesh(faceG, m.rim);
  faceM.position.z = face - 0.02;
  spin.add(faceM);
  // dished centre
  const dish = new THREE.CylinderGeometry(R * 0.38, R * 0.5, 0.05, 32);
  dish.rotateX(Math.PI / 2);
  const dishM = mesh(dish, m.rim);
  dishM.position.z = face + 0.02;
  spin.add(dishM);
  const hub = new THREE.CylinderGeometry(inner * 0.2, inner * 0.24, 0.07, 24);
  hub.rotateX(Math.PI / 2);
  const hubM = mesh(hub, m.rim);
  hubM.position.z = face + 0.04;
  spin.add(hubM);
  const nut = new THREE.CylinderGeometry(inner * 0.09, inner * 0.09, 0.05, 6);
  nut.rotateX(Math.PI / 2);
  const nutM = mesh(nut, m.chrome);
  nutM.position.z = face + 0.08;
  spin.add(nutM);

  // Brake disc + caliper (do not spin)
  const disc = new THREE.CylinderGeometry(inner * 0.86, inner * 0.86, 0.028, 48);
  disc.rotateX(Math.PI / 2);
  const discM = mesh(disc, m.darkMetal);
  discM.position.z = face - 0.07;
  wheel.add(discM);
  const cal = new THREE.TorusGeometry(inner * 0.78, 0.055, 10, 24, 1.05);
  const calM = mesh(cal, m.caliper);
  calM.scale.set(1, 1, 1.4);
  calM.rotation.z = Math.PI * 0.1;
  calM.position.z = face - 0.06;
  wheel.add(calM);

  wheel.userData.spin = spin;
  return wheel;
}

function airfoil(chord: number, thick: number, span: number) {
  const s = new THREE.Shape();
  s.moveTo(0, 0);
  s.bezierCurveTo(chord * 0.25, thick * 1.1, chord * 0.7, thick * 0.8, chord, thick * 0.15);
  s.lineTo(chord, 0);
  s.bezierCurveTo(chord * 0.7, -thick * 0.15, chord * 0.25, -thick * 0.25, 0, 0);
  const g = new THREE.ExtrudeGeometry(s, { depth: span, bevelEnabled: false, curveSegments: 16 });
  g.translate(-chord / 2, 0, -span / 2);
  return g;
}

export function buildCar(spec: BodySpec, m: CarMaterials) {
  const L = spec.length;
  const xf = L / 2;
  const xr = -L / 2;
  const top = (x: number) => sample(spec.top, x);
  const hw = (x: number) => sample(spec.halfWidth, x);
  const wr = spec.wheel.radius;
  const archR = wr * 1.14;
  const wheelsX = [spec.wheel.front, spec.wheel.rear];
  const bottom = (x: number) => {
    // wedge: the floor lifts towards the nose and tail
    const fo = Math.max(0, (x - (spec.wheel.front + archR)) / (xf - spec.wheel.front - archR));
    const ro = Math.max(0, ((spec.wheel.rear - archR) - x) / ((spec.wheel.rear - archR) - xr));
    let y = spec.ride + fo * fo * 0.12 + ro * ro * 0.1;
    for (const wx of wheelsX) {
      const d = Math.abs(x - wx);
      if (d < archR) y = Math.max(y, wr + Math.sqrt(archR * archR - d * d));
    }
    return y;
  };

  const hullOpts: SurfaceOpts = {
    x0: xr, x1: xf, round0: xr, round1: xf, roundPow: 4.2, nx: 220, nt: 64,
    tFrom: -Math.PI / 2, tTo: Math.PI * 1.5, yb: bottom, yt: top, w: hw, tumble: spec.tumble, n: 4.6,
  };
  const ringAt = (x: number) => ring(hullOpts, x);

  const parts: CarParts = {};
  const meta: PartMeta[] = [];
  const root = new THREE.Group();
  const addPart = (name: string, label: string, order: number, offset: [number, number, number], rot: [number, number, number] = [0, 0, 0]) => {
    const g = new THREE.Group();
    g.name = name;
    parts[name] = g;
    meta.push({ name, label, order, offset: new THREE.Vector3(...offset), rot: new THREE.Euler(...rot) });
    root.add(g);
    return g;
  };

  /* Chassis + axles */
  const chassis = addPart("chassis", "Carbon tub", 0, [0, -0.6, 0], [0, 0, 0]);
  const floor = mesh(roundedBox(L * 0.84, 0.06, hw(0) * 1.7, 0.02), m.carbon);
  floor.position.y = spec.ride + 0.04;
  chassis.add(floor);
  for (const wx of wheelsX) {
    const ax = new THREE.CylinderGeometry(0.035, 0.035, spec.wheel.track * 2, 12);
    ax.rotateX(Math.PI / 2);
    const a = mesh(ax, m.darkMetal);
    a.position.set(wx, wr, 0);
    chassis.add(a);
  }

  /* Engine */
  const engineX = spec.engine === "v6" ? spec.wheel.front - 0.55 : spec.engine === "flat6" ? spec.wheel.rear - 0.35 : spec.wheel.rear + 0.62;
  const engine = addPart("engine", spec.engine === "v12" ? "V12 engine" : spec.engine === "v6" ? "V6 engine" : "Flat-six", 1, [0, 2.0, 0], [0.3, 0.6, 0.15]);
  const block = mesh(roundedBox(0.75, 0.32, 0.55, 0.04), m.darkMetal);
  block.position.set(engineX, 0.42, 0);
  engine.add(block);
  const cyl = spec.engine === "v12" ? 6 : 3;
  for (const side of [-1, 1]) {
    const bank = mesh(roundedBox(0.72, 0.1, 0.2, 0.03), m.carbon);
    bank.position.set(engineX, 0.64, side * 0.17);
    bank.rotation.x = side * (spec.engine === "flat6" ? 0.9 : 0.45);
    engine.add(bank);
    for (let i = 0; i < cyl; i++) {
      const run = new THREE.CylinderGeometry(0.03, 0.03, 0.2, 10);
      const r = mesh(run, m.chrome);
      r.position.set(engineX - 0.3 + (i * 0.6) / Math.max(1, cyl - 1), 0.74, side * 0.1);
      r.rotation.x = side * 0.5;
      engine.add(r);
    }
  }
  const plenum = mesh(roundedBox(0.6, 0.06, 0.16, 0.025), m.caliper);
  plenum.position.set(engineX, 0.82, 0);
  engine.add(plenum);

  /* Interior */
  const cab = spec.cabin;
  const seatX = cab.from - (cab.from - cab.to) * 0.48;
  const interior = addPart("interior", "Interior", 2, [0.9, 1.4, 0], [0, -0.3, 0]);
  for (const side of [-1, 1]) {
    const cushion = mesh(roundedBox(0.5, 0.1, 0.46, 0.04), m.leather);
    cushion.position.set(seatX, spec.ride + 0.2, side * 0.33);
    interior.add(cushion);
    const back = mesh(roundedBox(0.12, 0.62, 0.46, 0.05), m.leather);
    back.position.set(seatX - 0.26, spec.ride + 0.5, side * 0.33);
    back.rotation.z = 0.32;
    interior.add(back);
    const bolster = mesh(roundedBox(0.4, 0.08, 0.06, 0.02), m.trim);
    bolster.position.set(seatX, spec.ride + 0.28, side * 0.33 + side * 0.22);
    interior.add(bolster);
  }
  const dashX = cab.from - 0.25;
  const dash = mesh(roundedBox(0.36, 0.14, hw(dashX) * 1.05, 0.05), m.leather);
  dash.position.set(dashX - 0.05, top(dashX) - 0.2, 0);
  interior.add(dash);
  const tunnel = mesh(roundedBox(1.0, 0.18, 0.18, 0.04), m.carbon);
  tunnel.position.set(seatX + 0.25, spec.ride + 0.2, 0);
  interior.add(tunnel);
  const sw = mesh(new THREE.TorusGeometry(0.15, 0.022, 10, 32), m.trim);
  sw.position.set(dashX - 0.3, top(dashX) - 0.13, 0.3);
  sw.scale.setScalar(0.85);
  sw.rotation.y = Math.PI / 2;
  sw.rotation.x = 0.0;
  sw.rotation.z = 0.35;
  interior.add(sw);

  /* Body shell */
  const body = addPart("body", "Body shell", 6, [0, 2.6, 0], [0.08, 0.1, -0.06]);
  body.add(mesh(surface(hullOpts), m.paint));

  // Wheel-well liners
  for (const wx of wheelsX) {
    const g = new THREE.CylinderGeometry(archR * 0.99, archR * 0.99, hw(wx) * 2 * 0.98, 32, 1, true, Math.PI / 2, Math.PI);
    g.rotateX(Math.PI / 2);
    const liner = mesh(g, m.liner, false);
    liner.position.set(wx, wr, 0);
    body.add(liner);
  }

  // Roof panel (painted) over the glass canopy
  const cabOpts: SurfaceOpts = {
    x0: cab.to, x1: cab.from, round0: cab.to, round1: cab.from, roundPow: 3.2, nx: 90, nt: 48,
    tFrom: -Math.PI / 2, tTo: Math.PI * 1.5,
    yb: (x) => top(x) - 0.14, yt: (x) => sample(cab.top, x), w: (x) => hw(x) * cab.widthScale, tumble: 0.5, n: 3.0,
  };
  const roofOpts: SurfaceOpts = {
    ...cabOpts, x0: cab.roofTo, x1: cab.roofFrom, nx: 40, nt: 24, tFrom: Math.PI * 0.16, tTo: Math.PI * 0.84,
    yt: (x) => sample(cab.top, x) + 0.007, w: (x) => hw(x) * cab.widthScale * 1.012,
  };
  body.add(mesh(surface(roofOpts), m.paint));

  // Black lower sills/trim strip along the side
  // Mirrors
  const mirrorX = cab.from - 0.22;
  const mirrors = addPart("mirrors", "Mirrors", 9, [0.4, 2.4, 0], [0, 0, 0.4]);
  for (const side of [-1, 1]) {
    const r = ring(cabOpts, mirrorX);
    const mir = mesh(roundedBox(0.13, 0.07, 0.11, 0.03), m.paint);
    mir.position.set(mirrorX, r.yc - 0.01, side * (r.W + 0.1));
    mirrors.add(mir);
    const stalk = mesh(new THREE.BoxGeometry(0.04, 0.025, 0.14), m.trim);
    stalk.position.set(mirrorX + 0.02, r.yc - 0.04, side * (r.W + 0.03));
    mirrors.add(stalk);
  }

  /* Glass canopy */
  const glass = addPart("glass", "Glass canopy", 7, [0.3, 3.5, 0], [0, 0, 0.14]);
  const glassMesh = mesh(surface(cabOpts), m.glass, false);
  glassMesh.renderOrder = 2;
  glass.add(glassMesh);

  /* Lights */
  const lights = addPart("lights", "Light signature", 12, [0, 1.6, 0]);
  {
    const lx = xf - 0.3;
    const r = ringAt(lx);
    for (const side of [-1, 1]) {
      const g = new THREE.CapsuleGeometry(0.026, 0.42, 4, 10);
      g.rotateZ(Math.PI / 2);
      const h = mesh(g, m.headlight, false);
      h.position.set(lx + 0.02, r.yc + r.hy * 0.62, side * r.W * 0.6);
      h.rotation.y = side * 0.55;
      h.rotation.x = side * -0.25;
      lights.add(h);
      const g2 = new THREE.CapsuleGeometry(0.016, 0.22, 4, 8);
      const h2 = mesh(g2, m.headlight, false);
      h2.position.set(lx + 0.04, r.yc + r.hy * 0.25, side * r.W * 0.78);
      h2.rotation.x = side * 0.35;
      h2.rotation.z = 0.35;
      lights.add(h2);
      const housing = mesh(roundedBox(0.5, 0.09, 0.1, 0.03), m.trim);
      housing.position.set(lx - 0.02, r.yc + r.hy * 0.58, side * r.W * 0.58);
      housing.rotation.y = side * 0.55;
      housing.rotation.x = side * -0.25;
      lights.add(housing);
    }
    const tx = xr + 0.07;
    const tr = ringAt(tx);
    const bar = new THREE.CapsuleGeometry(0.016, tr.W * 1.7, 4, 8);
    bar.rotateX(Math.PI / 2);
    const t = mesh(bar, m.taillight, false);
    t.position.set(tx - 0.015, tr.yc + tr.hy * 0.5, 0);
    lights.add(t);
    for (const side of [-1, 1]) {
      const g = new THREE.CapsuleGeometry(0.02, 0.18, 4, 8);
      const tt = mesh(g, m.taillight, false);
      tt.position.set(tx, tr.yc + tr.hy * 0.25, side * tr.W * 0.78);
      tt.rotation.x = side * 0.9;
      lights.add(tt);
    }
  }

  /* Carbon aero */
  const splitter = addPart("splitter", "Front splitter", 10, [2.2, 0.3, 0], [0, 0, -0.2]);
  {
    const sx = xf - 0.42;
    const s = mesh(roundedBox(0.36, 0.03, hw(sx) * 1.45, 0.012), m.carbon);
    s.position.set(sx, spec.ride + 0.02, 0);
    splitter.add(s);
    // dark intake mouth: only the part poking through the nose is visible
    const mx = xf - 0.1;
    const mr = ringAt(mx);
    const mouth = mesh(roundedBox(0.34, mr.hy * 0.8, mr.W * 1.75, 0.05), m.trim);
    mouth.position.set(mx - 0.08, mr.yc - mr.hy * 0.42, 0);
    splitter.add(mouth);
  }
  const diffuser = addPart("diffuser", "Rear diffuser", 11, [-2.2, 0.3, 0], [0, 0, 0.25]);
  {
    const dx = xr + 0.3;
    const d = mesh(roundedBox(0.55, 0.04, hw(dx) * 1.6, 0.015), m.carbon);
    d.position.set(dx, spec.ride + 0.1, 0);
    d.rotation.z = -0.18;
    diffuser.add(d);
    for (let i = -2; i <= 2; i++) {
      const fin = mesh(new THREE.BoxGeometry(0.5, 0.14, 0.012), m.carbon);
      fin.position.set(dx, spec.ride + 0.13, i * 0.22);
      fin.rotation.z = -0.18;
      diffuser.add(fin);
    }
    for (const side of [-0.18, 0.18]) {
      const ex = new THREE.CylinderGeometry(0.05, 0.055, 0.12, 20, 1, true);
      ex.rotateZ(Math.PI / 2);
      const e = mesh(ex, m.chrome);
      e.position.set(xr + 0.1, spec.ride + 0.2, side);
      diffuser.add(e);
    }
  }
  for (const side of [-1, 1]) {
    const name = side > 0 ? "skirtR" : "skirtL";
    const sk = addPart(name, side > 0 ? "Side skirt R" : "Side skirt L", 8, [0, 0.2, side * 1.8]);
    const len = spec.wheel.front - spec.wheel.rear - archR * 2.05;
    const midX = (spec.wheel.front + spec.wheel.rear) / 2;
    const r = ringAt(midX);
    const g = mesh(roundedBox(len, 0.08, 0.07, 0.02), m.carbon);
    g.position.set(midX, spec.ride + 0.06, side * (r.W * 0.93));
    sk.add(g);
    if (spec.intake) {
      const ix = spec.wheel.rear + archR + 0.3;
      const ri = ringAt(ix);
      const blade = mesh(roundedBox(0.55, 0.2, 0.04, 0.02), m.carbon);
      blade.position.set(ix, ri.yc + 0.0, side * ri.W * 0.95);
      blade.rotation.y = side * 0.06;
      blade.rotation.z = 0.18;
      sk.add(blade);
    }
  }
  const wing = addPart("wing", spec.wing === "ducktail" ? "Ducktail" : "Rear wing", 13, [-1.0, 2.9, 0], [0, 0.5, 0.35]);
  if (spec.wing === "ducktail") {
    const dx = xr + 0.28;
    const r = ringAt(dx);
    const g = airfoil(0.38, 0.06, r.W * 1.55);
    const d = mesh(g, m.carbon);
    d.position.set(dx, r.yc + r.hy * 0.93, 0);
    d.rotation.z = Math.PI + 0.25;
    d.rotation.y = 0;
    wing.add(d);
  } else {
    const blade = spec.wing === "blade";
    const wx = xr + (blade ? 0.32 : 0.36);
    const r = ringAt(wx);
    const h = blade ? 0.22 : 0.15;
    const span = blade ? hw(wx) * 1.9 : hw(wx) * 1.5;
    const af = mesh(airfoil(blade ? 0.36 : 0.3, 0.06, span), m.carbon);
    af.rotation.z = Math.PI - 0.12;
    af.position.set(wx, r.yc + r.hy + h, 0);
    wing.add(af);
    for (const side of [-1, 1]) {
      const up = mesh(roundedBox(0.16, h + 0.06, 0.025, 0.008), m.carbon);
      up.position.set(wx + 0.02, r.yc + r.hy + h / 2, side * span * 0.3);
      wing.add(up);
      if (blade) {
        const end = mesh(roundedBox(0.34, 0.09, 0.012, 0.004), m.carbon);
        end.position.set(wx, r.yc + r.hy + h + 0.02, side * span / 2);
        wing.add(end);
      }
    }
  }

  /* Wheels */
  const wheelNames = [
    ["wheelFL", "Wheel FL", spec.wheel.front, 1],
    ["wheelFR", "Wheel FR", spec.wheel.front, -1],
    ["wheelRL", "Wheel RL", spec.wheel.rear, 1],
    ["wheelRR", "Wheel RR", spec.wheel.rear, -1],
  ] as const;
  const spins: THREE.Object3D[] = [];
  wheelNames.forEach(([name, label, wx, side], i) => {
    const p = addPart(name, label, 3 + (i % 2) * 0.4 + Math.floor(i / 2) * 0.8, [wx > 0 ? 0.9 : -0.9, 0.5 + i * 0.15, side * 1.9], [0, 0, side * 1.4]);
    const w = buildWheel({ ...spec.wheel, radius: i < 2 ? wr * 0.985 : wr }, m);
    w.position.set(wx, wr, side * (spec.wheel.track - spec.wheel.width * 0.05));
    if (side < 0) w.rotation.y = Math.PI;
    p.add(w);
    w.userData.spin.userData.dir = side;
    spins.push(w.userData.spin);
  });

  let meshes = 0;
  const mats = new Set<THREE.Material>();
  root.traverse((o) => {
    if ((o as THREE.Mesh).isMesh) {
      meshes++;
      mats.add((o as THREE.Mesh).material as THREE.Material);
    }
  });

  return { root, parts, meta: meta.sort((a, b) => a.order - b.order), spins, stats: { parts: meta.length, meshes, materials: mats.size } };
}

export type BuiltCar = ReturnType<typeof buildCar>;
