"use client";

import { useEffect, useRef, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import type { QualityProfile } from "@/store/useShowroomStore";

/**
 * Returns true when the browser tab is currently visible.
 * Used to pause WebGL frameloop ("never") when backgrounded so GPU/CPU
 * resources are immediately released.
 */
export function useDocumentVisible(): boolean {
  const [visible, setVisible] = useState<boolean>(() =>
    typeof document === "undefined" ? true : !document.hidden
  );

  useEffect(() => {
    if (typeof document === "undefined") return;
    const onVisibility = () => setVisible(!document.hidden);
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  return visible;
}

export function isMobileDevice(): boolean {
  if (typeof navigator === "undefined" || typeof window === "undefined") return false;
  return (
    /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) ||
    (navigator.maxTouchPoints > 0 && window.innerWidth < 1024)
  );
}

/**
 * Detects an appropriate initial QualityProfile based on hardware concurrency,
 * device memory, and WebGL renderer capabilities.
 */
export function detectHardwareQualityProfile(): QualityProfile {
  if (typeof navigator === "undefined" || typeof window === "undefined") {
    return "balanced";
  }

  const cores = navigator.hardwareConcurrency || 4;
  const mem = (navigator as Navigator & { deviceMemory?: number }).deviceMemory;
  const isMobile = isMobileDevice();

  if (isMobile || cores <= 4 || (typeof mem === "number" && mem <= 4)) {
    return "performance";
  }
  if (cores >= 8 && (typeof mem !== "number" || mem >= 8)) {
    return "high";
  }
  return "balanced";
}

/**
 * Computes a capped DPR tuple [min, max] for a given QualityProfile.
 */
export function getCappedDpr(profile: QualityProfile): [number, number] {
  if (profile === "high") return [1, 1.5];
  if (profile === "balanced") return [1, 1.25];
  return [1, 1];
}

/**
 * Monitors frame-time inside an R3F Canvas and invokes `onDowngrade` if
 * sustained frame-time degradation (> 40ms avg over 45 frames) is detected.
 */
export function AdaptivePerformanceMonitor({
  profile,
  onDowngrade,
}: {
  profile: QualityProfile;
  onDowngrade: (next: QualityProfile) => void;
}) {
  const { gl } = useThree();
  const framesRef = useRef({ count: 0, totalMs: 0, downgraded: false });

  useEffect(() => {
    // Reset monitor when profile changes manually
    framesRef.current = { count: 0, totalMs: 0, downgraded: false };
  }, [profile]);

  useFrame((_, delta) => {
    const frames = framesRef.current;
    if (frames.downgraded || profile === "performance") return;
    // Ignore huge deltas from tab-switching or initial mount
    if (delta > 0.25) return;

    frames.count += 1;
    frames.totalMs += delta * 1000;

    if (frames.count >= 45) {
      const avgMs = frames.totalMs / frames.count;
      frames.count = 0;
      frames.totalMs = 0;

      if (avgMs > 42) {
        frames.downgraded = true;
        const next: QualityProfile = profile === "high" ? "balanced" : "performance";
        // Also cap pixel ratio immediately on the active renderer
        gl.setPixelRatio(Math.min(window.devicePixelRatio || 1, next === "balanced" ? 1.25 : 1));
        onDowngrade(next);
      }
    }
  });

  return null;
}
