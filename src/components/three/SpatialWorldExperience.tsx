"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, OrbitControls } from "@react-three/drei";
import { EffectComposer, Bloom, Vignette, ToneMapping } from "@react-three/postprocessing";
import { ToneMappingMode } from "postprocessing";
import { ArrowDown, ArrowUpRight, Compass, Eye, Lock, Unlock } from "lucide-react";
import { SITE_INFO } from "@/data/site";
import { useMotion } from "@/components/GlobalMotionProvider";
import { usePrefersReducedMotion, useWebGLSupported } from "@/lib/motion";
import { useDocumentVisible } from "@/lib/performanceEngine";
import { ScenePosterFallback } from "./SceneLoader";
import { SkyAtmosphere } from "./SkyAtmosphere";
import { Tower25Model } from "./Tower25Model";
import {
  ArchitecturalMaterialId,
  LIGHTING_PRESETS,
  LightingPresetId,
} from "./proceduralTextures";

interface StoryChapter {
  index: string;
  scrollTarget: number;
  eyebrow: string;
  title: string;
  body: string;
  showInteriorControls?: boolean;
}

const CHAPTERS: StoryChapter[] = [
  {
    index: "01",
    scrollTarget: 0.0,
    eyebrow: "Welcome to Incredoo · 25-Storey Architectural Landmark",
    title: "Architecture, Interiors & Spatial Worlds.",
    body: "Scroll to ascend this 25-storey concept tower and step directly inside its furnished penthouse residence.",
  },
  {
    index: "02",
    scrollTarget: 0.28,
    eyebrow: "Chapter 02 · Structural Rhythm & Elevation",
    title: "360° Single Point of Contact.",
    body: "From 2D spatial planning and 3D elevation massing to turnkey site supervision across India.",
  },
  {
    index: "03",
    scrollTarget: 0.54,
    eyebrow: "Chapter 03 · Entering Floor 25 Penthouse",
    title: "Crafted Living Spaces in Real Scale.",
    body: "Curtain-wall glazing parts open into a custom-furnished living suite—testing bouclé seating, fluted oak, and backlit marble.",
    showInteriorControls: true,
  },
  {
    index: "04",
    scrollTarget: 0.76,
    eyebrow: "Chapter 04 · Materiality & Cove Lighting",
    title: "Every Finish Evaluated Before Execution.",
    body: "Switch stone, marble, timber, and solar lighting below—or unlock Free Orbit to inspect every detail in 3D.",
    showInteriorControls: true,
  },
  {
    index: "05",
    scrollTarget: 0.96,
    eyebrow: "Chapter 05 · Concept to Built Reality",
    title: "Explore 12 Verified Client Developments.",
    body: "Continue below to explore Incredoo’s residential, township, apartment, and resort portfolio.",
  },
];

function CameraChoreography({
  progressRef,
  freeOrbit,
}: {
  progressRef: React.MutableRefObject<number>;
  freeOrbit: boolean;
}) {
  const { camera } = useThree();
  const smoothedProgress = useRef(0);
  const lookTarget = useMemo(() => new THREE.Vector3(0, 15, 0), []);

  const positionCurve = useMemo(
    () =>
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(29, 12.5, 42),      // 0.00: Full 25-storey tower & plaza vista
        new THREE.Vector3(-15, 22.5, 24),     // 0.25: Vertical ascent along cantilevered floors
        new THREE.Vector3(0.4, 31.55, 6.2),   // 0.50: Penthouse threshold as glass doors slide open
        new THREE.Vector3(3.6, 31.35, 2.4),   // 0.70: Wide diagonal inside penthouse lounge
        new THREE.Vector3(3.4, 31.45, -2.0),  // 0.86: Opposite corner facing bouclé sofa, lamp & chandelier
        new THREE.Vector3(8.5, 34.8, 16.5),   // 1.00: Sky crown exit overlooking horizon
      ]),
    [],
  );

  const lookAtCurve = useMemo(
    () =>
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 14.8, 0),
        new THREE.Vector3(0, 24.5, 0),
        new THREE.Vector3(0, 31.0, -1.6),
        new THREE.Vector3(-0.35, 30.9, -1.1),
        new THREE.Vector3(-0.6, 30.85, 0.3),
        new THREE.Vector3(0, 30.2, 0),
      ]),
    [],
  );

  useFrame(({ frameloop }, delta) => {
    if (freeOrbit) return;
    const t = THREE.MathUtils.clamp(progressRef.current, 0, 1);
    const snap = frameloop === "demand";
    smoothedProgress.current = snap
      ? t
      : THREE.MathUtils.lerp(smoothedProgress.current, t, Math.min(1, delta * 5.5));

    const pos = positionCurve.getPointAt(smoothedProgress.current);
    const target = lookAtCurve.getPointAt(smoothedProgress.current);
    if (snap) {
      camera.position.copy(pos);
      lookTarget.copy(target);
    } else {
      camera.position.lerp(pos, Math.min(1, delta * 8));
      lookTarget.lerp(target, Math.min(1, delta * 8));
    }
    camera.lookAt(lookTarget);
  });

  return null;
}

