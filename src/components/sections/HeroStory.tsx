"use client";
import { Fragment, Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, createPortal, useFrame, useThree } from "@react-three/fiber";
import { Html, Sparkles } from "@react-three/drei";
import * as THREE from "three";
import CarModel from "@/components/three/CarModel";
import { StudioLights } from "@/components/three/Stages";
import type { BuiltCar } from "@/components/three/buildCar";
import { getCar } from "@/lib/cars";
import { gsap, ScrollTrigger, prefersReduced, scrollToId } from "@/lib/motion";
import { Arrow } from "@/components/ui/Icons";
import Magnetic from "@/components/ui/Magnetic";

const HERO_CAR = getCar("volta");

type Key = { p: number; pos: [number, number, number]; target: [number, number, number]; film: number; rot: number };
// One continuous front three-quarter move: hold while the parts float, glide closer as they assemble, settle on the finished car.
const KEYS: Key[] = [
  { p: 0, pos: [9.4, 3.9, 11.4], target: [0, 1.85, 0], film: -5.8, rot: -0.36 },
  { p: 0.2, pos: [9.0, 3.7, 10.8], target: [0, 1.7, 0], film: -5.4, rot: -0.28 },
  { p: 0.84, pos: [5.5, 1.55, 5.9], target: [0, 0.55, 0], film: -3.6, rot: 0.18 },
  { p: 1, pos: [5.2, 1.4, 5.5], target: [0, 0.5, 0], film: -3.4, rot: 0.4 },
];
const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
function keyAt(p: number) {
  let i = 0;
  while (i < KEYS.length - 2 && p > KEYS[i + 1].p) i++;
  const a = KEYS[i];
  const b = KEYS[i + 1];
  const t = ease(Math.min(1, Math.max(0, (p - a.p) / (b.p - a.p))));
  const l = (x: number, y: number) => x + (y - x) * t;
  return {
    pos: new THREE.Vector3(l(a.pos[0], b.pos[0]), l(a.pos[1], b.pos[1]), l(a.pos[2], b.pos[2])),
    target: new THREE.Vector3(l(a.target[0], b.target[0]), l(a.target[1], b.target[1]), l(a.target[2], b.target[2])),
    film: l(a.film, b.film),
    rot: l(a.rot, b.rot),
  };
}

const LABELS: Record<string, string> = { body: "Body shell", glass: "Glass canopy", engine: "V12 · 6.6 L", interior: "Cabin", wheelFL: "Forged wheel", wing: "Active wing" };

