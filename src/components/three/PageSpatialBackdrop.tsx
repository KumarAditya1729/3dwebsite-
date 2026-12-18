"use client";

import React, {
  Component,
  ReactNode,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import * as THREE from "three";
import { Canvas, useFrame } from "@react-three/fiber";
import { usePrefersReducedMotion, useWebGLSupported } from "@/lib/motion";
import { useDocumentVisible } from "@/lib/performanceEngine";

export type BackdropMotif =
  | "colonnade"
  | "pavilion"
  | "portal"
  | "masterplan"
  | "compass"
  | "vault"
  | "folios"
  | "datum";

export type BackdropTheme = "ivory" | "obsidian";

const emptySubscribe = () => () => {};

class BackdropErrorBoundary extends Component<
  { children: ReactNode; fallback: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    return this.state.hasError ? this.props.fallback : this.props.children;
  }
}

function SpatialBackdropRig({
  motif,
  theme,
  pointerRef,
  reducedMotion,
}: {
  motif: BackdropMotif;
  theme: BackdropTheme;
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
  reducedMotion: boolean;
}) {
  const rootRef = useRef<THREE.Group>(null);
  const kineticRingRef = useRef<THREE.Group>(null);
  const floatSlabRef = useRef<THREE.Mesh>(null);

  const isObsidian = theme === "obsidian";
  const wireColor = isObsidian ? "#b8976f" : "#9a7b56";
  const frameColor = isObsidian ? "#f3efe8" : "#2b2d28";
  const slabColor = isObsidian ? "#242723" : "#e7e0d3";
  const bronzeColor = isObsidian ? "#c49e72" : "#9a7b56";

  const frameOffsets = useMemo(() => [-3.6, -1.8, 0, 1.8, 3.6], []);
  const masterplanBlocks = useMemo(
    () => [
      { pos: [-2.2, 0.5, -0.6] as [number, number, number], size: [0.9, 1.4, 0.9] as [number, number, number] },
      { pos: [-0.8, 0.9, 0.4] as [number, number, number], size: [0.85, 2.2, 0.85] as [number, number, number] },
      { pos: [0.6, 0.4, -0.3] as [number, number, number], size: [1.3, 1.1, 1.0] as [number, number, number] },
      { pos: [2.1, 0.7, 0.5] as [number, number, number], size: [0.95, 1.75, 0.9] as [number, number, number] },
      { pos: [3.4, 0.35, -0.7] as [number, number, number], size: [1.1, 0.9, 1.1] as [number, number, number] },
    ],
    [],
  );

  useFrame(({ clock, camera }) => {
    const t = reducedMotion ? 0 : clock.getElapsedTime();
    const px = pointerRef.current.x;
    const py = pointerRef.current.y;

    // Subtle camera drift + pointer parallax
    const targetCamX = 2.8 + px * 0.95 + Math.sin(t * 0.18) * 0.35;
    const targetCamY = 1.65 + py * 0.48 + Math.cos(t * 0.14) * 0.18;
    camera.position.x = THREE.MathUtils.lerp(camera.position.x, targetCamX, 0.04);
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, targetCamY, 0.04);
    camera.lookAt(1.4, 0.3, 0);

    if (rootRef.current && !reducedMotion) {
      rootRef.current.rotation.y = THREE.MathUtils.lerp(
        rootRef.current.rotation.y,
        px * 0.12 + Math.sin(t * 0.15) * 0.04,
        0.04,
      );
      rootRef.current.rotation.x = THREE.MathUtils.lerp(
        rootRef.current.rotation.x,
        -py * 0.06,
        0.04,
      );
    }

    if (kineticRingRef.current && !reducedMotion) {
      kineticRingRef.current.rotation.z = t * 0.09;
      kineticRingRef.current.rotation.x = Math.PI / 3 + Math.sin(t * 0.25) * 0.08;
    }

    if (floatSlabRef.current && !reducedMotion) {
      floatSlabRef.current.position.y = 0.35 + Math.sin(t * 0.65) * 0.09;
    }
  });

  return (
    <>
      <color attach="background" args={[isObsidian ? "#141513" : "#faf8f4"]} />
      <ambientLight intensity={isObsidian ? 0.55 : 0.9} color={isObsidian ? "#d8cfc1" : "#fff9f0"} />
      <directionalLight
        position={[6, 8, 5]}
        intensity={isObsidian ? 1.8 : 1.4}
        color={isObsidian ? "#ffcf96" : "#fff1dc"}
      />
      <directionalLight
        position={[-6, 3, -4]}
        intensity={0.55}
        color={isObsidian ? "#6e8bb0" : "#b8cce0"}
      />

      {/* Offset far right so left-aligned H1 headlines stay 100% uncluttered and sharp */}
      <group ref={rootRef} position={[4.8, -0.35, -1.6]}>
        {/* Whisper-light Architectural Datum Grid Plane */}
        <gridHelper
          args={[14, 14, wireColor, isObsidian ? "#252724" : "#e6dfd3"]}
          position={[0, -1.35, 0]}
        />

        {/* Delicate Bronze Concentric Azimuth Rings */}
        <mesh position={[0, -0.65, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[2.35, 2.38, 72]} />
          <meshStandardMaterial
            color={bronzeColor}
            emissive={bronzeColor}
            emissiveIntensity={isObsidian ? 0.55 : 0.16}
            metalness={0.85}
            roughness={0.25}
            side={THREE.DoubleSide}
          />
        </mesh>
        <mesh position={[0, -0.65, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[3.4, 3.42, 72]} />
          <meshBasicMaterial color={wireColor} transparent opacity={0.24} side={THREE.DoubleSide} />
        </mesh>

        {/* Minimalist Hairline Architectural Vertical Brise-Soleil Fins (never bulky grey boxes) */}
        {(motif === "colonnade" || motif === "vault" || motif === "pavilion" || motif === "folios") && (
          <group ref={floatSlabRef}>
            {frameOffsets.map((x, i) => (
              <mesh key={i} position={[x * 0.45, 0.25, i * -0.4]}>
                <boxGeometry args={[0.035, 2.9, 0.18]} />
                <meshStandardMaterial
                  color={i % 2 === 0 ? bronzeColor : slabColor}
                  metalness={i % 2 === 0 ? 0.85 : 0.2}
                  roughness={0.35}
                  transparent
                  opacity={0.48}
                />
              </mesh>
            ))}
          </group>
        )}

        {(motif === "portal" || motif === "compass") && (
          <group ref={kineticRingRef}>
            <mesh>
              <torusGeometry args={[2.1, 0.018, 16, 72]} />
              <meshStandardMaterial
                color={bronzeColor}
                emissive={bronzeColor}
                emissiveIntensity={isObsidian ? 0.75 : 0.18}
                metalness={0.88}
                roughness={0.22}
              />
            </mesh>
            <mesh rotation={[Math.PI / 2.4, 0.3, 0]}>
              <torusGeometry args={[1.55, 0.014, 16, 64]} />
              <meshStandardMaterial
                color={frameColor}
                metalness={0.65}
                roughness={0.32}
                transparent
                opacity={0.6}
              />
            </mesh>
          </group>
        )}

        {(motif === "masterplan" || motif === "datum") && (
          <group ref={floatSlabRef}>
            {masterplanBlocks.map((b, i) => (
              <mesh key={i} position={[b.pos[0] * 0.65, b.pos[1] * 0.5, b.pos[2] * 0.65]}>
                <boxGeometry args={[b.size[0] * 0.5, b.size[1] * 0.55, b.size[2] * 0.5]} />
                <meshStandardMaterial
                  color={i === 1 ? bronzeColor : slabColor}
                  metalness={i === 1 ? 0.75 : 0.15}
                  roughness={0.45}
                  transparent
                  opacity={0.32}
                />
              </mesh>
            ))}
          </group>
        )}
      </group>
    </>
  );
}

export interface PageSpatialBackdropProps {
  motif?: BackdropMotif;
  theme?: BackdropTheme;
  className?: string;
}

/**
 * Lightweight, mouse-reactive 3D architectural backdrop for internal page heroes.
 * Automatically pauses offscreen via IntersectionObserver and falls back cleanly without WebGL.
 */
export function PageSpatialBackdrop({
  motif = "colonnade",
  theme = "ivory",
  className = "",
}: PageSpatialBackdropProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const pointerRef = useRef({ x: 0, y: 0 });
  const [inView, setInView] = useState(true);

  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
  const webglSupported = useWebGLSupported();
  const docVisible = useDocumentVisible();
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { rootMargin: "120px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (reducedMotion || !inView) return;
    const onPointerMove = (e: PointerEvent) => {
      pointerRef.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointerRef.current.y = -((e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    return () => window.removeEventListener("pointermove", onPointerMove);
  }, [reducedMotion, inView]);

  const isObsidian = theme === "obsidian";

  const gradientFallback = (
    <div
      className={`absolute inset-0 ${
        isObsidian
          ? "bg-gradient-to-br from-charcoal-900 via-charcoal-800 to-charcoal-900"
          : "bg-gradient-to-br from-stone-50 via-stone-100 to-stone-200/75"
      }`}
    />
  );

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
    >
      {!mounted || !webglSupported ? (
        gradientFallback
      ) : (
        <BackdropErrorBoundary fallback={gradientFallback}>
          <Canvas
            dpr={[1, 1.5]}
            frameloop={!inView || !docVisible ? "never" : reducedMotion ? "demand" : "always"}
            camera={{ position: [2.8, 1.65, 7.2], fov: 38, near: 0.1, far: 60 }}
            gl={{ antialias: true, powerPreference: "high-performance", alpha: false }}
          >
            <SpatialBackdropRig
              motif={motif}
              theme={theme}
              pointerRef={pointerRef}
              reducedMotion={reducedMotion}
            />
          </Canvas>
        </BackdropErrorBoundary>
      )}

      {/* High-contrast legibility scrim keeping all foreground typography razor-sharp */}
      <div
        className={`absolute inset-0 ${
          isObsidian
            ? "bg-gradient-to-r from-charcoal-900 via-charcoal-900/86 to-charcoal-900/50"
            : "bg-gradient-to-r from-stone-50 via-stone-50/90 to-stone-50/48"
        }`}
      />
    </div>
  );
}
