"use client";
import { Suspense, useEffect, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { ContactShadows, PerspectiveCamera } from "@react-three/drei";
import CarModel from "@/components/three/CarModel";
import { StudioStage, BrutalistStage, StudioLights } from "@/components/three/Stages";
import { getCar } from "@/lib/cars";

/** Internal route used to produce lineup renders and to inspect models. */
export default function RenderScene() {
  const [q, setQ] = useState<URLSearchParams | null>(null);
  useEffect(() => setQ(new URLSearchParams(window.location.search)), []);
  if (!q) return null;
  const car = getCar(q.get("car") ?? "volta");
  const view = q.get("view") ?? "front34";
  const stage = q.get("stage") ?? "studio";
  const a = Number(q.get("a") ?? 1);
  const cams: Record<string, [number, number, number]> = {
    front34: [4.6, 1.5, 4.8],
    side: [0, 1.0, 7.2],
    rear: [-4.8, 1.6, 4.2],
    front: [7, 1.1, 0],
    top: [0.01, 8, 0],
    wheel: [2.3, 0.55, 2.25],
    exploded: [6.5, 3.6, 8.5],
    hero: [5.8, 1.4, 4.6],
    card: [4.5, 1.35, 4.7],
    spot: [-3.9, 0.75, 5.9],
  };
  const targets: Record<string, [number, number, number]> = { wheel: [1.45, 0.4, 0.8], exploded: [0, 1.2, 0], spot: [0.3, 0.55, 0] };
  return (
    <div style={{ position: "fixed", inset: 0, background: stage === "none" ? "transparent" : undefined }}>
      <Canvas shadows dpr={2} gl={{ preserveDrawingBuffer: true, alpha: true, antialias: true }}>
        <PerspectiveCamera makeDefault fov={view === "wheel" ? 30 : 32} position={cams[view] ?? cams.front34} onUpdate={(c) => c.lookAt(...(targets[view] ?? [0, 0.45, 0]))} />
        <Suspense fallback={null}>
          {stage === "studio" && <StudioStage />}
          {stage === "dark" && <StudioStage light={false} />}
          {stage === "brutalist" && <BrutalistStage />}
          {stage === "none" && (<><StudioLights /><ambientLight intensity={0.3} /><directionalLight position={[3, 6, 4]} intensity={1} /><ContactShadows position={[0, 0.002, 0]} scale={9} blur={2.4} far={2.4} opacity={0.7} resolution={512} frames={1} /></>)}
          <CarModel carId={car.id} config={{ ...car.defaults, ...(Object.fromEntries(q.entries()) as object) } as never} assembly={{ current: a }} instant />
        </Suspense>
      </Canvas>
    </div>
  );
}
