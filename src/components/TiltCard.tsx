"use client";

import { useEffect, useRef } from "react";
import { ensureGsapRegistered, usePrefersReducedMotion } from "@/lib/motion";

export interface TiltCardProps {
  children: React.ReactNode;
  className?: string;
  maxTilt?: number;
  sheenOpacity?: number;
  "data-reveal"?: string;
  "data-reveal-item"?: boolean;
}

/**
 * 3D perspective card tilt & moving specular sheen wrapper driven by GSAP quickTo.
 * Automatically degrades cleanly on touch devices and prefers-reduced-motion.
 */
export function TiltCard({
  children,
  className = "",
  maxTilt = 4.2,
  sheenOpacity = 0.16,
  "data-reveal": dataReveal,
  "data-reveal-item": dataRevealItem,
}: TiltCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const sheenRef = useRef<HTMLDivElement>(null);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    const card = cardRef.current;
    const sheen = sheenRef.current;
    if (!card || reducedMotion) return;
    if (typeof window !== "undefined" && window.matchMedia("(pointer: coarse)").matches) return;

    const gsap = ensureGsapRegistered();
    gsap.set(card, { transformPerspective: 1100, transformStyle: "preserve-3d" });

    const rxTo = gsap.quickTo(card, "rotateX", { duration: 0.45, ease: "power3.out" });
    const ryTo = gsap.quickTo(card, "rotateY", { duration: 0.45, ease: "power3.out" });
    const scaleTo = gsap.quickTo(card, "scale", { duration: 0.45, ease: "power3.out" });
    const sheenOpacityTo = sheen
      ? gsap.quickTo(sheen, "opacity", { duration: 0.35, ease: "power2.out" })
      : null;

    const onPointerEnter = () => {
      gsap.set(card, { transformPerspective: 1100, transformStyle: "preserve-3d" });
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = card.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;

      rxTo(-ny * maxTilt * 2);
      ryTo(nx * maxTilt * 2);
      scaleTo(1.012);

      if (sheen && sheenOpacityTo) {
        const px = Math.round(((e.clientX - rect.left) / rect.width) * 100);
        const py = Math.round(((e.clientY - rect.top) / rect.height) * 100);
        sheen.style.background = `radial-gradient(circle at ${px}% ${py}%, rgba(184, 151, 111, ${sheenOpacity}), transparent 62%)`;
        sheenOpacityTo(1);
      }
    };

    const onPointerLeave = () => {
      rxTo(0);
      ryTo(0);
      scaleTo(1);
      if (sheenOpacityTo) sheenOpacityTo(0);
    };

    card.addEventListener("pointerenter", onPointerEnter);
    card.addEventListener("pointermove", onPointerMove);
    card.addEventListener("pointerleave", onPointerLeave);

    return () => {
      card.removeEventListener("pointerenter", onPointerEnter);
      card.removeEventListener("pointermove", onPointerMove);
      card.removeEventListener("pointerleave", onPointerLeave);
    };
  }, [maxTilt, reducedMotion, sheenOpacity]);

  return (
    <div
      ref={cardRef}
      data-reveal={dataReveal}
      data-reveal-item={dataRevealItem ? "" : undefined}
      className={`relative will-change-transform ${className}`}
    >
      {children}
      <div
        ref={sheenRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-20 opacity-0 transition-opacity"
      />
    </div>
  );
}
