"use client";
import { useMemo } from "react";
import { ContactShadows, Environment, Lightformer } from "@react-three/drei";
import * as THREE from "three";

/** Procedural studio lighting: no HDR downloads, crisp reflections on the paint. */
export function StudioLights({ intensity = 1, warm = false }: { intensity?: number; warm?: boolean }) {
  return (
    <Environment resolution={256} frames={1}>
      <color attach="background" args={["#0a0a0a"]} />
      <Lightformer form="rect" intensity={3 * intensity} position={[0, 6, 0]} rotation-x={Math.PI / 2} scale={[10, 3, 1]} />
      <Lightformer form="rect" intensity={2.2 * intensity} position={[0, 4, -6]} scale={[12, 1.2, 1]} />
      <Lightformer form="rect" intensity={1.6 * intensity} position={[-6, 2, 1]} rotation-y={Math.PI / 2} scale={[8, 1.6, 1]} />
      <Lightformer form="rect" intensity={1.6 * intensity} position={[6, 2, 1]} rotation-y={-Math.PI / 2} scale={[8, 1.6, 1]} />
      <Lightformer form="ring" intensity={2 * intensity} color={warm ? "#ffb27a" : "#ffffff"} position={[4, 3, 6]} scale={3} onUpdate={(s) => s.lookAt(0, 0, 0)} />
      <Lightformer form="rect" intensity={0.8 * intensity} color="#c8d8ff" position={[0, 1, 8]} scale={[10, 1, 1]} />
    </Environment>
  );
}

export function StudioStage({ light = true }: { light?: boolean }) {
  return (
    <>
      <color attach="background" args={[light ? "#e9e8e4" : "#0b0c0e"]} />
      <fog attach="fog" args={[light ? "#e9e8e4" : "#0b0c0e", 9, 22]} />
      <StudioLights />
      <ambientLight intensity={0.25} />
      <directionalLight position={[3, 6, 4]} intensity={1.1} />
      <mesh rotation-x={-Math.PI / 2} position-y={-0.001} receiveShadow>
        <circleGeometry args={[30, 64]} />
        <meshStandardMaterial color={light ? "#e4e2dd" : "#0e0f12"} roughness={0.9} />
      </mesh>
      <ContactShadows position={[0, 0.002, 0]} scale={9} blur={2.2} far={2.4} opacity={light ? 0.75 : 0.9} resolution={512} frames={1} color="#000000" />
    </>
  );
}

function useConcrete() {
  return useMemo(() => {
    if (typeof document === "undefined") return null;
    const c = document.createElement("canvas");
    c.width = c.height = 512;
    const g = c.getContext("2d")!;
    g.fillStyle = "#8d8c88";
    g.fillRect(0, 0, 512, 512);
    const img = g.getImageData(0, 0, 512, 512);
    for (let i = 0; i < img.data.length; i += 4) {
      const n = (Math.random() - 0.5) * 26;
      img.data[i] += n;
      img.data[i + 1] += n;
      img.data[i + 2] += n;
    }
    g.putImageData(img, 0, 0);
    g.strokeStyle = "rgba(40,40,40,0.25)";
    g.lineWidth = 2;
    for (let i = 0; i <= 512; i += 128) {
      g.beginPath();
      g.moveTo(i, 0);
      g.lineTo(i, 512);
      g.stroke();
      g.beginPath();
      g.moveTo(0, i);
      g.lineTo(512, i);
      g.stroke();
    }
    for (let i = 0; i < 40; i++) {
      g.fillStyle = `rgba(30,30,30,${Math.random() * 0.08})`;
      g.beginPath();
      g.arc(Math.random() * 512, Math.random() * 512, Math.random() * 60, 0, Math.PI * 2);
      g.fill();
    }
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, []);
}

/** A raw concrete hall: hard shadows and grey bounce light. */
export function BrutalistStage() {
  const tex = useConcrete();
  const floorTex = useMemo(() => {
    if (!tex) return null;
    const t = tex.clone();
    t.repeat.set(8, 8);
    t.needsUpdate = true;
    return t;
  }, [tex]);
  const wallTex = useMemo(() => {
    if (!tex) return null;
    const t = tex.clone();
    t.repeat.set(5, 1.5);
    t.needsUpdate = true;
    return t;
  }, [tex]);
  return (
    <>
      <color attach="background" args={["#6f6e6a"]} />
      <fog attach="fog" args={["#6f6e6a", 10, 30]} />
      <StudioLights intensity={0.55} />
      <hemisphereLight args={["#d8d6d0", "#3a3936", 0.6]} />
      <directionalLight
        position={[6, 9, 4]}
        intensity={2.4}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-8}
        shadow-camera-right={8}
        shadow-camera-top={8}
        shadow-camera-bottom={-8}
        shadow-bias={-0.0004}
      />
      <mesh rotation-x={-Math.PI / 2} receiveShadow>
        <planeGeometry args={[60, 60]} />
        <meshStandardMaterial map={floorTex ?? undefined} color="#a7a5a0" roughness={0.92} />
      </mesh>
      <mesh position={[0, 2.2, -5.5]} receiveShadow castShadow>
        <boxGeometry args={[18, 4.4, 0.6]} />
        <meshStandardMaterial map={wallTex ?? undefined} color="#b5b3ad" roughness={0.95} />
      </mesh>
      <mesh position={[-7.5, 1.6, -1]} rotation-y={0.5} receiveShadow castShadow>
        <boxGeometry args={[0.6, 3.2, 8]} />
        <meshStandardMaterial map={wallTex ?? undefined} color="#a9a7a1" roughness={0.95} />
      </mesh>
      <mesh position={[5.8, 0.25, -2.8]} receiveShadow castShadow>
        <boxGeometry args={[3.2, 0.5, 1.4]} />
        <meshStandardMaterial map={wallTex ?? undefined} color="#9e9c96" roughness={0.95} />
      </mesh>
      <ContactShadows position={[0, 0.003, 0]} scale={8} blur={1.6} far={1.5} opacity={0.65} resolution={512} frames={1} />
    </>
  );
}