function Rig({ progress, carGroup }: { progress: { current: number }; carGroup: React.RefObject<THREE.Group | null> }) {
  const { camera, size } = useThree();
  const cur = useRef({ pos: new THREE.Vector3(...KEYS[0].pos), target: new THREE.Vector3(...KEYS[0].target), film: KEYS[0].film });
  const mouse = useRef({ x: 0, y: 0 });
  useEffect(() => {
    const m = (e: PointerEvent) => {
      mouse.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      mouse.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", m);
    return () => window.removeEventListener("pointermove", m);
  }, []);
  useFrame((state, dt) => {
    const k = keyAt(progress.current);
    const narrow = size.width < 820;
    const dist = narrow ? 1.55 : 1;
    const goalPos = k.pos.clone().multiplyScalar(dist);
    goalPos.x += mouse.current.x * 0.25;
    goalPos.y += -mouse.current.y * 0.14;
    const a = 1 - Math.exp(-dt * 2.6);
    cur.current.pos.lerp(goalPos, a);
    cur.current.target.lerp(k.target, a);
    cur.current.film += ((narrow ? 0 : k.film) - cur.current.film) * a;
    camera.position.copy(cur.current.pos);
    camera.lookAt(cur.current.target);
    const cam = camera as THREE.PerspectiveCamera;
    cam.filmOffset = cur.current.film;
    cam.updateProjectionMatrix();
    if (carGroup.current) {
      const g = carGroup.current;
      g.rotation.y += (k.rot + Math.sin(state.clock.elapsedTime * 0.2) * 0.025 - g.rotation.y) * a;
    }
  });
  return null;
}

function Labels({ built }: { built: BuiltCar }) {
  const anchors = useMemo(() => {
    return Object.keys(LABELS)
      .filter((n) => built.parts[n])
      .map((name) => {
        const part = built.parts[name];
        const saved = part.position.clone();
        const savedR = part.rotation.clone();
        part.position.set(0, 0, 0);
        part.rotation.set(0, 0, 0);
        part.updateMatrixWorld(true);
        const box = new THREE.Box3().setFromObject(part);
        part.position.copy(saved);
        part.rotation.copy(savedR);
        const c = box.getCenter(new THREE.Vector3());
        c.y = box.max.y + 0.08;
        return { name, part, pos: c };
      });
  }, [built]);
  return (
    <>
      {anchors.map((a) => (
        <Fragment key={a.name}>{createPortal(
          <Html position={a.pos} center zIndexRange={[5, 0]} style={{ pointerEvents: "none" }}>
            <div className="part-label">
              <i />
              <span>{LABELS[a.name]}</span>
            </div>
          </Html>,
          a.part,
        )}</Fragment>
      ))}
    </>
  );
}

function Scene({ progress, assembly, onStats }: { progress: { current: number }; assembly: { current: number }; onStats: (s: BuiltCar["stats"]) => void }) {
  const group = useRef<THREE.Group>(null);
  const [built, setBuilt] = useState<BuiltCar | null>(null);
  const spin = useRef(0);
  useFrame(() => {
    spin.current = progress.current > 0.9 ? 6 : 0;
  });
  return (
    <>
      <fog attach="fog" args={["#0b0c0e", 9, 26]} />
      <StudioLights intensity={0.9} warm />
      <ambientLight intensity={0.2} />
      <directionalLight position={[4, 8, 6]} intensity={1.4} />
      <pointLight position={[-4, 2, -3]} intensity={18} color="#ff6a2b" distance={12} />
      <Sparkles count={70} scale={[16, 8, 16]} size={2.2} speed={0.25} opacity={0.35} color="#ffffff" position={[0, 2, 0]} />
      <group ref={group}>
        <CarModel carId={HERO_CAR.id} config={HERO_CAR.defaults} assembly={assembly} float onStats={onStats} onBuilt={setBuilt} />
        {built && <Labels built={built} />}
      </group>
      <mesh rotation-x={-Math.PI / 2} position-y={-0.01}>
        <circleGeometry args={[7, 64]} />
        <meshBasicMaterial color="#000" transparent opacity={0.35} />
      </mesh>
      <Rig progress={progress} carGroup={group} />
    </>
  );
}

const CHAPTERS = ["Intro", "Parts", "Assembly", "Yours"];
const CH_POS = [0, 0.2, 0.55, 0.94];

export default function HeroStory() {
  const section = useRef<HTMLElement>(null);
  const sticky = useRef<HTMLDivElement>(null);
  const progress = useRef(0);
  const assembly = useRef(0);
  const [stats, setStats] = useState({ parts: 0, meshes: 0, materials: 0 });
  const [chapter, setChapter] = useState(0);
  const [visible, setVisible] = useState(true);
  const pct = useRef<HTMLSpanElement>(null);
  const pct2 = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const reduced = prefersReduced();
    const ctx = gsap.context(() => {
      const chapters = gsap.utils.toArray<HTMLElement>(".chapter");
      gsap.set(chapters.slice(1), { autoAlpha: 0 });
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: section.current,
          start: "top top",
          end: "bottom bottom",
          scrub: reduced ? true : 1,
          onUpdate: (s) => {
            progress.current = s.progress;
            const a = Math.min(1, Math.max(0, (s.progress - 0.2) / 0.62));
            assembly.current = reduced ? 1 : a;
            const c = s.progress < 0.12 ? 0 : s.progress < 0.4 ? 1 : s.progress < 0.83 ? 2 : 3;
            setChapter(c);
            if (pct.current) pct.current.textContent = String(Math.round(a * 100)).padStart(3, "0");
            if (pct2.current) pct2.current.textContent = String(Math.round(s.progress * 100)).padStart(2, "0");
            sticky.current?.style.setProperty("--labels", String(Math.min(1, Math.max(0, (s.progress - 0.08) / 0.07)) * Math.max(0, 1 - a / 0.3)));
          },
        },
      });
      // 0 → 1 timeline length maps to the whole section
      const out = (el: HTMLElement, at: number) => tl.to(el, { autoAlpha: 0, y: -80, filter: "blur(8px)", duration: 0.06 }, at);
      const into = (el: HTMLElement, at: number) => tl.fromTo(el, { autoAlpha: 0, y: 80, filter: "blur(8px)" }, { autoAlpha: 1, y: 0, filter: "blur(0px)", duration: 0.06 }, at);
      out(chapters[0], 0.08);
      into(chapters[1], 0.13);
      out(chapters[1], 0.37);
      into(chapters[2], 0.42);
      out(chapters[2], 0.79);
      into(chapters[3], 0.85);
      tl.to({}, { duration: 0.08 }, 0.92);
      tl.fromTo(".story-word", { xPercent: -42 }, { xPercent: -58, duration: 1 }, 0);
      tl.to(".story-bg", { opacity: 0.6, duration: 0.4 }, 0.3);
    }, section);

    // Hero intro once the loader lifts
    const intro = () => {
      gsap.from(".chapter-0 .split-line > span, .chapter-0 [data-intro]", { yPercent: 110, opacity: 0, duration: 1.4, ease: "expo.out", stagger: 0.08 });
      gsap.from(".story-word", { opacity: 0, y: 120, duration: 2, ease: "expo.out" });
      gsap.fromTo(".story-canvas", { opacity: 0, scale: 0.96 }, { opacity: 1, scale: 1, duration: 1.8, ease: "power2.out" });
    };
    window.addEventListener("carforge:intro", intro, { once: true });
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { rootMargin: "100px" });
    if (section.current) io.observe(section.current);
    return () => {
      ctx.revert();
      io.disconnect();
      window.removeEventListener("carforge:intro", intro);
    };
  }, []);

  const jump = (i: number) => {
    const el = section.current;
    if (!el) return;
    const total = el.offsetHeight - window.innerHeight;
    const y = el.offsetTop + total * CH_POS[i];
    const l = (window as unknown as { __lenis?: { scrollTo: (y: number, o: object) => void } }).__lenis;
    if (l) l.scrollTo(y, { duration: 2 });
    else window.scrollTo({ top: y, behavior: "smooth" });
  };

  void ScrollTrigger;

  return (
    <section id="top" ref={section} className="story" data-nav="dark">
      <div className="story-sticky" ref={sticky}>
        <div className="story-bg" />
        <div className="story-grid" />
        <div className="story-word" aria-hidden>{HERO_CAR.wordmark}</div>
        <div className="story-canvas">
          <Canvas
            dpr={[1, 1.75]}
            frameloop={visible ? "always" : "never"}
            camera={{ position: [7.2, 2.4, 8.6], fov: 30, near: 0.1, far: 60 }}
            gl={{ antialias: true, alpha: true, toneMapping: THREE.ACESFilmicToneMapping }}
          >
            <Suspense fallback={null}>
              <Scene progress={progress} assembly={assembly} onStats={setStats} />
            </Suspense>
          </Canvas>
        </div>

        {/* Chapter 1 */}
        <div className="chapter chapter-0">
          <div className="inner">
            <div className="eyebrow" data-intro style={{ color: "rgba(255,255,255,.65)" }}>CarForge 3D · Real-time configurator</div>
            <h1 className="display h1" style={{ margin: "22px 0 26px" }}>
              <span className="split-line"><span>Build your</span></span>
              <span className="split-line"><span>own <span className="serif" style={{ color: "var(--signal)" }}>legend.</span></span></span>
            </h1>
            <p className="lede" data-intro>
              Explore every part of the Volta V12 in real-time 3D, build your own specification and book a private drive at our showroom.
            </p>
            <div className="hero-actions" data-intro>
              <Magnetic>
                <button className="btn signal" onClick={() => scrollToId("configure")}>
                  Start configuring <span className="arrow"><Arrow size={15} /></span>
                </button>
              </Magnetic>
              <span className="scroll-hint"><span className="mouse" /> Scroll to assemble</span>
            </div>
          </div>
        </div>

        {/* Chapter 2 */}
        <div className="chapter">
          <div className="inner">
            <div className="eyebrow" style={{ color: "var(--signal)" }}>01 — Real-time 3D</div>
            <h2 className="display h2" style={{ margin: "20px 0 22px" }}>
              Every part,<br /><span className="serif">engineered.</span>
            </h2>
            <p className="lede">Body shell, carbon tub, engine, cabin and wheels are separate objects, built in code and lit live in your browser.</p>
            <div className="stat-row">
              <div><div className="n tnum">{stats.parts}</div><div className="l">Parts</div></div>
              <div><div className="n tnum">{stats.meshes}</div><div className="l">Meshes</div></div>
              <div><div className="n tnum">{stats.materials}</div><div className="l">Materials</div></div>
            </div>
          </div>
        </div>

        {/* Chapter 3 */}
        <div className="chapter">
          <div className="inner">
            <div className="eyebrow" style={{ color: "var(--signal)" }}>02 — Assembly</div>
            <h2 className="display h2" style={{ margin: "20px 0 22px" }}>
              Coming<br /><span className="serif">together.</span>
            </h2>
            <p className="lede">Keep scrolling. Each part drops out of the dark and locks into place, millimetre-perfect.</p>
            <div className="stat-row">
              <div><div className="n tnum"><span ref={pct}>000</span><span style={{ fontSize: "0.45em", color: "var(--signal)" }}>%</span></div><div className="l">Assembled</div></div>
            </div>
          </div>
        </div>

        {/* Chapter 4 */}
        <div className="chapter">
          <div className="inner">
            <div className="eyebrow" style={{ color: "var(--signal)" }}>03 — Yours</div>
            <h2 className="display h2" style={{ margin: "20px 0 26px" }}>
              Now, make<br />it <span className="serif" style={{ color: "var(--signal)" }}>yours.</span>
            </h2>
            <div className="hero-actions" style={{ marginTop: 0 }}>
              <Magnetic>
                <button className="btn signal" onClick={() => scrollToId("configure")}>
                  Open the configurator <span className="arrow"><Arrow size={15} /></span>
                </button>
              </Magnetic>
              <button className="btn ghost" style={{ color: "#fff" }} onClick={() => scrollToId("cars")}>Meet the line-up</button>
            </div>
          </div>
        </div>

        <div className="story-progress" aria-label="Story chapters">
          {CHAPTERS.map((c, i) => (
            <button key={c} className={chapter === i ? "on" : ""} onClick={() => jump(i)}>
              {String(i + 1).padStart(2, "0")} {c} <i />
            </button>
          ))}
        </div>
        <div className="story-foot">
          <span>{HERO_CAR.name} · {HERO_CAR.tagline}</span>
          <span><span ref={pct2}>00</span>%</span>
        </div>
      </div>
    </section>
  );
}