function SpatialWorldScene({
  progressRef,
  lighting,
  materialId,
  penthouseOpen,
  wireframe,
  freeOrbit,
}: {
  progressRef: React.MutableRefObject<number>;
  lighting: LightingPresetId;
  materialId: ArchitecturalMaterialId;
  penthouseOpen: number;
  wireframe: boolean;
  freeOrbit: boolean;
}) {
  return (
    <>
      <SkyAtmosphere
        lighting={lighting}
        fogNear={55}
        fogFar={175}
        shadowExtent={24}
        shadowFar={130}
        toneMappingManagedByComposer
      />

      <CameraChoreography progressRef={progressRef} freeOrbit={freeOrbit} />

      <Tower25Model
        lighting={lighting}
        materialId={materialId}
        penthouseOpen={penthouseOpen}
        wireframe={wireframe}
      />

      {freeOrbit && (
        <OrbitControls
          target={[0, 30.8, -0.8]}
          enablePan
          minDistance={2.2}
          maxDistance={46}
          maxPolarAngle={Math.PI / 1.9}
        />
      )}

      <Environment
        files={
          lighting === "night" || lighting === "golden"
            ? "/hdr/modern_evening_street_1k.hdr"
            : "/hdr/kloofendal_48d_partly_cloudy_puresky_1k.hdr"
        }
        environmentIntensity={lighting === "night" ? 0.55 : 0.85}
        frames={1}
        resolution={96}
      />

      <EffectComposer multisampling={0}>
        <Bloom intensity={0.36} luminanceThreshold={0.95} luminanceSmoothing={0.22} mipmapBlur />
        <Vignette eskil={false} offset={0.22} darkness={0.38} />
        <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
      </EffectComposer>
    </>
  );
}

const INTERIOR_MATERIAL_OPTIONS: { id: ArchitecturalMaterialId; label: string }[] = [
  { id: "stone", label: "Travertine" },
  { id: "marble", label: "Calacatta" },
  { id: "timber", label: "Smoked Oak" },
  { id: "concrete", label: "Concrete" },
];

const LIGHTING_OPTIONS: { id: LightingPresetId; label: string }[] = [
  { id: "morning", label: "Morning" },
  { id: "afternoon", label: "Afternoon" },
  { id: "golden", label: "Golden Hour" },
  { id: "night", label: "Night" },
];

