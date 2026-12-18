"use client";

import { useEffect, useRef, useState } from "react";
import { isMobileDevice } from "@/lib/performanceEngine";

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const smoothstep = (edge0: number, edge1: number, x: number) => {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
};

const TRIGGER_KEYS = new Set(["ArrowDown", "PageDown", " ", "Enter"]);

interface StarParticle {
  x: number;
  y: number;
  z: number;
  size: number;
  hue: number;
  alpha: number;
  twinklePhase: number;
}

function makeStar(zOverride?: number): StarParticle {
  return {
    x: (Math.random() - 0.5) * 2.6,
    y: (Math.random() - 0.5) * 2.2,
    z: zOverride ?? Math.random() * 1.9 + 0.1,
    size: 0.7 + Math.random() * 1.7,
    hue: 194 + Math.random() * 24,
    alpha: 0.35 + Math.random() * 0.65,
    twinklePhase: Math.random() * Math.PI * 2,
  };
}

export function GalaxyHero({
  scrollHint = "Scroll Down",
  onEntering,
  onExited,
}: {
  scrollHint?: string;
  onEntering?: () => void;
  onExited?: () => void;
}) {
  const stageRef = useRef<HTMLDivElement>(null);
  const starsRef = useRef<HTMLDivElement>(null);
  const starCanvasRef = useRef<HTMLCanvasElement>(null);
  const rigRef = useRef<HTMLDivElement>(null);
  const haloRef = useRef<HTMLDivElement>(null);
  const logoRef = useRef<HTMLDivElement>(null);
  const hintRef = useRef<HTMLDivElement>(null);

  const motionRef = useRef({ warp: 0, mx: 0, my: 0, tx: 0, ty: 0 });
  const [done, setDone] = useState(false);

  // Starfield / warp canvas loop
  useEffect(() => {
    const canvas = starCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const mobile = isMobileDevice();
    const stars: StarParticle[] = Array.from({ length: mobile ? 160 : 380 }, () => makeStar());
    let w = 0;
    let h = 0;
    let dpr = 1;
    let raf = 0;
    let last = performance.now();

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, mobile ? 1 : 1.5);
      w = canvas.clientWidth || window.innerWidth;
      h = canvas.clientHeight || window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    };
    resize();
    window.addEventListener("resize", resize);

    const onPointerMove = (e: PointerEvent) => {
      if (mobile) return;
      motionRef.current.tx = (e.clientX / window.innerWidth) * 2 - 1;
      motionRef.current.ty = (e.clientY / window.innerHeight) * 2 - 1;
    };
    if (!mobile) {
      window.addEventListener("pointermove", onPointerMove, { passive: true });
    }

    const render = (now: number) => {
      raf = 0;
      if (document.hidden) return;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const m = motionRef.current;
      m.mx += (m.tx - m.mx) * (1 - Math.exp(-3.5 * dt));
      m.my += (m.ty - m.my) * (1 - Math.exp(-3.5 * dt));

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      // Subtle deep-space cyan nebula core
      const neb = ctx.createRadialGradient(
        w * 0.5 - m.mx * 24,
        h * 0.5 - m.my * 16,
        0,
        w * 0.5,
        h * 0.5,
        Math.max(w, h) * 0.55,
      );
      neb.addColorStop(0, "rgba(18, 86, 148, 0.24)");
      neb.addColorStop(0.45, "rgba(8, 36, 70, 0.10)");
      neb.addColorStop(1, "rgba(1, 3, 10, 0)");
      ctx.fillStyle = neb;
      ctx.fillRect(0, 0, w, h);

      const speed = reduced ? 0 : 0.065 + m.warp * 1.45;
      const cx = w * 0.5 - m.mx * 18;
      const cy = h * 0.5 - m.my * 12;
      const scale = Math.min(w, h) * 0.62;

      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        const prevZ = s.z;
        s.z -= speed * dt;
        if (s.z <= 0.06) {
          Object.assign(s, makeStar(1.95));
          continue;
        }

        const px = cx + (s.x / s.z) * scale;
        const py = cy + (s.y / s.z) * scale;
        if (px < -20 || px > w + 20 || py < -20 || py > h + 20) continue;

        const depthFade = clamp01((2.0 - s.z) / 1.7) * clamp01((s.z - 0.06) / 0.25);
        const twinkle = 0.78 + 0.22 * Math.sin(now * 0.002 + s.twinklePhase);
        const alpha = s.alpha * depthFade * twinkle;

        if (m.warp > 0.04) {
          const ox = cx + (s.x / prevZ) * scale;
          const oy = cy + (s.y / prevZ) * scale;
          ctx.strokeStyle = `hsla(${s.hue}, 95%, 82%, ${Math.min(1, alpha * 1.2)})`;
          ctx.lineWidth = Math.max(0.8, (s.size / s.z) * 0.7);
          ctx.beginPath();
          ctx.moveTo(ox, oy);
          ctx.lineTo(px, py);
          ctx.stroke();
        } else {
          const r = Math.min(3.0, (s.size / s.z) * 0.65);
          ctx.fillStyle = `hsla(${s.hue}, 95%, 86%, ${alpha})`;
          ctx.beginPath();
          ctx.arc(px, py, r, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      raf = requestAnimationFrame(render);
    };

    const onVisibility = () => {
      if (document.hidden) {
        if (raf) {
          cancelAnimationFrame(raf);
          raf = 0;
        }
      } else if (!raf) {
        last = performance.now();
        raf = requestAnimationFrame(render);
      }
    };
    document.addEventListener("visibilitychange", onVisibility);

    raf = requestAnimationFrame(render);
    return () => {
      if (raf) cancelAnimationFrame(raf);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("resize", resize);
      if (!mobile) window.removeEventListener("pointermove", onPointerMove);
    };
  }, []);

  // Fly-through zoom & scroll lock controller (matches convrse.ai 65318)
  useEffect(() => {
    if (done) return;
    const stage = stageRef.current;
    const rig = rigRef.current;
    const logo = logoRef.current;
    const halo = haloRef.current;
    const hint = hintRef.current;
    if (!stage || !rig || !logo) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const mobile = isMobileDevice();
    document.body.style.overflow = "hidden";

    let progress = 0;
    let flying = false;
    let enterNotified = false;
    let raf = 0;
    let scaleRatio = 1;
    let glowPx = 8;

    const computeAnchor = () => {
      scaleRatio = Math.min(1.6, Math.max(0.55, stage.clientWidth / 1440));
      glowPx = Math.max(3, 0.06 * rig.offsetHeight);
      const target = rig.querySelector<Element>("[data-fly-through]");
      let ax = rig.offsetWidth * 0.5;
      let ay = rig.offsetHeight * 0.36;
      if (target) {
        const rigRect = rig.getBoundingClientRect();
        const tRect = target.getBoundingClientRect();
        if (rigRect.width > 0 && tRect.width > 0) {
          const curScale = parseFloat(rig.style.getPropertyValue("--s") || "1") || 1;
          ax = (tRect.left - rigRect.left + tRect.width * 0.5) / curScale;
          ay = (tRect.top - rigRect.top + tRect.height * 0.5) / curScale;
        }
      }
      if (Number.isFinite(ax) && Number.isFinite(ay)) {
        rig.style.setProperty("--ax", `${ax}px`);
        rig.style.setProperty("--ay", `${ay}px`);
      }
    };

    const applyProgress = (t: number) => {
      progress = t;
      if (reduced) {
        stage.style.opacity = String(1 - smoothstep(0, 1, t));
        return;
      }

      stage.style.opacity = String(1 - smoothstep(0.8, 1, t));
      if (hint) {
        hint.style.opacity = String(1 - smoothstep(0, 0.08, t));
        if (t > 0.08) hint.classList.add("is-hidden");
      }

      const scale = 1 / (1 - Math.pow(clamp01(t / 0.8), 1.12) * (1 - 1 / 42));
      const hideLogo = t >= 0.8;

      rig.style.visibility = hideLogo ? "hidden" : "visible";
      rig.style.setProperty("--s", scale.toFixed(4));
      logo.style.opacity = String(1 - smoothstep(10, 38.64, scale));

      if (!mobile) {
        const glowFade = 1 - smoothstep(1.15, 3, scale);
        const blurPx = Math.min(60, Math.max(0, (scale - 3.2) * 1.6)) * scaleRatio;
        const filters: string[] = [];
        if (glowFade > 0.01) {
          filters.push(`drop-shadow(0 0 ${glowPx.toFixed(1)}px rgb(64 160 255 / ${(0.75 * glowFade).toFixed(3)}))`);
        }
        if (blurPx > 0.05) {
          filters.push(`blur(${(blurPx / scale).toFixed(3)}px)`);
        }
        logo.style.filter = filters.length ? filters.join(" ") : "none";
      } else {
        logo.style.filter = "none";
      }

      if (halo) {
        const haloAlpha = 1 - smoothstep(1.4, 4.5, scale);
        halo.style.visibility = haloAlpha <= 0 ? "hidden" : "inherit";
        halo.style.opacity = String(haloAlpha);
      }

      const u = Math.pow(t, 1.25);
      const smoother = u * u * u * (u * (6 * u - 15) + 10);
      motionRef.current.warp = 1.3 * smoother;
    };

    const startFlyThrough = () => {
      if (flying) return;
      flying = true;
      const duration = reduced ? 600 : 2600;
      const started = performance.now();
      const step = (now: number) => {
        const t = clamp01((now - started) / duration);
        if (!enterNotified && t >= 0.65) {
          enterNotified = true;
          onEntering?.();
        }
        applyProgress(t);
        if (t < 1) {
          raf = requestAnimationFrame(step);
        } else {
          document.body.style.overflow = "";
          setDone(true);
          onExited?.();
        }
      };
      raf = requestAnimationFrame(step);
    };

    let touchStartY = 0;
    const onWheel = (e: WheelEvent) => {
      if (e.deltaY > 0) startFlyThrough();
    };
    const onTouchStart = (e: TouchEvent) => {
      if (e.touches?.[0]) touchStartY = e.touches[0].clientY;
    };
    const onTouchMove = (e: TouchEvent) => {
      if (e.touches?.[0] && touchStartY - e.touches[0].clientY > 24) startFlyThrough();
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (TRIGGER_KEYS.has(e.key)) {
        e.preventDefault();
        startFlyThrough();
      }
    };
    const onResize = () => {
      computeAnchor();
      if (!flying) applyProgress(progress);
    };

    computeAnchor();
    applyProgress(0);
    document.fonts?.ready.then(() => computeAnchor()).catch(() => {});

    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(onResize) : null;
    ro?.observe(rig);

    window.addEventListener("wheel", onWheel, { passive: true });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: true });
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("resize", onResize);
    window.addEventListener("ghero:enter", startFlyThrough);

    return () => {
      cancelAnimationFrame(raf);
      ro?.disconnect();
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("ghero:enter", startFlyThrough);
      document.body.style.overflow = "";
    };
  }, [done, onEntering, onExited]);

  if (done) return null;

  return (
    <section className="ghero" aria-label="Incredoo Spaces Hero">
      <div ref={stageRef} className="ghero__stage">
        <div ref={starsRef} className="ghero__stars" aria-hidden="true">
          <div className="ghero__stars-in">
            <div className="galaxy-container">
              <canvas ref={starCanvasRef} className="block h-full w-full" />
            </div>
          </div>
        </div>

        <div className="ghero__shade" aria-hidden="true" />

        <div ref={rigRef} className="ghero__rig">
          <div ref={haloRef} className="ghero__halo" aria-hidden="true" />
          <div ref={logoRef} className="ghero__logo">
            <div className="ghero__logo-in">
              <div className="ghero-wordmark">
                <span className="ghero-wordmark__name">
                  <span style={{ color: "#eaf6ff" }}>incred</span>
                  <svg
                    data-fly-through=""
                    viewBox="0 0 100 100"
                    className="ghero-wordmark__o"
                    aria-hidden="true"
                  >
                    <path
                      d="M62 19.3A33 33 0 1 0 62 80.7A31 31 0 1 1 62 19.3Z"
                      fill="#68b3f6"
                    />
                    <path
                      d="M63.6 30.1A21 21 0 1 0 63.6 69.9A20 20 0 1 1 63.6 30.1Z"
                      fill="#eaf6ff"
                    />
                  </svg>
                  <svg
                    viewBox="0 0 100 100"
                    className="ghero-wordmark__o"
                    aria-hidden="true"
                    style={{ marginLeft: "-0.08em" }}
                  >
                    <path
                      d="M38 19.3A33 33 0 1 1 38 80.7A31 31 0 1 0 38 19.3Z"
                      fill="#68b3f6"
                    />
                    <path
                      d="M36.4 30.1A21 21 0 1 1 36.4 69.9A20 20 0 1 0 36.4 30.1Z"
                      fill="#eaf6ff"
                    />
                  </svg>
                  <span style={{ color: "#68b3f6", fontWeight: 200 }}>.ai</span>
                </span>
                <span className="ghero-wordmark__sub">Incredoo Spaces · 360° Architecture</span>
              </div>
            </div>
          </div>
        </div>

        <div ref={hintRef} className="scroll-hint">
          <button
            type="button"
            className="scroll-hint__btn"
            aria-label={scrollHint}
            onClick={() => window.dispatchEvent(new Event("ghero:enter"))}
          >
            <svg
              className="scroll-hint__arrow"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M12 5v14M6 13l6 6 6-6" />
            </svg>
          </button>
          <span className="scroll-hint__label" aria-hidden="true">
            Scroll to enter
          </span>
        </div>
      </div>
    </section>
  );
}
