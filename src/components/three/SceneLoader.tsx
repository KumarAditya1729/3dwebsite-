"use client";

import React, { Component, ReactNode, useEffect, useRef, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import { Canvas } from "@react-three/fiber";
import { usePrefersReducedMotion, useWebGLSupported } from "@/lib/motion";
import { useDocumentVisible } from "@/lib/performanceEngine";

const emptySubscribe = () => () => {};

interface ErrorBoundaryState {
  hasError: boolean;
}

class SceneErrorBoundary extends Component<{ children: ReactNode; fallback: ReactNode }, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

export function SceneLoader({ label = "Initializing Spatial Environment" }: { label?: string }) {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center bg-charcoal-900/95 p-6 text-center text-stone-200">
      <div className="h-px w-24 overflow-hidden bg-stone-50/20">
        <div className="h-full w-1/2 animate-pulse bg-bronze-400" />
      </div>
      <p className="mt-4 font-mono text-[10px] uppercase tracking-[0.22em] text-stone-400">
        {label}
      </p>
    </div>
  );
}

export function ScenePosterFallback({
  image = "/images/concept/hero-pavilion.jpg",
  caption = "Architectural Concept Study — Static Elevation Fallback",
}: {
  image?: string;
  caption?: string;
}) {
  return (
    <div className="relative h-full w-full overflow-hidden bg-charcoal-900">
      <Image
        src={image}
        alt={caption}
        fill
        className="object-cover opacity-85"
        sizes="(max-width: 768px) 100vw, 80vw"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-charcoal-900/80 via-charcoal-900/20 to-transparent" />
      <span className="absolute bottom-4 left-4 border border-stone-50/20 bg-charcoal-900/75 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-stone-200">
        {caption}
      </span>
    </div>
  );
}

export interface ThreeDSceneProps {
  children: ReactNode;
  camera?: { position: [number, number, number]; fov?: number };
  className?: string;
  fallbackImage?: string;
  fallbackCaption?: string;
  badgeText?: string;
  shadows?: boolean;
  ariaLabel?: string;
}

export function ThreeDScene({
  children,
  camera = { position: [9, 4.5, 11], fov: 38 },
  className = "h-[480px] w-full",
  fallbackImage = "/images/concept/hero-pavilion.jpg",
  fallbackCaption = "Demo Concept Architecture — Static Fallback",
  badgeText = "Interactive 3D · Demo Concept Model",
  shadows = true,
  ariaLabel = "Interactive 3D architectural visualization",
}: ThreeDSceneProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(true);
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
  const webglSupported = useWebGLSupported();
  const reducedMotion = usePrefersReducedMotion();
  const docVisible = useDocumentVisible();

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setInView(entry.isIntersecting);
      },
      { rootMargin: "150px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const fallback = <ScenePosterFallback image={fallbackImage} caption={fallbackCaption} />;

  return (
    <div
      ref={containerRef}
      role="region"
      aria-label={ariaLabel}
      className={`relative overflow-hidden bg-charcoal-900 ${className}`}
    >
      {!mounted ? (
        <SceneLoader />
      ) : !webglSupported ? (
        fallback
      ) : (
        <SceneErrorBoundary fallback={fallback}>
          <Canvas
            shadows={shadows}
            dpr={[1, 1.5]}
            frameloop={!inView || !docVisible ? "never" : reducedMotion ? "demand" : "always"}
            camera={{ position: camera.position, fov: camera.fov ?? 38, near: 0.1, far: 260 }}
            gl={{
              antialias: true,
              powerPreference: "high-performance",
              alpha: false,
              toneMapping: 4, // THREE.ACESFilmicToneMapping
            }}
          >
            {children}
          </Canvas>
        </SceneErrorBoundary>
      )}

      {badgeText && (
        <div className="pointer-events-none absolute bottom-4 right-4 z-10 border border-stone-50/15 bg-charcoal-900/75 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.18em] text-stone-200 backdrop-blur-sm">
          {badgeText}
        </div>
      )}
    </div>
  );
}
