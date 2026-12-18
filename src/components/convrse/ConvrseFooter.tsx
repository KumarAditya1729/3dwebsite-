"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { DEFAULT_NAV_LINKS } from "@/data/convrseExperience";
import { SITE_INFO } from "@/data/site";
import { goToNavLink } from "./ConvrseNav";

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

interface VioletParticle {
  x: number;
  y: number;
  z: number;
  size: number;
  phase: number;
  violet: number;
}

function makeParticle(z: number): VioletParticle {
  return {
    x: (2 * Math.random() - 1) * 1.5,
    y: (2 * Math.random() - 1) * 1.3,
    z,
    size: 0.6 + 1.3 * Math.random(),
    phase: Math.random() * Math.PI * 2,
    violet: Math.random(),
  };
}

export function ConvrseFooter() {
  const footerRef = useRef<HTMLElement>(null);
  const sceneRef = useRef<HTMLDivElement>(null);
  const bgRef = useRef<HTMLDivElement>(null);
  const camRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isIn, setIsIn] = useState(false);

  useEffect(() => {
    const footer = footerRef.current;
    const scene = sceneRef.current;
    const bg = bgRef.current;
    const cam = camRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!footer || !scene || !bg || !cam || !canvas || !ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isMobileViewport =
      window.innerWidth < 768 ||
      (navigator.maxTouchPoints > 0 && Math.min(window.screen?.width || 9999, window.innerWidth) <= 900);
    const particles: VioletParticle[] = Array.from({ length: isMobileViewport ? 64 : 140 }, () =>
      makeParticle(0.22 + Math.random() * (1.6 - 0.22)),
    );

    let w = 0;
    let h = 0;
    let dpr = 1;
    let px = 0;
    let py = 0;
    let targetPx = 0;
    let targetPy = 0;
    let scrollFactor = 0;
    let raf = 0;
    let lastTime = 0;

    const drawParticles = (now: number, dt: number) => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      const count = particles.length;
      const offX = 0.06 * px;
      const offY = 0.04 * py;

      for (let i = 0; i < count; i++) {
        const p = particles[i];
        if (!reduced) {
          p.z -= 0.016 * dt;
          if (p.z < 0.22) Object.assign(p, makeParticle(1.6));
        }
        const invZ = 1 / Math.max(0.12, p.z - 0.22 * scrollFactor);
        const sway = 0.02 * Math.sin(0.0002 * now + p.phase);
        const sx = w / 2 + (p.x + sway - offX) * invZ * w * 0.5;
        const sy = h / 2 + (p.y + 0.6 * sway - offY) * invZ * h * 0.5;
        if (sx < -8 || sx > w + 8 || sy < -8 || sy > h + 8) continue;

        const alpha =
          0.5 *
          (0.2 + 0.8 * clamp01((1.6 - p.z) / (1.6 - 0.22))) *
          clamp01((1.6 - p.z) / 0.25) *
          clamp01((p.z - 0.22) / 0.2) *
          (0.8 + 0.2 * Math.sin(0.001 * now + 3 * p.phase));

        if (alpha < 0.01) continue;
        const r = Math.round(150 + 50 * (1 - p.violet));
        const g = Math.round(110 + 60 * (1 - p.violet));
        ctx.fillStyle = `rgba(${r},${g},255,${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(sx, sy, Math.min(2.6, p.size * invZ * 0.8), 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const resize = () => {
      const rect = scene.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, isMobileViewport ? 1 : 1.5);
      w = rect.width;
      h = rect.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      if (reduced) drawParticles(0, 0);
    };
    resize();

    const ro = new ResizeObserver(resize);
    ro.observe(scene);

    if (reduced) {
      const id = requestAnimationFrame(() => setIsIn(true));
      return () => {
        cancelAnimationFrame(id);
        ro.disconnect();
      };
    }

    const tick = (now: number) => {
      const dt = Math.min(0.05, lastTime ? (now - lastTime) / 1000 : 0);
      lastTime = now;

      const rect = footer.getBoundingClientRect();
      const targetScroll = clamp01((window.innerHeight - rect.top) / (0.9 * rect.height));
      const lerp = 1 - Math.exp(-3.5 * dt);
      px += (targetPx - px) * lerp;
      py += (targetPy - py) * lerp;
      scrollFactor += (targetScroll - scrollFactor) * lerp;

      bg.style.transform = `translate3d(${(-22 * px).toFixed(2)}px, ${(-12 * py).toFixed(2)}px, 0)`;
      cam.style.transform = `translate3d(${(8 * px).toFixed(2)}px, ${(4 * py).toFixed(2)}px, 0) scale(${(
        1 +
        0.04 * scrollFactor
      ).toFixed(4)})`;

      drawParticles(now, dt);
      raf = requestAnimationFrame(tick);
    };

    let isIntersecting = false;
    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };

    const startIfVisible = () => {
      if (!raf && isIntersecting && !document.hidden) {
        lastTime = 0;
        raf = requestAnimationFrame(tick);
      }
    };

    const onVisibility = () => {
      if (document.hidden) stop();
      else startIfVisible();
    };
    document.addEventListener("visibilitychange", onVisibility);

    const io = new IntersectionObserver(
      ([entry]) => {
        isIntersecting = entry.isIntersecting;
        if (isIntersecting) {
          startIfVisible();
        } else {
          stop();
        }
        if (entry.intersectionRatio >= 0.15) setIsIn(true);
      },
      { threshold: [0, 0.15] },
    );
    io.observe(footer);

    const onPointerMove = (e: PointerEvent) => {
      const rect = footer.getBoundingClientRect();
      targetPx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      targetPy = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    };
    const onPointerLeave = () => {
      targetPx = 0;
      targetPy = 0;
    };

    if (!isMobileViewport) {
      footer.addEventListener("pointermove", onPointerMove);
      footer.addEventListener("pointerleave", onPointerLeave);
    }

    return () => {
      stop();
      document.removeEventListener("visibilitychange", onVisibility);
      io.disconnect();
      ro.disconnect();
      if (!isMobileViewport) {
        footer.removeEventListener("pointermove", onPointerMove);
        footer.removeEventListener("pointerleave", onPointerLeave);
      }
    };
  }, []);

  const subRoutes = [
    { label: "5-Story 3D Tower", href: "/showroom" },
    { label: "All 12 Projects", href: "/projects" },
    { label: "Architecture & Interiors", href: "/architecture" },
    { label: "Services", href: "/services" },
  ];

  return (
    <footer ref={footerRef} className={`cfoot${isIn ? " is-in" : ""}`}>
      <div ref={sceneRef} className="cfoot__scene">
        <div ref={bgRef} className="cfoot__bg" aria-hidden="true">
          <div className="cfoot__wash" />
          <span className="cfoot__meteor" />
        </div>

        <canvas ref={canvasRef} className="cfoot__particles" aria-hidden="true" />

        <div className="cfoot__stage">
          <div className="cfoot__stage-in">
            <div ref={camRef} className="cfoot__cam">
              <div className="cfoot__glow" aria-hidden="true">
                <div className="cfoot__glow-core" />
              </div>
              <Image
                className="cfoot__building"
                src="/images/convrse/footer-tower.jpg"
                alt="A residential tower at night, its branch-like façade lit in violet and warm amber."
                width={1762}
                height={991}
                sizes="100vw"
                unoptimized
                draggable={false}
              />
            </div>
          </div>
        </div>

        <div className="cfoot__ground" aria-hidden="true" />

        <div className="cfoot__top cfoot__reveal" style={{ ["--i" as string]: 0 }}>
          <p className="cfoot__tagline">Join the world of {SITE_INFO.shortName}</p>
        </div>
      </div>

      <div className="cfoot__content">
        <nav
          className="cfoot__col cfoot__col--wide cfoot__reveal"
          style={{ ["--i" as string]: 1 }}
          aria-label="Footer"
        >
          <h3 className="cfoot__heading">Menu</h3>
          <ul className="cfoot__list cfoot__list--menu">
            {DEFAULT_NAV_LINKS.map((item) => (
              <li key={item.label}>
                <a
                  href={`#${item.scene ?? item.section}`}
                  onClick={(e) => {
                    e.preventDefault();
                    goToNavLink(item);
                  }}
                >
                  {item.label}
                </a>
              </li>
            ))}
            {subRoutes.map((route) => (
              <li key={route.href}>
                <Link href={route.href}>{route.label}</Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="cfoot__col cfoot__reveal" style={{ ["--i" as string]: 2 }}>
          <h3 className="cfoot__heading">Explore</h3>
          <ul className="cfoot__list">
            <li>
              <Link href="/xr-vr">360° VR Suite</Link>
            </li>
            <li>
              <Link href="/interiors">Curated Interiors</Link>
            </li>
            <li>
              <Link href="/about">About Studio</Link>
            </li>
            <li>
              <Link href="/journal">Journal</Link>
            </li>
          </ul>
        </div>

        <div className="cfoot__col cfoot__reveal" style={{ ["--i" as string]: 3 }}>
          <h3 className="cfoot__heading">Contact</h3>
          <p className="cfoot__copy">
            Stay close to what we’re building — immersive experiences for projects that aren’t built
            yet.
          </p>
          <a
            className="cfoot__cta"
            href="#contact"
            onClick={(e) => {
              e.preventDefault();
              goToNavLink({ label: "Contact", section: "contact" });
            }}
          >
            Let’s begin
          </a>
        </div>
      </div>

      <div className="cfoot__legal cfoot__reveal" style={{ ["--i" as string]: 4 }}>
        <address className="cfoot__company">
          {SITE_INFO.shortName} Spaces is presented by {SITE_INFO.companyName}
          <br />
          {SITE_INFO.location.address}
          <br />
          <a href={`mailto:${SITE_INFO.contact.email}`}>{SITE_INFO.contact.email}</a> ·{" "}
          <a href={SITE_INFO.contact.phones[0].href}>{SITE_INFO.contact.phones[0].label}</a>
        </address>
        <p>{SITE_INFO.copyright}. All rights reserved.</p>
      </div>

      <div className="cfoot__word" aria-hidden="true">
        <svg className="cfoot__word-svg" viewBox="0 0 1000 150" preserveAspectRatio="none">
          <defs>
            <linearGradient
              id="cfoot-word"
              gradientUnits="userSpaceOnUse"
              x1="0"
              x2="0"
              y1="0"
              y2="150"
            >
              <stop offset="0" stopColor="#d9d2ec" stopOpacity="0" />
              <stop offset="0.3" stopColor="#d9d2ec" stopOpacity="0.03" />
              <stop offset="0.65" stopColor="#e4def2" stopOpacity="0.16" />
              <stop offset="1" stopColor="#f3f0fa" stopOpacity="0.32" />
            </linearGradient>
          </defs>
          <text
            className="font-sans font-extrabold"
            x="0"
            y="142"
            textLength="1000"
            lengthAdjust="spacingAndGlyphs"
            fontSize="188"
            fill="url(#cfoot-word)"
          >
            INCREDOO
          </text>
        </svg>
      </div>

      <div className="cfoot__grain" aria-hidden="true" />
    </footer>
  );
}
