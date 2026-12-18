"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { Html, OrbitControls } from "@react-three/drei";
import { EffectComposer, Bloom, ToneMapping } from "@react-three/postprocessing";
import { ToneMappingMode } from "postprocessing";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import { Compass, Eye } from "lucide-react";
import { ThreeDScene } from "./SceneLoader";
import { SkyAtmosphere } from "./SkyAtmosphere";
import { LightingController } from "./LightingController";
import { LuxuryInteriorModel } from "./LuxuryInteriorModel";
import { LightingPresetId } from "./proceduralTextures";

export interface XRViewpoint {
  id: string;
  code: string;
  label: string;
  cameraPos: [number, number, number];
  target: [number, number, number];
  hotspotPos: [number, number, number];
  description: string;
}

const VIEWPOINTS: XRViewpoint[] = [
  {
    id: "lounge",
    code: "VP-01",
    label: "Living Lounge Sofa",
    cameraPos: [-2.6, 1.45, 3.3],
    target: [0.1, 0.9, -0.8],
    hotspotPos: [-0.3, 0.8, 0.6],
    description:
      "Eye-level perspective inspecting the L-shaped bouclé sofa, woven area rug, and sculptural travertine coffee table.",
  },
  {
    id: "hearth",
    code: "VP-02",
    label: "Calacatta Fireplace Hearth",
    cameraPos: [1.9, 1.4, 1.6],
    target: [-0.4, 1.2, -3.0],
    hotspotPos: [-0.2, 1.35, -2.7],
    description:
      "Evaluate backlit Calacatta marble veining, fluted smoked-oak paneling, and warm cove illumination.",
  },
  {
    id: "chandelier",
    code: "VP-03",
    label: "Chandelier & Brass Lamp",
    cameraPos: [-3.1, 1.25, -1.2],
    target: [0.4, 1.75, -0.4],
    hotspotPos: [0.1, 2.55, -0.6],
    description:
      "Inspect ceiling soffit height, halo luminaire glow, and custom furniture scale prior to execution.",
  },
  {
    id: "panorama",
    code: "VP-04",
    label: "Panoramic Window Wall",
    cameraPos: [-1.4, 1.55, -2.1],
    target: [4.2, 1.4, 0.2],
    hotspotPos: [4.4, 1.65, 0.0],
    description:
      "Check floor-to-ceiling low-iron glazing, sheer pleated linen drapery, and indoor botanical placement.",
  },
];

function CameraGlide({
  activeViewpoint,
  controlsRef,
}: {
  activeViewpoint: XRViewpoint;
  controlsRef: React.RefObject<OrbitControlsImpl | null>;
}) {
  const { camera } = useThree();
  const desiredPos = useMemo(
    () => new THREE.Vector3(...activeViewpoint.cameraPos),
    [activeViewpoint.cameraPos],
  );
  const desiredTarget = useMemo(
    () => new THREE.Vector3(...activeViewpoint.target),
    [activeViewpoint.target],
  );
  const isTransitioning = useRef(false);

  useEffect(() => {
    isTransitioning.current = true;
  }, [activeViewpoint.id]);

  useFrame(({ frameloop }, delta) => {
    if (!isTransitioning.current) return;
    const step = frameloop === "demand" ? 1 : Math.min(1, delta * 3.8);
    camera.position.lerp(desiredPos, step);
    if (controlsRef.current) {
      controlsRef.current.target.lerp(desiredTarget, step);
      controlsRef.current.update();
    }
    if (step === 1 || camera.position.distanceTo(desiredPos) < 0.06) {
      isTransitioning.current = false;
    }
  });

  return null;
}

