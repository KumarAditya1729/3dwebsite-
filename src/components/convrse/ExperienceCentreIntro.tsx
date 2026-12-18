"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import * as THREE from "three";
import { Volume2, VolumeX } from "lucide-react";
import { EXPERIENCE_STOPS } from "@/data/convrseExperience";
import { isMobileDevice } from "@/lib/performanceEngine";
import {
  HOME_SHOWCASE_ZONES,
  TOWER_FLATS,
  buildRealExperienceWorld,
  type ExperienceWorldHandles,
  type HomeShowcaseZoneId,
  type InteriorLightingMood,
} from "./realArchitecture3d";

const RING_RADIUS = 38;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;
const FLOORS = Array.from({ length: 5 }, (_, i) => 5 - i);

function CircularRingText({ text }: { text: string }) {
  const chars = Array.from(text);
  const step = 360 / chars.length;
  return (
    <div className="xc-loader__text" aria-hidden="true">
      {chars.map((ch, idx) => (
        <span key={idx} style={{ transform: `translateX(-50%) rotate(${idx * step}deg)` }}>
          {ch === " " ? "\u00a0" : ch}
        </span>
      ))}
    </div>
  );
}

export function ExperienceCentreIntro({
  onComplete,
}: {
  onComplete: () => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fillRef = useRef<HTMLSpanElement>(null);
  const ringRef = useRef<SVGCircleElement>(null);
  const pctRef = useRef<HTMLDivElement>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const masterGainRef = useRef<GainNode | null>(null);
  const worldRef = useRef<ExperienceWorldHandles | null>(null);

  const [ready, setReady] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [fastLeave, setFastLeave] = useState(false);
  const [stopIdx, setStopIdx] = useState(0);
  const [selectedFloor, setSelectedFloor] = useState<number>(3);
  const [selectedFlatSuffix, setSelectedFlatSuffix] = useState<string>("02");
  const [homeZone, setHomeZone] = useState<HomeShowcaseZoneId>("overview");
  const [lightingMood, setLightingMood] = useState<InteriorLightingMood>("dusk");
  const [soundOn, setSoundOn] = useState(false);
  const [autoplay, setAutoplay] = useState(true);

  const stopIdxRef = useRef(0);
  const homeZoneRef = useRef<HomeShowcaseZoneId>("overview");
  const leavingRef = useRef(false);
  const pointerRef = useRef({ x: 0, y: 0 });
  const totalProgressRef = useRef(0);

  const finishExperience = useCallback(
    (fast = false) => {
      if (leavingRef.current) return;
      leavingRef.current = true;
      setFastLeave(fast);
      setLeaving(true);
      if (audioCtxRef.current && masterGainRef.current) {
        masterGainRef.current.gain.setTargetAtTime(0, audioCtxRef.current.currentTime, 0.25);
      }
      window.setTimeout(() => {
        if (audioCtxRef.current) {
          audioCtxRef.current.close().catch(() => {});
          audioCtxRef.current = null;
        }
        onComplete();
      }, fast ? 550 : 1200);
    },
    [onComplete],
  );

  useEffect(() => {
    const html = document.documentElement;
    html.style.overflow = "hidden";
    return () => {
      html.style.overflow = "";
    };
  }, []);

  useEffect(() => {
    worldRef.current?.setSelectedFlat(selectedFloor, selectedFlatSuffix);
  }, [selectedFloor, selectedFlatSuffix]);

  const enterSelectedFlat = useCallback(
    (floorNum: number, flatSuffix: string) => {
      setAutoplay(false);
      setSelectedFloor(floorNum);
      setSelectedFlatSuffix(flatSuffix);
      setHomeZone("overview");
      const exploreIdx = EXPERIENCE_STOPS.findIndex((s) => s.id === "explore");
      if (exploreIdx >= 0) {
        stopIdxRef.current = exploreIdx;
        setStopIdx(exploreIdx);
      }
    },
    [],
  );

  useEffect(() => {
    homeZoneRef.current = homeZone;
  }, [homeZone]);

  useEffect(() => {
    worldRef.current?.setInteriorLightingMood(lightingMood);
  }, [lightingMood]);

  const toggleSound = useCallback(() => {
    setSoundOn((prev) => {
      const next = !prev;
      try {
        if (next) {
          if (!audioCtxRef.current) {
            const Ctx =
              window.AudioContext ||
              (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
            const ctx = new Ctx();
            const master = ctx.createGain();
            master.gain.value = 0;
            master.connect(ctx.destination);

            [55, 110.4, 165.2].forEach((freq, i) => {
              const osc = ctx.createOscillator();
              osc.type = i === 0 ? "sine" : "triangle";
              osc.frequency.value = freq;
              const g = ctx.createGain();
              g.gain.value = i === 0 ? 0.05 : 0.015;
              osc.connect(g).connect(master);
              osc.start();
            });

            audioCtxRef.current = ctx;
            masterGainRef.current = master;
          }
          audioCtxRef.current.resume().catch(() => {});
          masterGainRef.current?.gain.setTargetAtTime(0.45, audioCtxRef.current.currentTime, 0.4);
        } else if (audioCtxRef.current && masterGainRef.current) {
          masterGainRef.current.gain.setTargetAtTime(0, audioCtxRef.current.currentTime, 0.35);
        }
      } catch {
        // ignore audio restriction
      }
      return next;
    });
  }, []);

  useEffect(() => {
    if (!ready || !autoplay || leaving) return;
    const current = EXPERIENCE_STOPS[stopIdx];
    const timer = window.setTimeout(() => {
      if (stopIdx < EXPERIENCE_STOPS.length - 1) {
        const next = stopIdx + 1;
        stopIdxRef.current = next;
        setStopIdx(next);
      } else {
        finishExperience(false);
      }
    }, current.dwellMs);
    return () => window.clearTimeout(timer);
  }, [ready, autoplay, leaving, stopIdx, finishExperience]);

  useEffect(() => {
    if (!ready) return;
    const current = EXPERIENCE_STOPS[stopIdx];
    const started = performance.now();
    let raf = 0;

    const tick = (now: number) => {
      const elapsed = now - started;
      const localProgress = autoplay ? Math.min(1, elapsed / current.dwellMs) : 1;
      if (fillRef.current) {
        fillRef.current.style.transform = `scaleX(${localProgress})`;
      }
      const overall = Math.min(1, (stopIdx + localProgress) / EXPERIENCE_STOPS.length);
      totalProgressRef.current = Math.max(totalProgressRef.current, overall);
      const pct = totalProgressRef.current;

      if (ringRef.current) {
        ringRef.current.style.strokeDashoffset = String(RING_CIRCUMFERENCE * (1 - pct));
      }
      if (pctRef.current) {
        pctRef.current.textContent = `${Math.floor(pct * 100)}%`;
      }
      if (localProgress < 1) {
        raf = requestAnimationFrame(tick);
      }
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [ready, stopIdx, autoplay]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        finishExperience(true);
      } else if (e.key === "ArrowRight" || e.key === "PageDown") {
        setAutoplay(false);
        if (stopIdxRef.current < EXPERIENCE_STOPS.length - 1) {
          const next = stopIdxRef.current + 1;
          stopIdxRef.current = next;
          setStopIdx(next);
        } else {
          finishExperience(true);
        }
      } else if (e.key === "ArrowLeft" || e.key === "PageUp") {
        setAutoplay(false);
        if (stopIdxRef.current > 0) {
          const prev = stopIdxRef.current - 1;
          stopIdxRef.current = prev;
          setStopIdx(prev);
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [finishExperience]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const mobile = isMobileDevice();
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: !mobile,
        powerPreference: "high-performance",
      });
    } catch {
      const id = requestAnimationFrame(() => finishExperience(true));
      return () => cancelAnimationFrame(id);
    }

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, mobile ? 1.0 : 1.1));
    renderer.setSize(window.innerWidth, window.innerHeight);

    const scene = new THREE.Scene();
    const world = buildRealExperienceWorld(scene, renderer, "intro");
    worldRef.current = world;
    world.cutawayTower.setActiveFloor(3);
    renderer.shadowMap.autoUpdate = false;
    renderer.shadowMap.needsUpdate = !mobile;

    const getResponsiveFov = (aspect: number) =>
      aspect < 1.25 ? Math.min(72, 46 + (1.25 - aspect) * 32) : 46;

    const initialAspect = window.innerWidth / window.innerHeight;
    const camera = new THREE.PerspectiveCamera(
      getResponsiveFov(initialAspect),
      initialAspect,
      0.1,
      280,
    );
    const first = EXPERIENCE_STOPS[0];
    camera.position.set(...first.cameraPos);
    const currentLook = new THREE.Vector3(...first.cameraTarget);
    camera.lookAt(currentLook);
    renderer.compile(scene, camera);

    const onPointerMove = (e: PointerEvent) => {
      pointerRef.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointerRef.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    const onResize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      if (w <= 0 || h <= 0) return;
      const aspect = w / h;
      camera.aspect = aspect;
      camera.fov = getResponsiveFov(aspect);
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", onResize);

    let rafId = 0;
    let contextLost = false;
    let disposed = false;
    const desiredPos = new THREE.Vector3(...first.cameraPos);
    const desiredTarget = new THREE.Vector3(...first.cameraTarget);
    const startTime = performance.now();
    let lastTime = startTime;
    let markedReady = false;
    let frameTick = 0;

    const animate = (now: number) => {
      rafId = 0;
      if (disposed || contextLost || document.hidden) return;

      const dt = Math.min(0.05, (now - lastTime) / 1000);
      const elapsedSec = (now - startTime) / 1000;
      lastTime = now;
      frameTick++;

      const activeStop = EXPERIENCE_STOPS[stopIdxRef.current] ?? EXPERIENCE_STOPS[0];
      const parallaxX = reducedMotion || mobile ? 0 : pointerRef.current.x * 0.42;
      const parallaxY = reducedMotion || mobile ? 0 : -pointerRef.current.y * 0.22;

      if (leavingRef.current) {
        desiredPos.set(9, 2.1, -67);
        desiredTarget.set(22, 2.1, -67);
      } else if (activeStop.id === "explore") {
        const zone =
          HOME_SHOWCASE_ZONES.find((z) => z.id === homeZoneRef.current) ?? HOME_SHOWCASE_ZONES[0];
        desiredPos.set(
          zone.camOffset[0] + parallaxX * 0.7,
          zone.camOffset[1] + parallaxY * 0.5,
          world.zInterior + zone.camOffset[2],
        );
        desiredTarget.set(
          zone.targetOffset[0],
          zone.targetOffset[1],
          world.zInterior + zone.targetOffset[2],
        );
      } else {
        desiredPos.set(
          activeStop.cameraPos[0] + parallaxX,
          activeStop.cameraPos[1] + parallaxY,
          activeStop.cameraPos[2],
        );
        desiredTarget.set(...activeStop.cameraTarget);
      }

      const damp = 1 - Math.exp(-3.4 * dt);
      camera.position.lerp(desiredPos, damp);
      if (activeStop.id === "explore" && camera.position.z < world.zInterior + 5.1) {
        const resolvedCam = world.navigation.collisionWorld.resolveCameraPosition(
          camera.position.x,
          camera.position.y,
          camera.position.z,
          0.3,
          0.9,
          0.25,
        );
        camera.position.set(resolvedCam.x, resolvedCam.y, resolvedCam.z);
      }
      currentLook.lerp(desiredTarget, damp);
      camera.lookAt(currentLook);

      world.update(elapsedSec, dt, reducedMotion, camera.position);
      if (!reducedMotion) {
        world.modelPlinthGroup.rotation.y += dt * 0.1;
      }
      if (!mobile && frameTick % 16 === 0) {
        renderer.shadowMap.needsUpdate = true;
      }

      renderer.render(scene, camera);
      if (!markedReady) {
        markedReady = true;
        setReady(true);
      }
      rafId = requestAnimationFrame(animate);
    };

    const scheduleFrame = () => {
      if (!rafId && !disposed && !contextLost && !document.hidden) {
        lastTime = performance.now();
        rafId = requestAnimationFrame(animate);
      }
    };

    const onVisibility = () => {
      if (document.hidden) {
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
      } else {
        scheduleFrame();
      }
    };
    document.addEventListener("visibilitychange", onVisibility);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      contextLost = true;
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
      finishExperience(true);
    };
    canvas.addEventListener("webglcontextlost", onContextLost);

    scheduleFrame();

    return () => {
      disposed = true;
      if (rafId) cancelAnimationFrame(rafId);
      document.removeEventListener("visibilitychange", onVisibility);
      canvas.removeEventListener("webglcontextlost", onContextLost);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("resize", onResize);
      world.dispose();
      worldRef.current = null;
      renderer.dispose();
      renderer.forceContextLoss();
    };
  }, [finishExperience]);

  const activeStop = EXPERIENCE_STOPS[stopIdx] ?? EXPERIENCE_STOPS[0];
  const loadingRingText = `LOADING • ${activeStop.title.toUpperCase()} • `.repeat(2);
  const showFloorPanel = activeStop.id === "model";
  const showHomePanel = activeStop.id === "explore";
  const activeHomeZone =
    HOME_SHOWCASE_ZONES.find((z) => z.id === homeZone) ?? HOME_SHOWCASE_ZONES[0];
  const activeFlatMeta =
    TOWER_FLATS.find((f) => f.unitSuffix === selectedFlatSuffix) ?? TOWER_FLATS[0];
  const activeFlatCode = `${String(selectedFloor).padStart(2, "0")}${activeFlatMeta.unitSuffix}`;

  return (
    <div
      className={`xc${leaving ? " xc--leaving" : ""}${fastLeave ? " xc--leaving-fast" : ""}`}
      role="region"
      aria-label="Incredoo 3D Experience Centre"
    >
      <canvas ref={canvasRef} className="xc-canvas" />

      {ready && (
        <div className="xc-chrome">
          <header className="xc-top">
            <p className="xc-mark">
              <span className="font-semibold tracking-[0.26em] text-[#eaf6ff]">INCREDOO</span>
              <span className="xc-mark__sep" aria-hidden="true" />
              <span>Experience Centre</span>
            </p>
            <div className="xc-top__actions">
              <button
                type="button"
                className="xc-link xc-link--icon"
                onClick={toggleSound}
                aria-label={soundOn ? "Mute ambient audio" : "Enable ambient audio"}
              >
                {soundOn ? <Volume2 /> : <VolumeX />}
                <span>{soundOn ? "Audio On" : "Audio"}</span>
              </button>
              <button
                type="button"
                className="xc-link xc-link--next"
                onClick={() => finishExperience(true)}
              >
                Enter website →
              </button>
            </div>
          </header>

          {showFloorPanel && (
            <aside
              className="pointer-events-auto absolute bottom-24 left-3 right-3 z-30 max-h-[30vh] overflow-y-auto rounded-xl border border-[#62d6ff]/30 bg-[#08101c]/88 p-3 backdrop-blur-md sm:bottom-auto sm:left-auto sm:right-8 sm:top-20 sm:max-h-[68vh] sm:w-[290px] sm:p-4"
              aria-label="Building Floor & Flat Selector"
            >
              <p className="text-[10px] uppercase tracking-[0.24em] text-[#62d6ff]">
                Inside the Building
              </p>
              <p className="mt-1 text-sm font-medium text-white">
                Floor {String(selectedFloor).padStart(2, "0")} · Select Any Flat
              </p>
              <p className="mt-0.5 text-xs text-[#c8e4f5]/70">
                Pick a floor to split the building open, then click any flat to enter inside.
              </p>

              <div className="mt-3 grid grid-cols-5 gap-1.5">
                {FLOORS.map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => {
                      setAutoplay(false);
                      setSelectedFloor(f);
                    }}
                    className={`rounded border py-1.5 text-[11px] transition ${
                      selectedFloor === f
                        ? "border-[#62d6ff] bg-[#62d6ff]/25 text-white"
                        : "border-white/15 text-white/70 hover:border-[#62d6ff]/50"
                    }`}
                  >
                    {String(f).padStart(2, "0")}
                  </button>
                ))}
              </div>

              <div className="mt-3 border-t border-white/10 pt-2.5">
                <p className="text-[10px] uppercase tracking-[0.2em] text-white/60">
                  Flats on Floor {String(selectedFloor).padStart(2, "0")}
                </p>
                <div className="mt-1.5 grid grid-cols-2 gap-1.5">
                  {TOWER_FLATS.map((flat) => {
                    const code = `${String(selectedFloor).padStart(2, "0")}${flat.unitSuffix}`;
                    const isSel = selectedFlatSuffix === flat.unitSuffix;
                    return (
                      <button
                        key={flat.unitSuffix}
                        type="button"
                        onClick={() => enterSelectedFlat(selectedFloor, flat.unitSuffix)}
                        className={`rounded-lg border p-2 text-left transition ${
                          isSel
                            ? "border-[#62d6ff] bg-[#62d6ff]/20 text-white"
                            : "border-white/15 bg-white/[0.03] text-white/80 hover:border-[#62d6ff]/60"
                        }`}
                      >
                        <span className="block text-xs font-semibold text-[#62d6ff]">
                          Flat {code}
                        </span>
                        <span className="block text-[10px] text-white/85">{flat.type}</span>
                        <span className="block text-[9px] text-white/55">
                          {flat.areaSqFt.toLocaleString()} sq.ft.
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mt-3 flex gap-2">
                <button
                  type="button"
                  onClick={() => enterSelectedFlat(selectedFloor, selectedFlatSuffix)}
                  className="inline-flex flex-1 items-center justify-center rounded-lg bg-[#62d6ff] px-3 py-2 text-xs font-medium text-[#02101d] transition hover:bg-[#86e3ff]"
                >
                  Enter Flat {activeFlatCode} →
                </button>
                <Link
                  href="/showroom"
                  className="inline-flex items-center justify-center rounded-lg border border-white/25 px-2.5 py-2 text-[11px] text-white transition hover:border-[#62d6ff]"
                >
                  50-Fl
                </Link>
              </div>
            </aside>
          )}

          {showHomePanel && (
            <aside
              className="pointer-events-auto absolute bottom-24 left-3 right-3 z-30 max-h-[28vh] overflow-y-auto rounded-xl border border-[#62d6ff]/30 bg-[#08101c]/88 p-3 backdrop-blur-md sm:bottom-auto sm:left-auto sm:right-8 sm:top-20 sm:max-h-[68vh] sm:w-[300px] sm:p-4"
              aria-label="Home Interior & Architecture Showcase"
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-[10px] uppercase tracking-[0.24em] text-[#62d6ff]">
                  Flat {activeFlatCode} · Floor {String(selectedFloor).padStart(2, "0")}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setAutoplay(false);
                    const modelIdx = EXPERIENCE_STOPS.findIndex((s) => s.id === "model");
                    if (modelIdx >= 0) {
                      stopIdxRef.current = modelIdx;
                      setStopIdx(modelIdx);
                    }
                  }}
                  className="text-[10px] uppercase tracking-wider text-white/65 hover:text-[#62d6ff]"
                >
                  ← Tower
                </button>
              </div>
              <p className="mt-1 text-sm font-medium text-white">
                {activeFlatMeta.type} · {activeHomeZone.label}
              </p>
              <p className="mt-0.5 text-xs leading-relaxed text-[#c8e4f5]/75">
                {activeHomeZone.spec}
              </p>

              {/* Quick Switcher to Enter Any Other Floor or Flat */}
              <div className="mt-2.5 flex items-center gap-1.5 border-t border-white/10 pt-2.5">
                <label className="flex-1 text-[10px] text-white/60">
                  Floor
                  <select
                    value={selectedFloor}
                    onChange={(e) => {
                      setAutoplay(false);
                      setSelectedFloor(Number(e.target.value));
                    }}
                    className="mt-0.5 block w-full rounded border border-white/20 bg-[#0b1524] px-2 py-1 text-xs text-white"
                  >
                    {FLOORS.map((f) => (
                      <option key={f} value={f}>
                        Floor {String(f).padStart(2, "0")}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="flex-1 text-[10px] text-white/60">
                  Flat
                  <select
                    value={selectedFlatSuffix}
                    onChange={(e) => {
                      setAutoplay(false);
                      setSelectedFlatSuffix(e.target.value);
                    }}
                    className="mt-0.5 block w-full rounded border border-white/20 bg-[#0b1524] px-2 py-1 text-xs text-white"
                  >
                    {TOWER_FLATS.map((fl) => (
                      <option key={fl.unitSuffix} value={fl.unitSuffix}>
                        Flat {String(selectedFloor).padStart(2, "0")}
                        {fl.unitSuffix}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="mt-3 grid grid-cols-2 gap-1.5">
                {HOME_SHOWCASE_ZONES.map((zone) => (
                  <button
                    key={zone.id}
                    type="button"
                    onClick={() => {
                      setAutoplay(false);
                      setHomeZone(zone.id);
                    }}
                    className={`rounded-lg border px-2.5 py-1.5 text-left text-[11px] transition ${
                      homeZone === zone.id
                        ? "border-[#62d6ff] bg-[#62d6ff]/25 text-white"
                        : "border-white/15 text-white/75 hover:border-[#62d6ff]/50"
                    }`}
                  >
                    {zone.label}
                  </button>
                ))}
              </div>

              <div className="mt-3 border-t border-white/10 pt-2.5">
                <p className="text-[10px] uppercase tracking-[0.2em] text-white/55">
                  Lighting Mood
                </p>
                <div className="mt-1.5 grid grid-cols-3 gap-1">
                  {(["dusk", "day", "night"] as const).map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => {
                        setAutoplay(false);
                        setLightingMood(m);
                      }}
                      className={`rounded border py-1 text-[10px] uppercase tracking-wider transition ${
                        lightingMood === m
                          ? "border-[#ffdca8] bg-[#ffdca8]/20 text-[#ffe9c4]"
                          : "border-white/15 text-white/65 hover:border-white/35"
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-3 flex gap-2">
                <Link
                  href="/interiors"
                  className="inline-flex flex-1 items-center justify-center rounded-lg border border-white/25 px-2.5 py-2 text-[11px] text-white transition hover:border-[#62d6ff]"
                >
                  Interiors →
                </Link>
                <Link
                  href="/showroom"
                  className="inline-flex flex-1 items-center justify-center rounded-lg bg-[#62d6ff] px-2.5 py-2 text-[11px] font-medium text-[#02101d] transition hover:bg-[#86e3ff]"
                >
                  3D Tower →
                </Link>
              </div>
            </aside>
          )}

          <footer className="xc-bottom">
            <div className="xc-bottom__left">
              <p className="xc-caption xc-caption--in" aria-live="polite" key={activeStop.id}>
                <span className="xc-caption__num">{activeStop.number}</span>
                <span className="xc-caption__label">{activeStop.label}</span>
                <span className="xc-caption__text">{activeStop.caption}</span>
              </p>

              <nav className="xc-progress" aria-label="Experience Centre journey">
                <div className="xc-loader" style={{ width: 120, height: 120 }} aria-hidden="true">
                  <CircularRingText text={loadingRingText} />
                  <svg width="120" height="120" viewBox="0 0 120 120" className="xc-loader__ring">
                    <circle cx="60" cy="60" r={RING_RADIUS} className="xc-loader__track" />
                    <circle
                      ref={ringRef}
                      cx="60"
                      cy="60"
                      r={RING_RADIUS}
                      className="xc-loader__arc"
                      strokeDasharray={RING_CIRCUMFERENCE}
                      strokeDashoffset={RING_CIRCUMFERENCE}
                    />
                  </svg>
                  <div className="xc-loader__core" ref={pctRef}>
                    0%
                  </div>
                </div>

                <ol>
                  {EXPERIENCE_STOPS.map((stop, idx) => {
                    const state = idx === stopIdx ? "current" : idx < stopIdx ? "past" : "ahead";
                    return (
                      <li key={stop.id} className={`xc-progress__stop xc-progress__stop--${state}`}>
                        <button
                          type="button"
                          aria-current={state === "current" ? "step" : undefined}
                          onClick={() => {
                            setAutoplay(false);
                            stopIdxRef.current = idx;
                            setStopIdx(idx);
                          }}
                        >
                          <span
                            className="xc-progress__fill"
                            ref={state === "current" ? fillRef : undefined}
                            aria-hidden="true"
                          />
                          <span className="xc-progress__num">{stop.number}</span>
                          <span className="xc-progress__label">{stop.title}</span>
                        </button>
                      </li>
                    );
                  })}
                </ol>
              </nav>
            </div>

            <div className="xc-nav">
              <button
                type="button"
                className="xc-link"
                disabled={stopIdx === 0}
                onClick={() => {
                  setAutoplay(false);
                  const prev = Math.max(0, stopIdx - 1);
                  stopIdxRef.current = prev;
                  setStopIdx(prev);
                }}
              >
                ← Back
              </button>
              <button
                type="button"
                className="xc-link xc-link--next"
                onClick={() => {
                  setAutoplay(false);
                  if (stopIdx < EXPERIENCE_STOPS.length - 1) {
                    const next = stopIdx + 1;
                    stopIdxRef.current = next;
                    setStopIdx(next);
                  } else {
                    finishExperience(true);
                  }
                }}
              >
                {stopIdx < EXPERIENCE_STOPS.length - 1
                  ? `${EXPERIENCE_STOPS[stopIdx + 1].label} →`
                  : "Enter website →"}
              </button>
            </div>
          </footer>
        </div>
      )}

      <div className={`xc__veil${ready ? "" : " xc__veil--up"}`} aria-hidden={ready}>
        {!ready && <p className="xc__loading">Preparing the Experience Centre</p>}
      </div>
    </div>
  );
}
