"use client";
import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { buildCar, createMaterials, type BuiltCar } from "./buildCar";
import { CARBON_FINISHES, findSwatch, getCar, PAINT_FINISHES, RIM_FINISHES, TINT_OPACITY } from "@/lib/cars";
import type { Config } from "@/lib/store";

/** Smootherstep: zero velocity and acceleration at both ends, so parts glide in and settle without overshoot. */
const smoother = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

type Props = {
  carId: string;
  config: Config;
  /** 0 = fully exploded, 1 = assembled. A ref lets scroll drive it without re-rendering. */
  assembly?: { current: number };
  float?: boolean;
  instant?: boolean;
  onStats?: (s: { parts: number; meshes: number; materials: number }) => void;
  wheelSpin?: number | { current: number };
  onBuilt?: (b: BuiltCar) => void;
};

export default function CarModel({ carId, config, assembly, float = false, instant = false, onStats, wheelSpin = 0, onBuilt }: Props) {
  const car = getCar(carId);
  const mats = useMemo(() => createMaterials(), []);
  const built = useMemo(() => buildCar(car.body, mats), [car.body, mats]);
  const smooth = useRef(assembly ? assembly.current : 1);

  useEffect(() => {
    onStats?.(built.stats);
    onBuilt?.(built);
    return () => {
      built.root.traverse((o) => {
        const m = o as THREE.Mesh;
        if (m.isMesh) m.geometry.dispose();
      });
    };
  }, [built, onStats, onBuilt]);

  // Target values for smooth material transitions
  const target = useMemo(() => ({ paint: new THREE.Color(), rim: new THREE.Color(), cal: new THREE.Color(), leather: new THREE.Color(), carbon: new THREE.Color(), glass: new THREE.Color() }), []);
  const pf = PAINT_FINISHES.find((f) => f.id === config.paintFinish) ?? PAINT_FINISHES[0];
  const rf = RIM_FINISHES.find((f) => f.id === config.rimFinish) ?? RIM_FINISHES[0];
  const cf = CARBON_FINISHES.find((f) => f.id === config.carbonFinish) ?? CARBON_FINISHES[0];

  useEffect(() => {
    target.paint.set(findSwatch("paint", config.paint).hex);
    target.rim.set(findSwatch("rims", config.rims).hex);
    target.cal.set(findSwatch("calipers", config.calipers).hex);
    target.leather.set(findSwatch("interior", config.interior).hex);
    const carb = new THREE.Color(findSwatch("carbon", config.carbon).hex);
    target.carbon.copy(carb).multiplyScalar(1.6);
    target.glass.set(findSwatch("tint", config.tint).hex);
    if (instant) {
      mats.paint.color.copy(target.paint);
      mats.rim.color.copy(target.rim);
      mats.caliper.color.copy(target.cal);
      mats.leather.color.copy(target.leather);
      mats.carbon.color.copy(target.carbon);
      mats.glass.color.copy(target.glass);
      mats.glass.opacity = TINT_OPACITY[config.tint] ?? 0.5;
      Object.assign(mats.paint, { roughness: pf.roughness, metalness: pf.metalness, clearcoat: pf.clearcoat, clearcoatRoughness: pf.clearcoatRoughness });
      Object.assign(mats.rim, { roughness: rf.roughness, metalness: rf.metalness, clearcoat: rf.clearcoat });
      Object.assign(mats.carbon, { roughness: cf.roughness, clearcoat: cf.clearcoat, clearcoatRoughness: cf.clearcoatRoughness });
    }
  }, [config, target, instant, mats, pf, rf, cf]);

  const tmpV = useMemo(() => new THREE.Vector3(), []);

  useFrame((state, dt) => {
    const k = 1 - Math.exp(-dt * 5);
    mats.paint.color.lerp(target.paint, k);
    mats.rim.color.lerp(target.rim, k);
    mats.caliper.color.lerp(target.cal, k);
    mats.leather.color.lerp(target.leather, k);
    mats.carbon.color.lerp(target.carbon, k);
    mats.glass.color.lerp(target.glass, k);
    mats.glass.opacity += ((TINT_OPACITY[config.tint] ?? 0.5) - mats.glass.opacity) * k;
    mats.paint.roughness += (pf.roughness - mats.paint.roughness) * k;
    mats.paint.metalness += (pf.metalness - mats.paint.metalness) * k;
    mats.paint.clearcoat += (pf.clearcoat - mats.paint.clearcoat) * k;
    mats.paint.clearcoatRoughness += (pf.clearcoatRoughness - mats.paint.clearcoatRoughness) * k;
    mats.rim.roughness += (rf.roughness - mats.rim.roughness) * k;
    mats.rim.metalness += (rf.metalness - mats.rim.metalness) * k;
    mats.carbon.roughness += (cf.roughness - mats.carbon.roughness) * k;
    mats.carbon.clearcoat += (cf.clearcoat - mats.carbon.clearcoat) * k;

    const ws = typeof wheelSpin === "number" ? wheelSpin : wheelSpin.current;
    if (ws) built.spins.forEach((s) => (s.rotation.z -= dt * ws * (s.userData.dir ?? 1)));

    // Assembly: every part travels in a straight line to its seat, staggered by build order.
    const goal = assembly ? assembly.current : 1;
    smooth.current += (goal - smooth.current) * (1 - Math.exp(-dt * 4));
    if (Math.abs(goal - smooth.current) < 1e-4) smooth.current = goal;
    const p = smooth.current;
    const t = state.clock.elapsedTime;
    const STAGGER = 0.3;
    built.meta.forEach((pm, i) => {
      const obj = built.parts[pm.name];
      const delay = (pm.order / 14) * STAGGER;
      const e = smoother(clamp01((p - delay) / (1 - STAGGER)));
      const inv = 1 - e;
      const drift = float ? inv : 0;
      tmpV.copy(pm.offset).multiplyScalar(inv);
      obj.position.set(tmpV.x, tmpV.y + Math.sin(t * 0.8 + i * 1.7) * 0.05 * drift, tmpV.z);
      obj.rotation.set(Math.sin(t * 0.5 + i) * 0.02 * drift, pm.rot.y * inv, pm.rot.z * inv);
    });
  });

  return <primitive object={built.root} />;
}
