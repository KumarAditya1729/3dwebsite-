"use client";

import { useState } from "react";
import { Environment, OrbitControls } from "@react-three/drei";
import { ThreeDScene } from "./SceneLoader";
import { SkyAtmosphere } from "./SkyAtmosphere";
import { LightingController } from "./LightingController";
import { Tower25Model } from "./Tower25Model";
import { LightingPresetId } from "./proceduralTextures";

export type FloorLevelId = "all" | "podium" | "residences" | "penthouse" | "exploded";

interface FloorConfig {
  id: FloorLevelId;
  code: string;
  label: string;
  program: string;
  summary: string;
}

const FLOOR_CONFIGS: FloorConfig[] = [
  {
    id: "all",
    code: "L01–25",
    label: "25-Storey Tower Envelope",
    program: "Complete Highrise Massing",
    summary:
      "Full 25-floor structural frame with chamfered cantilevered balconies, vertical bronze fins, and reflecting plaza.",
  },
  {
    id: "podium",
    code: "L00–02",
    label: "Arrival Podium & Plaza",
    program: "Porte-Cochère · Lobby · Water Court",
    summary:
      "Travertine arrival plinth with double-height glazed lobby and infinity reflecting pool.",
  },
  {
    id: "residences",
    code: "L03–22",
    label: "Residential Floors & Sky Void",
    program: "Apartment Plates · Floor 14 Sky Deck",
    summary:
      "Alternating cantilevered balcony rhythms and daylight-oriented apartment floor plates.",
  },
  {
    id: "penthouse",
    code: "L24–25",
    label: "Sky Penthouse Interior",
    program: "Open Curtain Wall · Furnished Suite",
    summary:
      "Sliding panoramic curtain wall reveals the furnished penthouse lounge inside the 25th floor.",
  },
  {
    id: "exploded",
    code: "EXP",
    label: "Exploded 25-Floor Stack",
    program: "Vertical Structural Separation",
    summary:
      "Separates all 25 structural floor slabs vertically to inspect core alignment and slab hierarchy.",
  },
];

function TowerExplorerScene({
  activeFloor,
  lighting,
}: {
  activeFloor: FloorLevelId;
  lighting: LightingPresetId;
}) {
  const isPenthouse = activeFloor === "penthouse";
  const isPodium = activeFloor === "podium";

  return (
    <>
      <SkyAtmosphere
        lighting={lighting}
        fogNear={55}
        fogFar={175}
        shadowExtent={24}
        shadowFar={130}
      />

      <Environment
        files={
          lighting === "night" || lighting === "golden"
            ? "/hdr/modern_evening_street_1k.hdr"
            : "/hdr/kloofendal_48d_partly_cloudy_puresky_1k.hdr"
        }
        environmentIntensity={lighting === "night" ? 0.55 : 0.85}
        frames={1}
        resolution={96}
      />

      <group position={[0, isPenthouse ? -29 : isPodium ? -1 : -14, 0]}>
        <Tower25Model
          lighting={lighting}
          penthouseOpen={isPenthouse ? 1 : 0}
          exploded={activeFloor === "exploded"}
          highlightZone={
            isPodium
              ? "podium"
              : activeFloor === "residences"
                ? "residences"
                : isPenthouse
                  ? "penthouse"
                  : "all"
          }
        />
      </group>

      <OrbitControls
        enablePan={false}
        minDistance={7}
        maxDistance={48}
        minPolarAngle={Math.PI / 6}
        maxPolarAngle={Math.PI / 2.02}
      />
    </>
  );
}

export function FloorSelector({
  value,
  onChange,
}: {
  value: FloorLevelId;
  onChange: (floor: FloorLevelId) => void;
}) {
  return (
    <div className="space-y-2" role="group" aria-label="25-storey building floor selector">
      {FLOOR_CONFIGS.map((floor) => {
        const selected = value === floor.id;
        return (
          <button
            key={floor.id}
            type="button"
            onClick={() => onChange(floor.id)}
            aria-pressed={selected}
            className={`flex w-full items-center justify-between border px-4 py-3 text-left transition ${
              selected
                ? "border-bronze-500 bg-bronze-500/15 text-stone-50"
                : "border-stone-50/15 bg-charcoal-900/50 text-stone-300 hover:border-stone-50/35 hover:text-stone-50"
            }`}
          >
            <div>
              <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-bronze-400">
                {floor.code}
              </span>
              <span className="ml-3 font-display text-xl">{floor.label}</span>
            </div>
            <span className="hidden font-mono text-[10px] uppercase tracking-[0.14em] text-stone-400 sm:inline">
              {floor.program}
            </span>
          </button>
        );
      })}
    </div>
  );
}

export function BuildingExplorer() {
  const [activeFloor, setActiveFloor] = useState<FloorLevelId>("all");
  const [lighting, setLighting] = useState<LightingPresetId>("golden");
  const current = FLOOR_CONFIGS.find((f) => f.id === activeFloor) ?? FLOOR_CONFIGS[0];

  return (
    <div className="grid grid-cols-1 gap-8 border border-stone-50/15 bg-charcoal-900 p-6 text-stone-50 lg:grid-cols-12 lg:p-10">
      <div className="flex flex-col justify-between gap-6 lg:col-span-5">
        <div>
          <p className="font-mono-label text-bronze-400">25-Storey Building Explorer · Concept</p>
          <h3 className="mt-3 font-display text-3xl font-light tracking-tight md:text-4xl">
            Highrise Stacking &amp; Penthouse Suite
          </h3>
          <p className="mt-3 text-sm leading-relaxed text-stone-300">
            Inspect the 25-storey architectural frame from arrival podium up to the furnished Floor
            24–25 sky penthouse, or explode the structural floor plates vertically.
          </p>
        </div>

        <FloorSelector value={activeFloor} onChange={setActiveFloor} />

        <LightingController value={lighting} onChange={setLighting} compact />

        <div className="border-t border-stone-50/15 pt-4">
          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-bronze-400">
            Active Focus · {current.label}
          </p>
          <p className="mt-1.5 text-sm leading-relaxed text-stone-300">{current.summary}</p>
        </div>
      </div>

      <div className="lg:col-span-7">
        <ThreeDScene
          camera={{ position: [22, 8, 28], fov: 38 }}
          className="h-[420px] w-full border border-stone-50/10 md:h-[540px]"
          badgeText="25-Storey Tower Explorer · Drag & Scroll"
          ariaLabel="Interactive 3D 25-storey building explorer"
        >
          <TowerExplorerScene activeFloor={activeFloor} lighting={lighting} />
        </ThreeDScene>
      </div>
    </div>
  );
}