function XRSuiteModel({
  lighting,
  activeViewpoint,
  onSelectViewpoint,
}: {
  lighting: LightingPresetId;
  activeViewpoint: XRViewpoint;
  onSelectViewpoint: (vp: XRViewpoint) => void;
}) {
  const controlsRef = useRef<OrbitControlsImpl | null>(null);

  return (
    <>
      <SkyAtmosphere
        lighting={lighting}
        fogNear={55}
        fogFar={175}
        shadowExtent={10}
        shadowFar={80}
        domeRadius={140}
        toneMappingManagedByComposer
      />

      <CameraGlide activeViewpoint={activeViewpoint} controlsRef={controlsRef} />

      <group position={[0, 0, 0]}>
        <LuxuryInteriorModel
          materialId="marble"
          lighting={lighting}
          showEnclosure
          showGlassCurtainWall
          curtainWallOpacity={0.22}
        />

        {/* Interactive 3D Hotspots */}
        {VIEWPOINTS.map((vp) => {
          const isCurrent = vp.id === activeViewpoint.id;
          return (
            <Html key={vp.id} position={vp.hotspotPos} center distanceFactor={9} zIndexRange={[5, 0]}>
              <button
                type="button"
                onClick={() => onSelectViewpoint(vp)}
                aria-label={`Move XR camera to ${vp.label}`}
                className={`group flex items-center gap-1.5 whitespace-nowrap border px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.14em] transition shadow-md ${
                  isCurrent
                    ? "border-bronze-400 bg-bronze-500 text-stone-50"
                    : "border-stone-50/40 bg-charcoal-900/85 text-stone-100 hover:border-bronze-400"
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    isCurrent ? "bg-stone-50" : "bg-bronze-400"
                  }`}
                />
                <span>{vp.code}</span>
              </button>
            </Html>
          );
        })}
      </group>

      <OrbitControls
        ref={controlsRef}
        enablePan={false}
        minDistance={1.8}
        maxDistance={7.8}
        minPolarAngle={Math.PI / 4}
        maxPolarAngle={Math.PI / 2.02}
      />

      <EffectComposer multisampling={0}>
        <Bloom intensity={0.36} luminanceThreshold={0.95} luminanceSmoothing={0.22} mipmapBlur />
        <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
      </EffectComposer>
    </>
  );
}

export function XRExperience() {
  const [activeViewpoint, setActiveViewpoint] = useState<XRViewpoint>(VIEWPOINTS[0]);
  const [lighting, setLighting] = useState<LightingPresetId>("golden");

  return (
    <div className="border border-stone-50/15 bg-charcoal-900 p-6 text-stone-50 lg:p-10">
      <div className="mb-6 flex flex-col justify-between gap-4 border-b border-stone-50/15 pb-6 lg:flex-row lg:items-end">
        <div>
          <div className="inline-flex items-center gap-2 border border-bronze-400/50 bg-bronze-500/10 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.18em] text-bronze-400">
            <Eye className="h-3.5 w-3.5" />
            <span>Demo Concept Preview · Not a Client Deliverable</span>
          </div>
          <h3 className="mt-3 font-display text-3xl font-light tracking-tight md:text-4xl">
            Interactive 360° VR Penthouse Suite Walkthrough
          </h3>
        </div>

        <div className="w-full max-w-md">
          <LightingController value={lighting} onChange={setLighting} compact />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <ThreeDScene
            camera={{ position: VIEWPOINTS[0].cameraPos, fov: 50 }}
            className="h-[400px] w-full border border-stone-50/15 md:h-[520px]"
            badgeText="360° VR Suite · Drag to Look · Click Hotspots"
            ariaLabel="Interactive 360 VR concept interior walkthrough"
          >
            <XRSuiteModel
              lighting={lighting}
              activeViewpoint={activeViewpoint}
              onSelectViewpoint={setActiveViewpoint}
            />
          </ThreeDScene>
        </div>

        <div className="flex flex-col justify-between gap-6 lg:col-span-4">
          <div className="space-y-2.5" role="group" aria-label="360 walkthrough viewpoints">
            <p className="font-mono-label text-bronze-400">Walkthrough Viewpoints</p>
            {VIEWPOINTS.map((vp) => {
              const selected = vp.id === activeViewpoint.id;
              return (
                <button
                  key={vp.id}
                  type="button"
                  onClick={() => setActiveViewpoint(vp)}
                  aria-pressed={selected}
                  className={`flex w-full items-center justify-between border px-4 py-3 text-left transition ${
                    selected
                      ? "border-bronze-500 bg-bronze-500/15 text-stone-50"
                      : "border-stone-50/15 bg-charcoal-800/60 text-stone-300 hover:border-stone-50/35"
                  }`}
                >
                  <div>
                    <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-bronze-400">
                      {vp.code}
                    </span>
                    <span className="ml-3 font-display text-xl">{vp.label}</span>
                  </div>
                  <Compass className="h-4 w-4 text-bronze-400" />
                </button>
              );
            })}
          </div>

          <div className="border-t border-stone-50/15 pt-5">
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-stone-400">
              Viewpoint Focus
            </p>
            <p className="mt-2 text-sm leading-relaxed text-stone-200">
              {activeViewpoint.description}
            </p>
            <p className="mt-3 text-xs leading-relaxed text-stone-400">
              Incredoo’s VR Design Suite enables real-scale review across VR headsets and mobile
              devices prior to construction.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
