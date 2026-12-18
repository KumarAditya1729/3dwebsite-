"use client";

import { useMemo, useState } from "react";
import { OrbitControls } from "@react-three/drei";
import { ThreeDScene } from "./SceneLoader";
import { getProceduralMaterialMaps } from "./proceduralTextures";

type RevealStage = "linework" | "massing" | "rendered";

const STAGES: { id: RevealStage; step: string; label: string; note: string }[] = [
  {
    id: "linework",
    step: "01",
    label: "2D / 3D CAD Linework",
    note: "Spatial zoning, structural grid alignment, and dimensional planning prior to massing.",
  },
  {
    id: "massing",
    step: "02",
    label: "Architectural Massing",
    note: "Volumetric proportioning, overhang solar shading, and courtyard daylight orientation.",
  },
  {
    id: "rendered",
    step: "03",
    label: "Materialized Visualization",
    note: "Photorealistic travertine, concrete, timber, and glazing finishes calibrated in daylight.",
  },
];

function RevealModel({ stage }: { stage: RevealStage }) {
  const stoneMaps = useMemo(() => getProceduralMaterialMaps("stone"), []);
  const concreteMaps = useMemo(() => getProceduralMaterialMaps("concrete"), []);
  const timberMaps = useMemo(() => getProceduralMaterialMaps("timber"), []);

  const wireframe = stage === "linework";
  const isMassing = stage === "massing";

  return (
    <>
      <color attach="background" args={[wireframe ? "#141513" : "#1d1f1b"]} />
      <ambientLight intensity={wireframe ? 0.5 : 0.85} />
      <directionalLight position={[11, 13, 8]} intensity={wireframe ? 0.6 : 2.3} color="#ffe9cf" castShadow />

      <group position={[0, -0.9, 0]}>
        <gridHelper args={[14, 14, "#9a7b56", "#2f312b"]} />

        {/* Primary Volume */}
        <mesh position={[0, 0.2, 0]} castShadow receiveShadow>
          <boxGeometry args={[7.2, 0.35, 4.8]} />
          <meshStandardMaterial
            map={stage === "rendered" ? stoneMaps.map : undefined}
            color={wireframe ? "#9a7b56" : isMassing ? "#a5a096" : "#dfd4c1"}
            roughness={isMassing ? 0.9 : 0.72}
            wireframe={wireframe}
          />
        </mesh>

        <mesh position={[-1.1, 1.45, -0.4]} castShadow receiveShadow>
          <boxGeometry args={[4.4, 2.1, 3.2]} />
          <meshStandardMaterial
            map={stage === "rendered" ? concreteMaps.map : undefined}
            color={wireframe ? "#faf8f4" : isMassing ? "#b8b3aa" : "#cfc9be"}
            roughness={isMassing ? 0.92 : 0.84}
            wireframe={wireframe}
          />
        </mesh>

        <mesh position={[1.4, 1.45, 0.35]}>
          <boxGeometry args={[2.5, 2.0, 2.2]} />
          {wireframe ? (
            <meshBasicMaterial color="#b8976f" wireframe />
          ) : isMassing ? (
            <meshStandardMaterial color="#8f9491" transparent opacity={0.55} />
          ) : (
            <meshPhysicalMaterial color="#d4e1df" transparent opacity={0.36} roughness={0.08} />
          )}
        </mesh>

        <mesh position={[0.2, 2.75, -0.1]} castShadow receiveShadow>
          <boxGeometry args={[6.8, 0.25, 4.1]} />
          <meshStandardMaterial
            map={stage === "rendered" ? timberMaps.map : undefined}
            color={wireframe ? "#9a7b56" : isMassing ? "#8d887f" : "#7a5b3e"}
            roughness={0.65}
            wireframe={wireframe}
          />
        </mesh>
      </group>

      <OrbitControls enablePan={false} enableZoom={false} autoRotate autoRotateSpeed={0.45} />
    </>
  );
}

export function ArchitecturalRevealScene() {
  const [stage, setStage] = useState<RevealStage>("rendered");
  const activeStage = STAGES.find((s) => s.id === stage) ?? STAGES[2];

  return (
    <div className="grid grid-cols-1 gap-8 border border-charcoal-900/15 bg-charcoal-900 p-6 text-stone-50 lg:grid-cols-12 lg:p-10">
      <div className="flex flex-col justify-between gap-6 lg:col-span-5">
        <div>
          <p className="font-mono-label text-bronze-400">Architectural Reveal · 2D to 3D</p>
          <h3 className="mt-3 font-display text-3xl font-light tracking-tight md:text-4xl">
            From Spatial Linework to Built Expression
          </h3>
          <p className="mt-3 text-sm leading-relaxed text-stone-300">
            Toggle across stages to observe how Incredoo translates 2D architectural drawings and
            3D elevation massing into material-rich visualizations.
          </p>
        </div>

        <div className="space-y-2" role="group" aria-label="Architectural reveal stage">
          {STAGES.map((item) => {
            const active = item.id === stage;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setStage(item.id)}
                aria-pressed={active}
                className={`flex w-full items-center justify-between border px-4 py-3 text-left transition ${
                  active
                    ? "border-bronze-500 bg-bronze-500/15 text-stone-50"
                    : "border-stone-50/15 bg-charcoal-900/50 text-stone-300 hover:border-stone-50/35"
                }`}
              >
                <div>
                  <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-bronze-400">
                    {item.step}
                  </span>
                  <span className="ml-3 font-display text-xl">{item.label}</span>
                </div>
              </button>
            );
          })}
        </div>

        <p className="border-t border-stone-50/15 pt-4 text-sm text-stone-300">
          {activeStage.note}
        </p>
      </div>

      <div className="lg:col-span-7">
        <ThreeDScene
          camera={{ position: [7.5, 4.2, 8.6], fov: 36 }}
          className="h-[360px] w-full border border-stone-50/10 md:h-[460px]"
          badgeText={`Concept Reveal · ${activeStage.label}`}
          ariaLabel="Interactive architectural reveal transitioning from wireframe to PBR render"
        >
          <RevealModel stage={stage} />
        </ThreeDScene>
      </div>
    </div>
  );
}
