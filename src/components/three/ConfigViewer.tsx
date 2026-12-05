"use client";
import { Suspense, useEffect, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { CameraControls } from "@react-three/drei";
import * as THREE from "three";
import CarModel from "./CarModel";
import { BrutalistStage, StudioStage } from "./Stages";
import { useStore, type ViewPreset } from "@/lib/store";

export const PRESETS: Record<ViewPreset, { pos: [number, number, number]; target: [number, number, number]; label: string }> = {
  front34: { pos: [6.0, 1.75, 6.3], target: [0, 0.45, 0], label: "3/4" },
  front: { pos: [8.4, 1.1, 0], target: [0, 0.55, 0], label: "Front" },
  side: { pos: [0, 1.1, 9.4], target: [0, 0.55, 0], label: "Side" },
  rear: { pos: [-6.4, 1.8, -5.6], target: [0, 0.55, 0], label: "Rear" },
  top: { pos: [0.01, 11, 0.01], target: [0, 0, 0], label: "Top" },
};

/** Imperative handle so the HTML buttons can drive the camera. */
export const viewerApi: {
  rotate?: (deg: number) => void;
  zoom?: (f: number) => void;
  reset?: () => void;
  snapshot?: () => string | null;
} = {};

function Rig() {
  const controls = useRef<CameraControls>(null);
  const view = useStore((s) => s.view);
  const nonce = useStore((s) => s.viewNonce);
  const autoRotate = useStore((s) => s.autoRotate);
  const setAutoRotate = useStore((s) => s.setAutoRotate);
  const { gl, scene, camera, size } = useThree();
  const idle = useRef(0);
  const fit = size.width / size.height < 1 ? 1.65 : size.width / size.height < 1.3 ? 1.25 : 1;

  useEffect(() => {
    const c = controls.current;
    if (!c) return;
    const p = PRESETS[view];
    c.setLookAt(p.pos[0] * fit, p.pos[1] * fit, p.pos[2] * fit, ...p.target, true);
  }, [view, nonce, fit]);

  useEffect(() => {
    const c = controls.current;
    if (!c) return;
    c.smoothTime = 0.45;
    c.draggingSmoothTime = 0.12;
    const start = () => {
      idle.current = 0;
      if (useStore.getState().autoRotate) setAutoRotate(false);
    };
    c.addEventListener("controlstart", start);
    viewerApi.rotate = (deg) => c.rotate(THREE.MathUtils.degToRad(deg), 0, true);
    viewerApi.zoom = (f) => c.dolly(f, true);
    viewerApi.reset = () => useStore.getState().setView("front34");
    viewerApi.snapshot = () => {
      gl.render(scene, camera);
      return gl.domElement.toDataURL("image/png");
    };
    return () => c.removeEventListener("controlstart", start);
  }, [gl, scene, camera, setAutoRotate]);

  useFrame((_, dt) => {
    if (autoRotate) controls.current?.rotate(dt * 0.35, 0, false);
  });

  return (
    <CameraControls
      ref={controls}
      makeDefault
      minDistance={3.6}
      maxDistance={14}
      minPolarAngle={0.05}
      maxPolarAngle={Math.PI / 2 - 0.04}
      dollySpeed={0.6}
    />
  );
}

/** Drives the car out and the new one in when the model changes. */
function Showroom() {
  const carId = useStore((s) => s.carId);
  const config = useStore((s) => s.configs[s.carId]);
  const configs = useStore((s) => s.configs);
  const [shown, setShown] = useState(carId);
  const group = useRef<THREE.Group>(null);
  const phase = useRef<"idle" | "out" | "in">("idle");
  const vel = useRef(0);
  const spin = useRef(0);

  useEffect(() => {
    if (carId !== shown && phase.current !== "out") {
      phase.current = "out";
      vel.current = 0;
    }
  }, [carId, shown]);

  useFrame((_, dt) => {
    const g = group.current;
    if (!g) return;
    const d = Math.min(dt, 1 / 30);
    if (phase.current === "out") {
      vel.current += d * 26;
      g.position.x += vel.current * d;
      spin.current = vel.current / 0.36;
      if (g.position.x > 12) {
        setShown(useStore.getState().carId);
        g.position.x = -14;
        phase.current = "in";
        vel.current = 0;
      }
    } else if (phase.current === "in") {
      const prev = g.position.x;
      g.position.x += (0 - g.position.x) * (1 - Math.exp(-d * 3.2));
      spin.current = (g.position.x - prev) / d / 0.36;
      if (Math.abs(g.position.x) < 0.003) {
        g.position.x = 0;
        phase.current = "idle";
        spin.current = 0;
      }
    } else {
      spin.current *= 0.9;
    }
    // subtle body squat while accelerating
    g.rotation.z = THREE.MathUtils.lerp(g.rotation.z, phase.current === "out" ? 0.012 : phase.current === "in" ? -0.01 * Math.min(1, Math.abs(g.position.x) / 4) : 0, 0.1);
  });

  return (
    <group ref={group}>
      <CarModel key={shown} carId={shown} config={shown === carId ? config : configs[shown]} wheelSpin={spin} />
    </group>
  );
}

export default function ConfigViewer() {
  const env = useStore((s) => s.env);
  const [visible, setVisible] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { rootMargin: "200px" });
    if (wrap.current) io.observe(wrap.current);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={wrap} style={{ position: "absolute", inset: 0 }} data-cursor="drag">
      <Canvas
        shadows
        dpr={[1, 2]}
        frameloop={visible ? "always" : "never"}
        camera={{ position: PRESETS.front34.pos, fov: 32, near: 0.1, far: 80 }}
        gl={{ antialias: true, preserveDrawingBuffer: true, toneMapping: THREE.ACESFilmicToneMapping }}
      >
        <Suspense fallback={null}>
          {env === "studio" ? <StudioStage /> : <BrutalistStage />}
          <Showroom />
          <Rig />
        </Suspense>
      </Canvas>
    </div>
  );
}
