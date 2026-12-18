"use client";

import {
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
  forwardRef,
} from "react";
import Link from "next/link";
import Image from "next/image";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import gsap from "gsap";
import {
  DEFAULT_TEXT_TIMING,
  SCROLL_PACE,
  SCROLL_SEQUENCE,
  computeCumulative,
  type TextTiming,
} from "@/data/convrseExperience";
import { PROJECTS } from "@/data/projects";
import { isMobileDevice } from "@/lib/performanceEngine";
import { goToNavLink } from "./ConvrseNav";
import {
  MEETING_ROOM_CAMERAS,
  MEETING_ROOM_SLIDES,
  type MeetingRoomCameraId,
} from "./meetingRoom3d";
import {
  HOME_SHOWCASE_ZONES,
  TOWER_FLATS,
  buildRealExperienceWorld,
  type ExperienceWorldHandles,
  type HomeShowcaseZoneId,
  type InteriorLightingMood,
} from "./realArchitecture3d";

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const smoothstep = (a: number, b: number, x: number) => {
  if (a === b) return x < a ? 0 : 1;
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};

function computePanelAlpha(t: number, timing: TextTiming = DEFAULT_TEXT_TIMING) {
  const { enterStart, enterEnd, exitStart, exitEnd } = timing;
  if (t <= enterStart) return 0;
  if (t < enterEnd) return smoothstep(enterStart, enterEnd, t);
  if (t <= exitStart) return 1;
  if (t < exitEnd) return 1 - smoothstep(exitStart, exitEnd, t);
  return 0;
}

function computeWordAlpha(t: number, timing: TextTiming, idx: number, total: number) {
  const { enterStart, enterEnd, exitStart, exitEnd } = timing;
  const span = Math.max(enterEnd - enterStart, 1e-4);
  const stagger = 0.3 * span;
  const start = total > 1 ? enterStart + (stagger * idx) / (total - 1) : enterStart;
  const end = start + (span - stagger);
  if (t <= start) return 0;
  if (t < end) return smoothstep(start, end, t);
  if (t <= exitStart) return 1;
  if (t < exitEnd) return 1 - smoothstep(exitStart, exitEnd, t);
  return 0;
}

function applyPanelStyle(el: HTMLElement | null, alpha: number) {
  if (!el) return;
  el.style.opacity = String(alpha);
  el.style.transform = `translate3d(0, ${(1 - alpha) * 16}px, 0)`;
}

function applyWordStyle(el: HTMLElement | null, alpha: number) {
  if (!el) return;
  el.style.opacity = String(alpha);
  el.style.transform = `translate3d(0, ${(1 - alpha) * 18}px, 0)`;
}

function AccentHeadingWords({
  text,
  accent,
  wordRef,
}: {
  text: string;
  accent?: string;
  wordRef: (idx: number, el: HTMLSpanElement | null) => void;
}) {
  const tokens = useMemo(() => [...text.matchAll(/(\S+)(\s?)/g)], [text]);
  const normalize = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}’']/gu, "");
  const accentSet = useMemo(
    () => new Set((accent ?? "").split(" ").map(normalize).filter(Boolean)),
    [accent],
  );

  return (
    <>
      {tokens.map(([, word, space], idx) => (
        <span key={idx}>
          <span
            ref={(el) => wordRef(idx, el)}
            className={accentSet.has(normalize(word)) ? "inline-block type-accent" : "inline-block"}
          >
            {word}
          </span>
          {space === "\n" ? <br /> : idx < tokens.length - 1 ? " " : ""}
        </span>
      ))}
    </>
  );
}