export function SpatialWorldExperience() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef(0);
  const { scrollTo } = useMotion();

  const [activeChapterIdx, setActiveChapterIdx] = useState(0);
  const [penthouseOpen, setPenthouseOpen] = useState(0);
  const [lighting, setLighting] = useState<LightingPresetId>("golden");
  const [materialId, setMaterialId] = useState<ArchitecturalMaterialId>("stone");
  const [wireframe, setWireframe] = useState(false);
  const [freeOrbit, setFreeOrbit] = useState(false);
  const [inView, setInView] = useState(true);

  const reducedMotion = usePrefersReducedMotion();
  const webglSupported = useWebGLSupported();
  const docVisible = useDocumentVisible();

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { rootMargin: "150px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const updateProgress = () => {
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const totalScrollable = Math.max(1, el.offsetHeight - window.innerHeight);
      const raw = THREE.MathUtils.clamp(-rect.top / totalScrollable, 0, 1);
      progressRef.current = raw;

      // Open penthouse glass curtain wall as camera approaches 0.36..0.52
      const openVal = THREE.MathUtils.smoothstep(raw, 0.35, 0.52);
      setPenthouseOpen((prev) => (Math.abs(prev - openVal) > 0.02 ? openVal : prev));

      // Deterministic chapter index (strictly 1 chapter visible at a time)
      const nextIdx =
        raw < 0.18 ? 0 : raw < 0.42 ? 1 : raw < 0.66 ? 2 : raw < 0.86 ? 3 : 4;
      setActiveChapterIdx((prev) => (prev !== nextIdx ? nextIdx : prev));
    };

    updateProgress();
    window.addEventListener("scroll", updateProgress, { passive: true });
    window.addEventListener("resize", updateProgress, { passive: true });
    return () => {
      window.removeEventListener("scroll", updateProgress);
      window.removeEventListener("resize", updateProgress);
    };
  }, []);

  const jumpToChapter = (chapter: StoryChapter) => {
    const el = sectionRef.current;
    if (!el) return;
    setFreeOrbit(false);
    const totalScrollable = Math.max(1, el.offsetHeight - window.innerHeight);
    const targetY = el.offsetTop + chapter.scrollTarget * totalScrollable;
    scrollTo(targetY, { duration: 1.35 });
  };

  const skipToPortfolio = () => {
    const el = sectionRef.current;
    if (!el) return;
    const targetY = el.offsetTop + el.offsetHeight;
    scrollTo(targetY, { duration: 1.1 });
  };

  const chapter = CHAPTERS[activeChapterIdx];

  return (
    <section
      ref={sectionRef}
      aria-label="Scroll-choreographed 3D architectural and interior journey"
      className="relative h-[440vh] w-full bg-charcoal-900 text-stone-50"
    >
      {/* Sticky Full-Screen 3D World Stage */}
      <div className="sticky top-0 h-screen w-full overflow-hidden">
        {webglSupported ? (
          <Canvas
            shadows
            dpr={[1, 1.5]}
            camera={{ position: [29, 12.5, 42], fov: 42, near: 0.1, far: 260 }}
            gl={{ antialias: true, powerPreference: "high-performance" }}
            frameloop={!inView || !docVisible ? "never" : reducedMotion ? "demand" : "always"}
          >
            <SpatialWorldScene
              progressRef={progressRef}
              lighting={lighting}
              materialId={materialId}
              penthouseOpen={penthouseOpen}
              wireframe={wireframe}
              freeOrbit={freeOrbit}
            />
          </Canvas>
        ) : (
          <ScenePosterFallback
            image="/images/concept/hero-pavilion.jpg"
            caption="Demo Concept Architecture — Static Architectural Fallback"
          />
        )}

        {/* Directional gradient solely for crisp text legibility without hiding the 3D scene */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-charcoal-900/88 via-charcoal-900/15 to-charcoal-900/45"
        />

        {/* Foreground Safe UI Layer (pt-24 clears GlobalNavigation completely) */}
        <div className="pointer-events-none absolute inset-0 z-10 mx-auto flex max-w-[1440px] flex-col justify-end px-6 pb-8 pt-24 md:px-10 md:pb-12">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            {/* Single Active Story Card — Zero overlapping text */}
            <div className="pointer-events-auto w-full max-w-xl border border-stone-50/15 bg-charcoal-900/78 p-6 backdrop-blur-md md:p-7">
              <div className="flex items-center justify-between gap-3">
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-bronze-400">
                  {chapter.eyebrow}
                </p>
                <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-stone-400">
                  {chapter.index} / 05
                </span>
              </div>

              <h1 className="mt-3 font-display text-3xl font-light leading-[1.06] tracking-tight text-stone-50 sm:text-4xl lg:text-[2.85rem]">
                {chapter.title}
              </h1>

              <p className="mt-3 text-sm leading-relaxed text-stone-200 md:text-base">
                {chapter.body}
              </p>

              {/* Contextual Interactive Controls inside Chapter 03 & 04 */}
              {chapter.showInteriorControls && (
                <div className="mt-5 space-y-3 border-t border-stone-50/15 pt-4">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="mr-1 font-mono text-[9px] uppercase tracking-[0.16em] text-stone-400">
                      Finish:
                    </span>
                    {INTERIOR_MATERIAL_OPTIONS.map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setMaterialId(m.id)}
                        className={`border px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.12em] transition ${
                          materialId === m.id
                            ? "border-bronze-400 bg-bronze-500 text-stone-50"
                            : "border-stone-50/20 text-stone-300 hover:border-bronze-400"
                        }`}
                      >
                        {m.label}
                      </button>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="mr-1 font-mono text-[9px] uppercase tracking-[0.16em] text-stone-400">
                        Light:
                      </span>
                      {LIGHTING_OPTIONS.map((l) => (
                        <button
                          key={l.id}
                          type="button"
                          onClick={() => setLighting(l.id)}
                          className={`border px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.12em] transition ${
                            lighting === l.id
                              ? "border-bronze-400 bg-bronze-500 text-stone-50"
                              : "border-stone-50/20 text-stone-300 hover:border-bronze-400"
                          }`}
                        >
                          {l.label}
                        </button>
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={() => setFreeOrbit((v) => !v)}
                      className={`inline-flex items-center gap-1.5 border px-3 py-1 font-mono text-[10px] uppercase tracking-[0.14em] transition ${
                        freeOrbit
                          ? "border-bronze-400 bg-bronze-500 text-stone-50"
                          : "border-stone-50/25 text-stone-200 hover:border-bronze-400"
                      }`}
                    >
                      {freeOrbit ? <Unlock className="h-3 w-3" /> : <Lock className="h-3 w-3" />}
                      <span>{freeOrbit ? "Orbit Active (Drag)" : "Free 3D Orbit"}</span>
                    </button>
                  </div>
                </div>
              )}

              {/* Primary CTAs */}
              <div className="mt-5 flex flex-wrap items-center gap-3">
                <Link
                  href="/contact"
                  className="inline-flex items-center gap-2 bg-bronze-500 px-5 py-3 font-mono text-[11px] uppercase tracking-[0.16em] text-stone-50 transition hover:bg-bronze-400"
                >
                  <span>Schedule a Consultation</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
                <Link
                  href="/projects"
                  className="inline-flex items-center gap-2 border border-stone-50/25 px-4 py-3 font-mono text-[11px] uppercase tracking-[0.16em] text-stone-100 transition hover:border-bronze-400"
                >
                  <span>Explore 12 Projects</span>
                </Link>
              </div>
            </div>

            {/* Right Control Column: Chapter Navigator + Wireframe + Lighting Quick Switch */}
            <div className="pointer-events-auto flex flex-col items-start gap-3 lg:items-end">
              {/* Chapter Jump Pills */}
              <div
                className="flex flex-wrap gap-1.5"
                role="navigation"
                aria-label="3D story chapters"
              >
                {CHAPTERS.map((item, idx) => {
                  const active = idx === activeChapterIdx;
                  return (
                    <button
                      key={item.index}
                      type="button"
                      onClick={() => jumpToChapter(item)}
                      aria-current={active ? "step" : undefined}
                      className={`border px-3 py-2 font-mono text-[10px] uppercase tracking-[0.16em] transition ${
                        active
                          ? "border-bronze-400 bg-bronze-500 text-stone-50"
                          : "border-stone-50/20 bg-charcoal-900/75 text-stone-300 backdrop-blur-sm hover:border-bronze-400 hover:text-stone-50"
                      }`}
                    >
                      {item.index}
                    </button>
                  );
                })}
              </div>

              {/* Utility Row: Wireframe + Lighting + Skip */}
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setWireframe((w) => !w)}
                  className={`inline-flex items-center gap-1.5 border px-3 py-2 font-mono text-[10px] uppercase tracking-[0.14em] backdrop-blur-sm transition ${
                    wireframe
                      ? "border-bronze-400 bg-bronze-500 text-stone-50"
                      : "border-stone-50/20 bg-charcoal-900/75 text-stone-200 hover:border-bronze-400"
                  }`}
                >
                  {wireframe ? <Eye className="h-3.5 w-3.5" /> : <Compass className="h-3.5 w-3.5" />}
                  <span>{wireframe ? "Solid PBR" : "CAD Wireframe"}</span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setLighting((prev) =>
                      prev === "morning"
                        ? "afternoon"
                        : prev === "afternoon"
                          ? "golden"
                          : prev === "golden"
                            ? "night"
                            : "morning",
                    )
                  }
                  className="border border-stone-50/20 bg-charcoal-900/75 px-3 py-2 font-mono text-[10px] uppercase tracking-[0.14em] text-stone-200 backdrop-blur-sm transition hover:border-bronze-400"
                >
                  Light: {LIGHTING_PRESETS[lighting].label}
                </button>

                <button
                  type="button"
                  onClick={skipToPortfolio}
                  className="inline-flex items-center gap-1.5 border border-stone-50/20 bg-charcoal-900/75 px-3 py-2 font-mono text-[10px] uppercase tracking-[0.14em] text-stone-300 backdrop-blur-sm transition hover:border-bronze-400 hover:text-stone-50"
                >
                  <span>Portfolio</span>
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
              </div>

              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-stone-400">
                Concept 25-Storey Tower &amp; Penthouse · “{SITE_INFO.heroCopy.spirit}”
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