/* ── Signature Circular Iris Headset Portal (Chapter 07-08, matches convrse.ai) ── */
const IrisPortal = forwardRef<{ update: (progress: number | null) => void }>(
  function IrisPortal(_, ref) {
    const outerRef = useRef<HTMLDivElement>(null);
    const cardRef = useRef<HTMLDivElement>(null);
    const scrollerRef = useRef<HTMLDivElement>(null);
    const trackRef = useRef<HTMLDivElement>(null);
    const maxOffsetRef = useRef(0);

    useEffect(() => {
      const scroller = scrollerRef.current;
      const track = trackRef.current;
      if (!scroller || !track) return;
      const recalc = () => {
        maxOffsetRef.current = Math.max(0, track.scrollHeight - scroller.clientHeight);
      };
      recalc();
      const ro = new ResizeObserver(recalc);
      ro.observe(scroller);
      ro.observe(track);
      return () => ro.disconnect();
    }, []);

    useImperativeHandle(
      ref,
      () => ({
        update(progress: number | null) {
          const outer = outerRef.current;
          const card = cardRef.current;
          const track = trackRef.current;
          if (!outer || !card || !track) return;
          if (progress === null) {
            if (outer.style.visibility !== "hidden") outer.style.visibility = "hidden";
            return;
          }
          outer.style.visibility = "visible";

          const open = smoothstep(0.0, 0.24, progress);
          const close = smoothstep(0.84, 1.0, progress);
          const cx = outer.clientWidth * 0.5;
          const cy = outer.clientHeight * 0.5;
          const maxR = Math.hypot(cx, cy);
          const radius = 24 + (maxR - 24) * open;

          outer.style.clipPath = `circle(${radius.toFixed(1)}px at ${cx.toFixed(1)}px ${cy.toFixed(1)}px)`;
          outer.style.opacity = String(1 - close);

          const cardIn = smoothstep(0.02, 0.28, progress);
          card.style.opacity = String(0.55 + 0.45 * cardIn);
          card.style.transform = `translateY(${((1 - cardIn) * 40).toFixed(1)}px) scale(${(
            0.94 +
            0.06 * cardIn +
            0.12 * close
          ).toFixed(4)})`;
          card.style.pointerEvents = cardIn > 0.6 && close < 0.4 ? "auto" : "none";

          const scrollFrac = smoothstep(0.22, 0.84, progress);
          track.style.transform = `translate3d(0, ${(-scrollFrac * maxOffsetRef.current).toFixed(1)}px, 0)`;
        },
      }),
      [],
    );

    const showcaseProjects = PROJECTS.slice(0, 6);

    return (
      <div
        ref={outerRef}
        className="absolute inset-0 z-[15] flex flex-col items-center justify-center gap-4 px-4"
        style={{
          visibility: "hidden",
          background:
            "radial-gradient(ellipse at 50% 45%, #0b2236 0%, #04101c 55%, #01060c 100%)",
          willChange: "clip-path, opacity",
        }}
      >
        <div
          ref={cardRef}
          className="flex w-[min(1120px,92vw)] flex-col overflow-hidden rounded-2xl border border-[#62d6ff]/35 bg-[#0a0f16]"
          style={{
            height: "min(78vh, 760px)",
            boxShadow:
              "0 0 0 1px rgba(98,214,255,.08), 0 0 60px rgba(98,214,255,.22), 0 30px 80px rgba(0,0,0,.6)",
            willChange: "transform, opacity",
          }}
        >
          <div className="flex h-9 shrink-0 items-center gap-3 border-b border-white/10 bg-[#0d141d] px-3.5 sm:h-10">
            <div className="flex gap-1.5" aria-hidden="true">
              <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
              <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
              <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
            </div>
            <div className="mx-auto flex h-6 min-w-0 max-w-[60%] flex-1 items-center justify-center rounded-md bg-white/[0.06] px-3 text-xs tracking-wide text-white/60">
              incredoo.ai / xr-vr
            </div>
            <Link
              href="/xr-vr"
              className="shrink-0 text-xs uppercase tracking-[0.14em] text-[#62d6ff] transition-opacity hover:opacity-80"
            >
              Open ↗
            </Link>
          </div>

          <div
            ref={scrollerRef}
            className="relative min-h-0 flex-1 overflow-hidden bg-[#05080f] p-5 sm:p-8"
          >
            <div ref={trackRef} style={{ willChange: "transform" }} className="space-y-8">
              <div className="border-b border-white/10 pb-6">
                <p className="text-[11px] uppercase tracking-[0.26em] text-[#62d6ff]">
                  Incredoo Virtual Reality Suite
                </p>
                <h3 className="mt-2 text-2xl font-light text-white sm:text-3xl">
                  Walk inside every residence before construction begins.
                </h3>
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                {showcaseProjects.map((project) => (
                  <Link
                    key={project.slug}
                    href={`/projects/${project.slug}`}
                    className="group overflow-hidden rounded-xl border border-white/10 bg-white/[0.03] transition hover:border-[#62d6ff]/40"
                  >
                    <div className="relative aspect-[16/10] w-full overflow-hidden">
                      <Image
                        src={project.image}
                        alt={project.title}
                        fill
                        sizes="(max-width: 768px) 90vw, 45vw"
                        className="object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#05080f] via-transparent to-transparent" />
                    </div>
                    <div className="p-4">
                      <p className="text-[10px] uppercase tracking-[0.22em] text-[#62d6ff]">
                        {project.listingLabel} · {project.location}
                      </p>
                      <p className="mt-1 text-base font-medium text-white">{project.title}</p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>

        <span className="text-xs uppercase tracking-[0.24em] text-[#62d6ff]/70">
          Seen through the headset — incredoo.ai
        </span>
      </div>
    );
  },
);

const HEADLINE_CLS =
  "max-w-[22ch] text-balance text-2xl leading-[1.02] tracking-[-0.02em] text-neutral-300 sm:max-w-[40ch] lg:max-w-[48ch]";

const TITLE_WORD_COUNTS = SCROLL_SEQUENCE.map((c) => c.title.split(/\s+/).filter(Boolean).length);
const BEAT_WORD_COUNTS = SCROLL_SEQUENCE.map((c) =>
  (c.beats ?? []).map((b) => b.text.split(/\s+/).filter(Boolean).length),
);

export function ScrollSequence({ active = true }: { active?: boolean }) {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const irisRef = useRef<{ update: (progress: number | null) => void }>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const wordRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const beatPanelRefs = useRef<(HTMLDivElement | null)[]>([]);
  const beatWordRefs = useRef<(HTMLSpanElement | null)[][]>([]);

  const cumulative = useMemo(() => computeCumulative(SCROLL_SEQUENCE), []);
  const totalScrollLength = cumulative[cumulative.length - 1];
  const containerHeight = Math.round(totalScrollLength * SCROLL_PACE * 900);
  const [contextLost, setContextLost] = useState(false);
  const resumeLoopRef = useRef<(() => void) | null>(null);
  const activePropRef = useRef(active);
  useEffect(() => {
    activePropRef.current = active;
    if (active) {
      resumeLoopRef.current?.();
    }
  }, [active]);

  const [activeIdx, setActiveIdx] = useState(0);
  const [selectedFloor, setSelectedFloor] = useState(3);
  const [selectedFlatSuffix, setSelectedFlatSuffix] = useState("02");
  const [flatDrawerOpen, setFlatDrawerOpen] = useState(false);
  const [zoneOverride, setZoneOverride] = useState<HomeShowcaseZoneId | null>(null);
  const [meetingCamId, setMeetingCamId] = useState<MeetingRoomCameraId>("overview");
  const [meetingMood, setMeetingMood] = useState<InteriorLightingMood>("dusk");
  const [meetingSlideIdx, setMeetingSlideIdx] = useState(0);
  const [meetingCallActive, setMeetingCallActive] = useState(true);
  const activeIdxRef = useRef(0);
  const worldRef = useRef<ExperienceWorldHandles | null>(null);
  const cameraObjRef = useRef<THREE.PerspectiveCamera | null>(null);
  const orbitRef = useRef<OrbitControls | null>(null);
  const camTweenRef = useRef<gsap.core.Tween | null>(null);
  const targetTweenRef = useRef<gsap.core.Tween | null>(null);
  const zoneOverrideRef = useRef<HomeShowcaseZoneId | null>(null);
  const flatDrawerOpenRef = useRef(false);
  const scrollTargetRef = useRef(0);
  const smoothScrollRef = useRef(-1);

  useEffect(() => {
    zoneOverrideRef.current = zoneOverride;
  }, [zoneOverride]);

  useEffect(() => {
    flatDrawerOpenRef.current = flatDrawerOpen;
  }, [flatDrawerOpen]);

  useEffect(() => {
    worldRef.current?.setSelectedFlat(selectedFloor, selectedFlatSuffix);
  }, [selectedFloor, selectedFlatSuffix]);

  const moveMeetingCameraTo = (presetId: MeetingRoomCameraId) => {
    setMeetingCamId(presetId);
    const cam = cameraObjRef.current;
    const ctrl = orbitRef.current;
    const world = worldRef.current;
    if (!cam || !ctrl || !world) return;

    const preset =
      MEETING_ROOM_CAMERAS.find((p) => p.id === presetId) ?? MEETING_ROOM_CAMERAS[0];
    const resolvedDest = world.navigation.collisionWorld.resolveCameraPosition(
      preset.camOffset[0],
      preset.camOffset[1],
      world.zMeeting + preset.camOffset[2],
      0.34,
      0.92,
      0.28,
    );
    const destPos = {
      x: resolvedDest.x,
      y: resolvedDest.y,
      z: resolvedDest.z,
    };
    const destTarget = {
      x: preset.targetOffset[0],
      y: preset.targetOffset[1],
      z: world.zMeeting + preset.targetOffset[2],
    };

    camTweenRef.current?.kill();
    targetTweenRef.current?.kill();

    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      cam.position.set(destPos.x, destPos.y, destPos.z);
      ctrl.target.set(destTarget.x, destTarget.y, destTarget.z);
      ctrl.update();
      return;
    }

    camTweenRef.current = gsap.to(cam.position, {
      ...destPos,
      duration: 1.05,
      ease: "power3.inOut",
      onUpdate: () => ctrl.update(),
    });
    targetTweenRef.current = gsap.to(ctrl.target, {
      ...destTarget,
      duration: 1.05,
      ease: "power3.inOut",
      onUpdate: () => ctrl.update(),
    });
  };

  const dollyMeetingCamera = (factor: number) => {
    const cam = cameraObjRef.current;
    const ctrl = orbitRef.current;
    const world = worldRef.current;
    if (!cam || !ctrl || !world) return;

    const dir = new THREE.Vector3().subVectors(cam.position, ctrl.target);
    const nextDist = Math.max(1.85, Math.min(6.4, dir.length() * factor));
    dir.normalize().multiplyScalar(nextDist);
    const nextPos = new THREE.Vector3().copy(ctrl.target).add(dir);
    nextPos.x = Math.max(-4.9, Math.min(4.9, nextPos.x));
    nextPos.y = Math.max(0.95, Math.min(3.3, nextPos.y));
    nextPos.z = Math.max(world.zMeeting - 3.7, Math.min(world.zMeeting + 4.45, nextPos.z));

    const resolvedDolly = world.navigation.collisionWorld.resolveCameraPosition(
      nextPos.x,
      nextPos.y,
      nextPos.z,
      0.34,
      0.92,
      0.28,
    );
    nextPos.set(resolvedDolly.x, resolvedDolly.y, resolvedDolly.z);

    camTweenRef.current?.kill();
    camTweenRef.current = gsap.to(cam.position, {
      x: nextPos.x,
      y: nextPos.y,
      z: nextPos.z,
      duration: 0.45,
      ease: "power2.out",
      onUpdate: () => ctrl.update(),
    });
  };

  // Continuous scroll-driven Three.js architectural walkthrough + typography scrubber
  useEffect(() => {
    const section = sectionRef.current;
    const canvas = canvasRef.current;
    if (!section || !canvas) return;

    const mobile = isMobileDevice();
    let renderer: THREE.WebGLRenderer | null = null;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: !mobile,
        powerPreference: mobile ? "default" : "high-performance",
      });
    } catch {
      renderer = null;
      queueMicrotask(() => setContextLost(true));
    }

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(46, 16 / 9, 0.1, 280);
    cameraObjRef.current = camera;
    let world: ExperienceWorldHandles | null = null;
    let controls: OrbitControls | null = null;

    let raf = 0;
    let isContextLost = false;
    const onContextLost = (ev: Event) => {
      ev.preventDefault();
      isContextLost = true;
      if (raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
      setContextLost(true);
    };
    canvas.addEventListener("webglcontextlost", onContextLost);

    if (renderer) {
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, mobile ? 1.0 : 1.15));
      world = buildRealExperienceWorld(scene, renderer, "scroll");
      worldRef.current = world;
      world.setSelectedFlat(9, "02");
      renderer.shadowMap.enabled = !mobile;
      renderer.shadowMap.autoUpdate = false;
      renderer.shadowMap.needsUpdate = !mobile;
      renderer.compile(scene, camera);

      controls = new OrbitControls(camera, canvas);
      controls.enabled = false;
      controls.enableDamping = true;
      controls.dampingFactor = 0.06;
      controls.enablePan = false;
      controls.enableZoom = false; // Prevents wheel scroll trap inside full-page walkthrough
      controls.minDistance = 1.85;
      controls.maxDistance = 6.4;
      controls.minPolarAngle = 0.42;
      controls.maxPolarAngle = Math.PI * 0.49;
      controls.addEventListener("start", () => {
        camTweenRef.current?.kill();
        targetTweenRef.current?.kill();
      });
      orbitRef.current = controls;
    }

    const meetingZ = world?.zMeeting ?? -134;
    const overviewCam = MEETING_ROOM_CAMERAS[0];

    const waypoints: { z: number; x: number; y: number; lx: number; ly: number; lz: number }[] = [
      { z: 17.5, x: 0, y: 2.1, lx: 0, ly: 1.8, lz: 9.0 },        // 0 reception
      { z: 2.5, x: 2.2, y: 2.2, lx: -5.6, ly: 2.3, lz: -2.0 },   // 1 brand-wall
      { z: -10.5, x: 4.5, y: 7.4, lx: 0, ly: 1.2, lz: -19.0 },   // 2 location-map
      { z: -29.5, x: -3.2, y: 2.5, lx: 2.0, ly: 2.4, lz: -38.5 }, // 3 av-room
      { z: -41.5, x: -5.2, y: 4.3, lx: 1.2, ly: 3.0, lz: -51.0 }, // 4 scale-model
      { z: -58.5, x: 0, y: 3.0, lx: 0, ly: 2.6, lz: -68.5 },     // 5 experience-center
      { z: -77.5, x: 2.4, y: 2.2, lx: 0, ly: 1.8, lz: -88.0 },     // 6 vr
      { z: -89.8, x: 5.2, y: 2.3, lx: -1.6, ly: 1.35, lz: -95.2 }, // 7 vr-walkthrough
      {
        z: meetingZ + overviewCam.camOffset[2],
        x: overviewCam.camOffset[0],
        y: overviewCam.camOffset[1],
        lx: overviewCam.targetOffset[0],
        ly: overviewCam.targetOffset[1],
        lz: meetingZ + overviewCam.targetOffset[2],
      }, // 8 meeting-room (Dedicated Executive Boardroom Overview)
      {
        z: meetingZ + overviewCam.camOffset[2] - 0.3,
        x: overviewCam.camOffset[0] - 0.15,
        y: overviewCam.camOffset[1],
        lx: overviewCam.targetOffset[0],
        ly: overviewCam.targetOffset[1],
        lz: meetingZ + overviewCam.targetOffset[2],
      }, // end hold inside boardroom
    ];

    const resize = () => {
      if (!renderer || isContextLost) return;
      const w = canvas.clientWidth || window.innerWidth;
      const h = canvas.clientHeight || window.innerHeight;
      if (w <= 0 || h <= 0) return;
      const aspect = w / h;
      camera.aspect = aspect;
      camera.fov = aspect < 1.25 ? Math.min(64, 46 + (1.25 - aspect) * 22) : 46;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const onScroll = () => {
      const rect = section.getBoundingClientRect();
      const maxScroll = Math.max(section.offsetHeight - window.innerHeight, 1);
      scrollTargetRef.current = clamp01(-rect.top / maxScroll);
      resumeLoopRef.current?.();
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);

    // Interactive 3D clicking on Boardroom 8K Display & Tabletop Control Panel
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    let downX = 0;
    let downY = 0;
    const onCanvasPointerDown = (ev: PointerEvent) => {
      downX = ev.clientX;
      downY = ev.clientY;
    };
    const onCanvasPointerUp = (ev: PointerEvent) => {
      if (activeIdxRef.current !== 8 || !world?.meetingRoom) return;
      if (Math.hypot(ev.clientX - downX, ev.clientY - downY) > 6) return;
      const rect = canvas.getBoundingClientRect();
      pointerNdc.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointerNdc, camera);
      const targets = [
        world.meetingRoom.interactiveDisplayMesh,
        world.meetingRoom.interactiveTablePanelMesh,
      ];
      const hits = raycaster.intersectObjects(targets, false);
      if (hits.length > 0) {
        const hitObj = hits[0].object;
        if (hitObj === world.meetingRoom.interactiveDisplayMesh) {
          setMeetingSlideIdx(world.meetingRoom.nextSlide());
        } else if (hitObj === world.meetingRoom.interactiveTablePanelMesh) {
          setMeetingCallActive(world.meetingRoom.toggleConferenceActive());
        }
      }
    };
    canvas.addEventListener("pointerdown", onCanvasPointerDown);
    canvas.addEventListener("pointerup", onCanvasPointerUp);

    let wasMeetingActive = false;
    let inView = true;

    const startTime = performance.now();
    let lastTime = startTime;
    const camGoalPos = new THREE.Vector3(0, 2.1, 17.5);
    const camGoalLook = new THREE.Vector3(0, 1.8, 9.0);
    const currentCamLook = new THREE.Vector3(0, 1.8, 9.0);
    let camInitialized = false;

    const scheduleFrame = () => {
      if (raf || isContextLost || document.hidden || !inView || !activePropRef.current) return;
      raf = requestAnimationFrame(frame);
    };
    resumeLoopRef.current = scheduleFrame;

    const io = new IntersectionObserver(
      (entries) => {
        inView = entries[0]?.isIntersecting ?? true;
        if (inView) {
          lastTime = performance.now();
          scheduleFrame();
        }
      },
      { rootMargin: "220px" },
    );
    io.observe(section);

    const onVisibility = () => {
      if (!document.hidden) {
        lastTime = performance.now();
        scheduleFrame();
      }
    };
    document.addEventListener("visibilitychange", onVisibility);

    const frame = (now: number) => {
      raf = 0;
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      const elapsedSec = (now - startTime) / 1000;
      lastTime = now;

      if (!activePropRef.current || !inView || document.hidden || isContextLost) {
        return;
      }

      const target = scrollTargetRef.current;
      if (smoothScrollRef.current < 0 || reducedMotion) {
        smoothScrollRef.current = target;
      } else {
        smoothScrollRef.current += (target - smoothScrollRef.current) * (1 - Math.exp(-7.2 * dt));
        if (Math.abs(target - smoothScrollRef.current) < 0.0001) {
          smoothScrollRef.current = target;
        }
      }

      const norm = smoothScrollRef.current;
      const seqPos = norm * totalScrollLength;
      let sIdx = SCROLL_SEQUENCE.length - 1;
      for (let i = 0; i < SCROLL_SEQUENCE.length; i++) {
        if (seqPos >= cumulative[i] && seqPos < cumulative[i + 1]) {
          sIdx = i;
          break;
        }
      }

      if (sIdx !== activeIdxRef.current) {
        activeIdxRef.current = sIdx;
        setActiveIdx(sIdx);
        if (sIdx < 7) {
          zoneOverrideRef.current = null;
          setZoneOverride(null);
        }
      }

      const start = cumulative[sIdx];
      const len = cumulative[sIdx + 1] - start;
      const localT = len > 0 ? clamp01((seqPos - start) / len) : 0;
      const chapter = SCROLL_SEQUENCE[sIdx];

      // Update panel + word-by-word typography (zero per-frame string splitting)
      const timing = chapter.textTiming ?? DEFAULT_TEXT_TIMING;
      applyPanelStyle(panelRef.current, computePanelAlpha(localT, timing));
      const wordCount = TITLE_WORD_COUNTS[sIdx] ?? 0;
      for (let w = 0; w < wordCount; w++) {
        applyWordStyle(wordRefs.current[w], computeWordAlpha(localT, timing, w, wordCount));
      }

      // Multi-beat overlays (e.g. location-map)
      if (chapter.beats) {
        const beatCounts = BEAT_WORD_COUNTS[sIdx] ?? [];
        chapter.beats.forEach((beat, bIdx) => {
          const el = beatPanelRefs.current[bIdx];
          const bAlpha = computePanelAlpha(localT, beat.timing);
          applyPanelStyle(el, bAlpha);
          if (el) el.style.visibility = bAlpha > 0.01 ? "visible" : "hidden";
          const bWords = beatCounts[bIdx] ?? 0;
          const refs = beatWordRefs.current[bIdx] ?? [];
          for (let w = 0; w < bWords; w++) {
            applyWordStyle(refs[w], computeWordAlpha(localT, beat.timing, w, bWords));
          }
        });
      }

      // Circular iris headset portal across vr -> vr-walkthrough
      if (chapter.id === "vr") {
        const portalP = localT > 0.65 ? smoothstep(0.65, 1.0, localT) * 0.25 : null;
        irisRef.current?.update(portalP);
      } else if (chapter.id === "vr-walkthrough") {
        irisRef.current?.update(0.25 + localT * 0.75);
      } else {
        irisRef.current?.update(null);
      }

      // Interpolate 3D camera smoothly between chapter waypoints (or interactive Boardroom OrbitControls)
      if (renderer && world) {
        if (sIdx === 4 && !flatDrawerOpenRef.current) {
          const fl = Math.min(5, Math.max(1, Math.round(1 + localT * 4)));
          world.cutawayTower.setActiveFloor(fl);
        }
        world.update(elapsedSec, dt, reducedMotion, camera.position);

        const isMeeting = sIdx === 8;
        if (isMeeting && controls) {
          if (!wasMeetingActive) {
            wasMeetingActive = true;
            controls.enabled = true;
            camera.position.set(
              overviewCam.camOffset[0],
              overviewCam.camOffset[1],
              world.zMeeting + overviewCam.camOffset[2],
            );
            controls.target.set(
              overviewCam.targetOffset[0],
              overviewCam.targetOffset[1],
              world.zMeeting + overviewCam.targetOffset[2],
            );
            controls.update();
            setMeetingCamId("overview");
          }
          // Restrict camera cleanly inside the boardroom envelope via physics collision solver
          controls.update();
          const resolvedCam = world.navigation.collisionWorld.resolveCameraPosition(
            camera.position.x,
            camera.position.y,
            camera.position.z,
            0.34,
            0.92,
            0.28,
          );
          camera.position.set(
            Math.max(-4.95, Math.min(4.95, resolvedCam.x)),
            Math.max(0.95, Math.min(3.35, resolvedCam.y)),
            Math.max(world.zMeeting - 3.7, Math.min(world.zMeeting + 4.45, resolvedCam.z)),
          );
        } else {
          if (wasMeetingActive && controls) {
            wasMeetingActive = false;
            controls.enabled = false;
            camTweenRef.current?.kill();
            targetTweenRef.current?.kill();
          }

          const wpA = waypoints[sIdx];
          const wpB = waypoints[Math.min(waypoints.length - 1, sIdx + 1)];
          const eased = localT * localT * (3 - 2 * localT);
          const zOver = zoneOverrideRef.current;
          if (zOver && sIdx === 7) {
            const zone = HOME_SHOWCASE_ZONES.find((z) => z.id === zOver) ?? HOME_SHOWCASE_ZONES[0];
            camGoalPos.set(zone.camOffset[0], zone.camOffset[1], world.zInterior + zone.camOffset[2]);
            camGoalLook.set(zone.targetOffset[0], zone.targetOffset[1], world.zInterior + zone.targetOffset[2]);
            const kPos = 1 - Math.exp(-5.0 * dt);
            const kLook = 1 - Math.exp(-5.8 * dt);
            camera.position.lerp(camGoalPos, kPos);
            currentCamLook.lerp(camGoalLook, kLook);
            camera.lookAt(currentCamLook);
          } else {
            camGoalPos.set(
              wpA.x + (wpB.x - wpA.x) * eased,
              wpA.y + (wpB.y - wpA.y) * eased,
              wpA.z + (wpB.z - wpA.z) * eased,
            );
            camGoalLook.set(
              wpA.lx + (wpB.lx - wpA.lx) * eased,
              wpA.ly + (wpB.ly - wpA.ly) * eased,
              wpA.lz + (wpB.lz - wpA.lz) * eased,
            );
            if (!camInitialized || reducedMotion) {
              camInitialized = true;
              camera.position.copy(camGoalPos);
              currentCamLook.copy(camGoalLook);
            } else {
              const kCam = 1 - Math.exp(-9.5 * dt);
              camera.position.lerp(camGoalPos, kCam);
              currentCamLook.lerp(camGoalLook, kCam);
            }
            camera.lookAt(currentCamLook);
          }
        }
        renderer.render(scene, camera);
      }

      scheduleFrame();
    };

    if (renderer && world) {
      const wp0 = waypoints[0];
      camera.position.set(wp0.x, wp0.y, wp0.z);
      currentCamLook.set(wp0.lx, wp0.ly, wp0.lz);
      camera.lookAt(currentCamLook);
      camInitialized = scrollTargetRef.current < 0.01;
      world.update(0, 0, reducedMotion, camera.position);
      renderer.render(scene, camera);
    }

    scheduleFrame();

    return () => {
      cancelAnimationFrame(raf);
      raf = 0;
      resumeLoopRef.current = null;
      document.removeEventListener("visibilitychange", onVisibility);
      canvas.removeEventListener("webglcontextlost", onContextLost);
      io.disconnect();
      ro.disconnect();
      canvas.removeEventListener("pointerdown", onCanvasPointerDown);
      canvas.removeEventListener("pointerup", onCanvasPointerUp);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      camTweenRef.current?.kill();
      targetTweenRef.current?.kill();
      controls?.dispose();
      orbitRef.current = null;
      cameraObjRef.current = null;
      worldRef.current = null;
      world?.dispose();
      if (renderer) {
        renderer.forceContextLoss();
        renderer.dispose();
      }
    };
  }, [cumulative, totalScrollLength]);

  const currentChapter = SCROLL_SEQUENCE[activeIdx];
  const isMeetingRoom = currentChapter.id === "meeting-room";
  const showFlatAccess = activeIdx >= 4 && !isMeetingRoom;
  const activeFlatMeta =
    TOWER_FLATS.find((f) => f.unitSuffix === selectedFlatSuffix) ?? TOWER_FLATS[0];
  const activeFlatCode = `${String(selectedFloor).padStart(2, "0")}${activeFlatMeta.unitSuffix}`;

  return (
    <section
      ref={sectionRef}
      data-scroll-sequence=""
      style={{ height: containerHeight }}
      className="relative w-full"
    >
      <div className="sticky top-0 h-screen w-full overflow-hidden bg-black">
        <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
        {contextLost && (
          <div className="absolute inset-0 z-10 flex items-center justify-center bg-black px-6 text-center">
            <Image
              src="/images/convrse/insights-tower.jpg"
              alt="IncredOO Spaces architectural experience preview"
              fill
              sizes="100vw"
              className="object-cover opacity-30"
            />
            <div className="relative z-10 max-w-md rounded-2xl border border-white/15 bg-black/75 p-6 text-white">
              <p className="text-[11px] uppercase tracking-[0.22em] text-white/60">
                3D Viewport Paused
              </p>
              <h2 className="mt-2 font-serif text-2xl font-normal text-white">
                Continue Exploring Incredoo Spaces
              </h2>
              <p className="mt-2 text-sm text-white/70">
                Your device paused the interactive 3D walkthrough to conserve graphics memory.
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-3">
                <Link
                  href="/showroom"
                  className="rounded-full bg-white px-5 py-2 text-xs font-medium uppercase tracking-[0.14em] text-black"
                >
                  Open Showroom
                </Link>
                <button
                  type="button"
                  onClick={() => window.location.reload()}
                  className="rounded-full border border-white/25 px-5 py-2 text-xs font-medium uppercase tracking-[0.14em] text-white"
                >
                  Reload 3D View
                </button>
              </div>
            </div>
          </div>
        )}

        <IrisPortal ref={irisRef} />

        {/* Interactive Floor & Flat Access HUD */}
        {showFlatAccess && (
          <div className="pointer-events-auto absolute right-4 top-20 z-20 flex flex-col items-end gap-2 sm:right-8">
            <button
              type="button"
              onClick={() => setFlatDrawerOpen((o) => !o)}
              className="rounded-full border border-[#62d6ff]/45 bg-[#08101c]/80 px-4 py-2 text-xs uppercase tracking-[0.18em] text-[#eaf6ff] backdrop-blur-md transition hover:border-[#62d6ff] hover:bg-[#62d6ff]/20"
            >
              {flatDrawerOpen
                ? "Close Flat Access ✕"
                : `Floor ${String(selectedFloor).padStart(2, "0")} · Flat ${activeFlatCode} ▾`}
            </button>

            {flatDrawerOpen && (
              <aside
                className="max-h-[68vh] w-[290px] overflow-y-auto rounded-2xl border border-[#62d6ff]/35 bg-[#08101c]/90 p-4 text-white shadow-2xl backdrop-blur-xl"
                aria-label="Enter Any Floor and Flat"
              >
                <p className="text-[10px] uppercase tracking-[0.22em] text-[#62d6ff]">
                  Access Any Flat Inside Building
                </p>
                <div className="mt-2.5 grid grid-cols-5 gap-1.5">
                  {Array.from({ length: 5 }, (_, i) => 5 - i).map((fl) => (
                    <button
                      key={fl}
                      type="button"
                      onClick={() => setSelectedFloor(fl)}
                      className={`rounded border py-1 text-[11px] transition ${
                        selectedFloor === fl
                          ? "border-[#62d6ff] bg-[#62d6ff]/25 text-white"
                          : "border-white/15 text-white/70 hover:border-[#62d6ff]/50"
                      }`}
                    >
                      {String(fl).padStart(2, "0")}
                    </button>
                  ))}
                </div>

                <div className="mt-3 grid grid-cols-2 gap-1.5">
                  {TOWER_FLATS.map((flat) => {
                    const code = `${String(selectedFloor).padStart(2, "0")}${flat.unitSuffix}`;
                    const isSel = selectedFlatSuffix === flat.unitSuffix;
                    return (
                      <button
                        key={flat.unitSuffix}
                        type="button"
                        onClick={() => {
                          setSelectedFlatSuffix(flat.unitSuffix);
                          setZoneOverride("overview");
                          goToNavLink({ label: "Suite Walkthrough", scene: "vr-walkthrough", at: 0.45 });
                        }}
                        className={`rounded-lg border p-2 text-left transition ${
                          isSel
                            ? "border-[#62d6ff] bg-[#62d6ff]/20"
                            : "border-white/15 bg-white/[0.03] hover:border-[#62d6ff]/60"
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

                {activeIdx >= 7 && (
                  <div className="mt-3 border-t border-white/10 pt-2.5">
                    <p className="text-[10px] uppercase tracking-[0.18em] text-white/60">
                      Inspect Rooms in Flat {activeFlatCode}
                    </p>
                    <div className="mt-1.5 grid grid-cols-2 gap-1">
                      {HOME_SHOWCASE_ZONES.map((z) => (
                        <button
                          key={z.id}
                          type="button"
                          onClick={() => setZoneOverride(z.id)}
                          className={`rounded border px-2 py-1 text-left text-[10px] transition ${
                            zoneOverride === z.id
                              ? "border-[#62d6ff] bg-[#62d6ff]/20 text-white"
                              : "border-white/15 text-white/75 hover:border-[#62d6ff]/50"
                          }`}
                        >
                          {z.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div className="mt-3 flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setZoneOverride("overview");
                      goToNavLink({ label: "Suite Walkthrough", scene: "vr-walkthrough", at: 0.45 });
                    }}
                    className="inline-flex flex-1 items-center justify-center rounded-lg bg-[#62d6ff] px-2.5 py-2 text-[11px] font-medium text-[#02101d] transition hover:bg-[#86e3ff]"
                  >
                    Enter Flat {activeFlatCode} →
                  </button>
                  <Link
                    href="/showroom"
                    className="inline-flex items-center justify-center rounded-lg border border-white/25 px-2.5 py-2 text-[11px] text-white transition hover:border-[#62d6ff]"
                  >
                    3D Tower →
                  </Link>
                </div>
              </aside>
            )}
          </div>
        )}

        {/* Interactive Executive Meeting Room Boardroom Bar (non-intrusive frosted controls) */}
        {isMeetingRoom && (
          <aside
            className="pointer-events-auto absolute left-3 right-3 top-14 z-20 flex flex-col gap-1.5 rounded-xl border border-[#c8a46e]/35 bg-[#0a0e16]/82 p-2.5 text-white shadow-2xl backdrop-blur-md sm:left-auto sm:right-8 sm:top-20 sm:w-[300px] sm:gap-2 sm:p-3.5"
            aria-label="Executive Meeting Room Interactive Controls"
          >
            <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-2">
              <div>
                <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-[#c8a46e]">
                  Boardroom · Drag To Orbit
                </p>
                <p className="text-xs font-medium text-neutral-100">
                  {MEETING_ROOM_CAMERAS.find((c) => c.id === meetingCamId)?.label ?? "Overview"} View
                </p>
              </div>
              <button
                type="button"
                onClick={() => moveMeetingCameraTo("overview")}
                className="rounded border border-[#c8a46e]/40 px-2 py-1 font-mono text-[9px] uppercase tracking-wider text-[#e9d4b0] transition hover:bg-[#c8a46e]/20"
              >
                Reset
              </button>
            </div>

            <div className="grid grid-cols-2 gap-1">
              {MEETING_ROOM_CAMERAS.map((cam) => (
                <button
                  key={cam.id}
                  type="button"
                  onClick={() => moveMeetingCameraTo(cam.id)}
                  className={`rounded border px-2 py-1 text-left text-[10px] transition ${
                    meetingCamId === cam.id
                      ? "border-[#c8a46e] bg-[#c8a46e]/25 text-white"
                      : "border-white/15 bg-white/[0.03] text-neutral-300 hover:border-[#c8a46e]/50"
                  }`}
                >
                  {cam.label}
                </button>
              ))}
            </div>

            <div className="flex items-center justify-between gap-1 border-t border-white/10 pt-2">
              <span className="font-mono text-[9px] uppercase tracking-wider text-neutral-400">
                Light
              </span>
              <div className="flex gap-1">
                {(["day", "dusk", "night"] as InteriorLightingMood[]).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => {
                      setMeetingMood(m);
                      worldRef.current?.setInteriorLightingMood(m);
                    }}
                    className={`rounded border px-2 py-0.5 font-mono text-[9px] uppercase transition ${
                      meetingMood === m
                        ? "border-[#c8a46e] bg-[#c8a46e]/30 text-white"
                        : "border-white/15 text-neutral-300 hover:border-[#c8a46e]/50"
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
              <div className="flex gap-1">
                <button
                  type="button"
                  onClick={() => dollyMeetingCamera(0.84)}
                  aria-label="Zoom in"
                  className="rounded border border-white/20 px-1.5 py-0.5 text-[11px] text-neutral-200 hover:border-[#c8a46e]"
                >
                  +
                </button>
                <button
                  type="button"
                  onClick={() => dollyMeetingCamera(1.18)}
                  aria-label="Zoom out"
                  className="rounded border border-white/20 px-1.5 py-0.5 text-[11px] text-neutral-200 hover:border-[#c8a46e]"
                >
                  −
                </button>
              </div>
            </div>

            <div className="flex gap-1.5 border-t border-white/10 pt-2">
              <button
                type="button"
                onClick={() => {
                  const mr = worldRef.current?.meetingRoom;
                  if (mr) setMeetingSlideIdx(mr.nextSlide());
                }}
                className="flex-1 rounded border border-white/20 bg-white/[0.04] px-2 py-1 text-[10px] text-neutral-200 transition hover:border-[#c8a46e]"
              >
                Slide {meetingSlideIdx + 1}/{MEETING_ROOM_SLIDES.length} →
              </button>
              <button
                type="button"
                onClick={() => {
                  const mr = worldRef.current?.meetingRoom;
                  if (mr) setMeetingCallActive(mr.toggleConferenceActive());
                }}
                className={`rounded border px-2 py-1 font-mono text-[9px] uppercase transition ${
                  meetingCallActive
                    ? "border-emerald-400/50 bg-emerald-500/20 text-emerald-200"
                    : "border-white/20 text-neutral-300"
                }`}
              >
                {meetingCallActive ? "AV Live" : "AV Idle"}
              </button>
            </div>
          </aside>
        )}

        {/* Bottom cinematic gradient scrim (lighter inside Boardroom so architecture stays dominant) */}
        <div
          className={`pointer-events-none absolute inset-x-0 bottom-0 z-[8] ${
            isMeetingRoom
              ? "h-1/4 bg-gradient-to-t from-black/55 via-black/15 to-transparent"
              : "h-1/2 bg-gradient-to-t from-black/85 via-black/35 to-transparent"
          }`}
        />

        {/* Main chapter title & CTA */}
        {currentChapter.title && (
          <div
            key={currentChapter.id}
            ref={panelRef}
            className={`scene-text pointer-events-none absolute inset-x-0 bottom-0 z-10 flex flex-col px-5 pb-[max(1.75rem,env(safe-area-inset-bottom))] pt-5 sm:px-10 sm:pb-12 lg:px-14 lg:pb-14 ${
              currentChapter.position === "bottom-right" ? "items-end text-right" : "items-start"
            }`}
            style={{ willChange: "transform, opacity" }}
          >
            <div
              className={`scene-panel flex max-w-full flex-col gap-2 sm:gap-2.5 lg:gap-3 ${
                currentChapter.position === "bottom-right" ? "items-end" : ""
              }`}
            >
              {currentChapter.eyebrow && (
                <span className="type-label text-xs text-neutral-400">
                  {currentChapter.eyebrow}
                </span>
              )}
              <h2 className={HEADLINE_CLS} style={{ fontWeight: 400 }}>
                <AccentHeadingWords
                  text={currentChapter.title}
                  accent={currentChapter.accent}
                  wordRef={(i, el) => {
                    wordRefs.current[i] = el;
                  }}
                />
              </h2>
              {currentChapter.copy && (
                <p className="max-w-[36ch] whitespace-pre-line text-sm leading-snug text-neutral-400 sm:max-w-md">
                  {currentChapter.copy}
                </p>
              )}
              {currentChapter.cta &&
                (currentChapter.ctaSection ? (
                  <button
                    type="button"
                    onClick={() => goToNavLink({ label: currentChapter.cta!, section: currentChapter.ctaSection })}
                    className="pointer-events-auto mt-1.5 inline-block w-fit cursor-pointer rounded-full bg-white px-6 py-2.5 text-xs text-black [text-shadow:none] transition-opacity hover:opacity-80 sm:px-7 sm:text-sm"
                  >
                    {currentChapter.cta}
                  </button>
                ) : currentChapter.ctaHref ? (
                  <Link
                    href={currentChapter.ctaHref}
                    className={
                      currentChapter.ctaButton
                        ? "pointer-events-auto mt-1.5 inline-block w-fit rounded-full bg-white px-6 py-2.5 text-xs text-black [text-shadow:none] transition-opacity hover:opacity-80 sm:px-7 sm:text-sm"
                        : "pointer-events-auto inline-block w-fit py-1 text-xs uppercase text-neutral-300 underline decoration-white/40 underline-offset-4 transition-opacity hover:opacity-80"
                    }
                  >
                    {currentChapter.cta}
                  </Link>
                ) : null)}
            </div>
          </div>
        )}

        {/* Secondary beat overlays (e.g., location-map beat 1) */}
        {currentChapter.beats?.map((beat, bIdx) => (
          <div
            key={`${currentChapter.id}-beat-${bIdx}`}
            ref={(el) => {
              beatPanelRefs.current[bIdx] = el;
            }}
            className={`scene-text pointer-events-none absolute inset-x-0 bottom-0 z-10 flex flex-col px-5 pb-[max(1.75rem,env(safe-area-inset-bottom))] pt-5 sm:px-10 sm:pb-12 lg:px-14 lg:pb-14 ${
              beat.position === "bottom-right" ? "items-end text-right" : "items-start"
            }`}
            style={{ visibility: "hidden", willChange: "transform, opacity" }}
          >
            <div
              className={`scene-panel flex max-w-full flex-col gap-2 sm:gap-2.5 lg:gap-3 ${
                beat.position === "bottom-right" ? "items-end" : ""
              }`}
            >
              <h2 className={HEADLINE_CLS} style={{ fontWeight: 400 }}>
                <AccentHeadingWords
                  text={beat.text}
                  accent={beat.accent}
                  wordRef={(i, el) => {
                    if (!beatWordRefs.current[bIdx]) beatWordRefs.current[bIdx] = [];
                    beatWordRefs.current[bIdx][i] = el;
                  }}
                />
              </h2>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
