"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { Environment, Html, OrbitControls } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import {
  BUILDING_CONFIG,
  getFloorConfig,
  type ApartmentUnit,
  type FloorConfig,
} from "@/data/showroom";
import { useShowroomStore } from "@/store/useShowroomStore";
import {
  createArchitecturalMaterialPalette,
  type ArchitecturalMaterialPalette,
} from "@/lib/architecturalMaterials";
import {
  createInteriorParallaxGlassMaterial,
  updateInteriorParallaxMaterial,
} from "@/lib/architecturalWindowShader";
import {
  type LightingPresetId,
} from "@/components/three/proceduralTextures";
import { SkyAtmosphere } from "@/components/three/SkyAtmosphere";
import { BotanicalSiteTrees, type SiteTreePlacement } from "./BotanicalSiteTrees";
import { GltfFurniture } from "./FurnitureModels";

let sharedMarqueeTex: THREE.CanvasTexture | null = null;
function getTowerMarqueeTexture(): THREE.CanvasTexture | null {
  if (sharedMarqueeTex) return sharedMarqueeTex;
  if (typeof document === "undefined") return null;
  const c = document.createElement("canvas");
  c.width = 768;
  c.height = 128;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#f2ebe0";
  ctx.fillRect(0, 0, 768, 128);
  ctx.strokeStyle = "#b89662";
  ctx.lineWidth = 4;
  ctx.strokeRect(8, 8, 752, 112);
  ctx.fillStyle = "#1c222b";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = "600 44px system-ui, -apple-system, sans-serif";
  ctx.fillText("INCREDOO RESIDENCES", 384, 66);
  sharedMarqueeTex = new THREE.CanvasTexture(c);
  sharedMarqueeTex.colorSpace = THREE.SRGBColorSpace;
  return sharedMarqueeTex;
}

const ESTATE_TREES: SiteTreePlacement[] = [
  { pos: [-23.5, 0.2, 13.5], height: 6.2, variant: "jacaranda" },
  { pos: [-24.5, 0.2, 3.5], height: 5.4, variant: "cypress" },
  { pos: [-23.8, 0.2, -7.5], height: 6.8, variant: "jacaranda" },
  { pos: [-23.0, 0.2, -16.0], height: 5.1, variant: "olive" },
  { pos: [23.5, 0.2, 13.5], height: 6.4, variant: "jacaranda" },
  { pos: [24.2, 0.2, 4.0], height: 5.6, variant: "olive" },
  { pos: [23.6, 0.2, -7.0], height: 6.6, variant: "jacaranda" },
  { pos: [23.2, 0.2, -16.0], height: 5.2, variant: "cypress" },
  { pos: [-10.2, 0.08, 14.4], height: 4.9, variant: "olive" },
  { pos: [10.2, 0.08, 14.4], height: 4.9, variant: "olive" },
];

const TOWER_W = BUILDING_CONFIG.widthMeters; // 29.0m
const TOWER_D = BUILDING_CONFIG.depthMeters; // 16.4m
const BALCONY_EXT = 1.95; // 1.95m projecting South/North balconies
const CORE_W = 4.6;
const WING_SPAN = (TOWER_W - CORE_W) / 2; // 12.2m per wing

/**
 * Shared architectural room plan massing rendered inside any isolated floorplate
 * so Floor 01..05 reveals real corridor circulation, central elevators, stairs,
 * partitions, kitchens, bedrooms, baths, and furniture for Flat X01 & Flat X02.
 */
function FloorCutawayPlan({
  floor,
  palette,
  hoveredWing,
  setHoveredWing,
  onSelectUnit,
  isNight,
}: {
  floor: FloorConfig;
  palette: ArchitecturalMaterialPalette;
  hoveredWing: 1 | 2 | null;
  setHoveredWing: (wing: 1 | 2 | null) => void;
  onSelectUnit: (unit: ApartmentUnit) => void;
  isNight: boolean;
}) {
  const slabTopY = floor.slabHeight + 0.015;
  const h = floor.floorToFloor - floor.slabHeight - 0.14;
  const wallH = Math.min(2.45, h); // Slightly cropped cutaway wall height for crisp interior inspection

  const renderUnitInterior = (unit: ApartmentUnit, signX: -1 | 1) => {
    const cx = signX * (CORE_W / 2 + WING_SPAN / 2); // ±8.4m
    const isHovered = hoveredWing === unit.wing;
    const isPenthouse = unit.tier === "PENTHOUSE";
    const hasThirdBed = unit.tier !== "2BHK";

    // Interior helper offset local to wing center `cx` (spanning ~11.8m wide x 15.8m deep)
    // Wing outer edge at `cx + signX * 5.8`, Core wall at `cx - signX * 5.8`
    const outerSign = signX;

    return (
      <group
        key={unit.id}
        position={[cx, slabTopY, 0]}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHoveredWing(unit.wing);
          document.body.style.cursor = "pointer";
        }}
        onPointerOut={(e) => {
          e.stopPropagation();
          setHoveredWing(null);
          document.body.style.cursor = "auto";
        }}
        onClick={(e) => {
          e.stopPropagation();
          onSelectUnit(unit);
        }}
      >
        {/* Warm Oak Floor Deck */}
        <mesh position={[0, 0.01, 0]} receiveShadow>
          <boxGeometry args={[WING_SPAN - 0.35, 0.02, TOWER_D - 0.45]} />
          <meshStandardMaterial
            map={palette.wood.parquetFloor.map}
            normalMap={palette.wood.parquetFloor.normalMap}
            roughnessMap={palette.wood.parquetFloor.roughnessMap}
            color={isHovered ? "#fff2dd" : "#efe7d9"}
            roughness={0.58}
            emissive={isHovered ? "#5c4324" : "#000000"}
            emissiveIntensity={isHovered ? 0.32 : 0}
          />
        </mesh>

        {/* Bathroom Porcelain Tile Pads */}
        <mesh position={[-outerSign * 3.1, 0.025, -4.6]} receiveShadow>
          <boxGeometry args={[3.4, 0.018, 3.1]} />
          <primitive object={palette.stone.marbleTile} attach="material" />
        </mesh>
        <mesh position={[-outerSign * 3.1, 0.025, 0.6]} receiveShadow>
          <boxGeometry args={[3.4, 0.018, 2.8]} />
          <primitive object={palette.stone.marbleTile} attach="material" />
        </mesh>

        {/* Cutaway Interior Room Partitions */}
        {/* 1. Private Bedroom Spine Wall (dividing living/kitchen zone from private bedrooms) */}
        <mesh position={[0, wallH / 2, -0.4]} castShadow receiveShadow>
          <boxGeometry args={[0.14, wallH, 9.6]} />
          <primitive object={palette.stone.plaster} attach="material" />
        </mesh>
        {/* 2. Common Bath enclosure */}
        <mesh position={[-outerSign * 1.9, wallH / 2, -3.1]} castShadow receiveShadow>
          <boxGeometry args={[3.6, wallH, 0.14]} />
          <primitive object={palette.stone.plaster} attach="material" />
        </mesh>
        {/* 3. Bedroom 2 / Study Cross Wall */}
        <mesh position={[outerSign * 2.9, wallH / 2, -2.4]} castShadow receiveShadow>
          <boxGeometry args={[5.4, wallH, 0.14]} />
          <primitive object={palette.stone.plaster} attach="material" />
        </mesh>
        {/* 4. Study / Master Suite Cross Wall */}
        {hasThirdBed && (
          <mesh position={[outerSign * 2.9, wallH / 2, 1.8]} castShadow receiveShadow>
            <boxGeometry args={[5.4, wallH, 0.14]} />
            <primitive object={palette.stone.plaster} attach="material" />
          </mesh>
        )}
        {/* 5. Master Bath North & South Partitions */}
        <mesh position={[-outerSign * 1.9, wallH / 2, 2.1]} castShadow receiveShadow>
          <boxGeometry args={[3.6, wallH, 0.14]} />
          <primitive object={palette.stone.plaster} attach="material" />
        </mesh>

        {/* LIVING SALON (South-Outer Zone z = +2.8..+7.2) */}
        <group position={[outerSign * 2.5, 0, 4.7]}>
          {/* Wool Carpet */}
          <mesh position={[0, 0.025, 0]} receiveShadow>
            <boxGeometry args={[4.4, 0.015, 3.2]} />
            <primitive object={palette.fabric.carpet} attach="material" />
          </mesh>
          {/* L-Sectional Sofa */}
          <mesh position={[outerSign * 0.4, 0.34, 0.3]} castShadow receiveShadow>
            <boxGeometry args={[2.9, 0.62, 1.05]} />
            <primitive object={palette.fabric.upholstery} attach="material" />
          </mesh>
          <mesh position={[-outerSign * 0.7, 0.34, -0.35]} castShadow receiveShadow>
            <boxGeometry args={[0.95, 0.62, 1.9]} />
            <primitive object={palette.fabric.upholstery} attach="material" />
          </mesh>
          {/* Coffee Table */}
          <mesh position={[0.2 * outerSign, 0.24, -0.6]} castShadow receiveShadow>
            <boxGeometry args={[1.3, 0.36, 0.78]} />
            <primitive object={palette.stone.whiteMarble} attach="material" />
          </mesh>
          {/* TV Media Wall & OLED Panel */}
          <mesh position={[outerSign * 2.8, 1.1, 0]} castShadow>
            <boxGeometry args={[0.14, 2.0, 2.6]} />
            <primitive object={palette.wood.walnut} attach="material" />
          </mesh>
          <mesh position={[outerSign * 2.68, 1.25, 0]}>
            <boxGeometry args={[0.04, 0.92, 1.6]} />
            <meshStandardMaterial color="#141923" roughness={0.18} emissive="#25425f" emissiveIntensity={0.4} />
          </mesh>
        </group>

        {/* DINING & MODULAR KITCHEN (North-Outer Zone z = -7.2..-1.2) */}
        <group position={[outerSign * 2.4, 0, -4.6]}>
          {/* Perimeter Modular Kitchen Counter & Calacatta Deck */}
          <mesh position={[outerSign * 0.3, 0.46, -2.1]} castShadow receiveShadow>
            <boxGeometry args={[4.6, 0.88, 0.72]} />
            <primitive object={palette.wood.smokedWalnut} attach="material" />
          </mesh>
          <mesh position={[outerSign * 0.3, 0.92, -2.1]} castShadow>
            <boxGeometry args={[4.64, 0.05, 0.76]} />
            <primitive object={palette.stone.whiteMarble} attach="material" />
          </mesh>
          {/* Stainless French-Door Fridge */}
          <mesh position={[-outerSign * 1.7, 0.95, -2.0]} castShadow>
            <boxGeometry args={[0.92, 1.88, 0.74]} />
            <primitive object={palette.metal.stainlessSteel} attach="material" />
          </mesh>
          {/* Calacatta Waterfall Kitchen Island */}
          <mesh position={[outerSign * 0.4, 0.46, -0.35]} castShadow receiveShadow>
            <boxGeometry args={[2.8, 0.9, 0.95]} />
            <primitive object={palette.stone.whiteMarble} attach="material" />
          </mesh>
          {/* 6-Seater Oak Dining Table */}
          <mesh position={[outerSign * 0.2, 0.4, 2.25]} castShadow receiveShadow>
            <boxGeometry args={[2.2, 0.76, 1.05]} />
            <primitive object={palette.wood.oak} attach="material" />
          </mesh>
        </group>

        {/* MASTER BEDROOM SUITE (South-Inner Zone z = +2.8..+7.2) */}
        <group position={[-outerSign * 2.5, 0, 5.1]}>
          <mesh position={[0, 0.025, 0]} receiveShadow>
            <boxGeometry args={[3.4, 0.015, 2.9]} />
            <primitive object={palette.fabric.carpet} attach="material" />
          </mesh>
          {/* King Platform Bed */}
          <mesh position={[-outerSign * 0.7, 0.28, 0.2]} castShadow receiveShadow>
            <boxGeometry args={[2.1, 0.52, 1.98]} />
            <primitive object={palette.fabric.bedding} attach="material" />
          </mesh>
          <mesh position={[-outerSign * 1.72, 0.65, 0.2]} castShadow>
            <boxGeometry args={[0.14, 1.24, 2.2]} />
            <primitive object={palette.wood.walnut} attach="material" />
          </mesh>
          {/* Wardrobe */}
          <mesh position={[outerSign * 0.8, 1.15, -1.9]} castShadow>
            <boxGeometry args={[2.5, 2.25, 0.6]} />
            <primitive object={palette.wood.smokedWalnut} attach="material" />
          </mesh>
        </group>

        {/* BEDROOM 2 (North-Inner Zone) */}
        <group position={[outerSign * 3.1, 0, -4.6]}>
          <mesh position={[outerSign * 0.8, 0.28, 0.3]} castShadow receiveShadow>
            <boxGeometry args={[1.95, 0.5, 1.65]} />
            <primitive object={palette.fabric.bedding} attach="material" />
          </mesh>
          <mesh position={[0, 1.1, 1.85]} castShadow>
            <boxGeometry args={[2.4, 2.15, 0.58]} />
            <primitive object={palette.wood.oak} attach="material" />
          </mesh>
        </group>

        {/* BEDROOM 3 / ARCHITECT STUDY (3BHK & PENTHOUSE) */}
        {hasThirdBed && (
          <group position={[outerSign * 3.1, 0, -0.3]}>
            <mesh position={[outerSign * 1.0, 0.38, 0.5]} castShadow>
              <boxGeometry args={[1.7, 0.74, 0.7]} />
              <primitive object={palette.wood.walnut} attach="material" />
            </mesh>
            <mesh position={[-outerSign * 0.6, 0.26, -0.5]} castShadow>
              <boxGeometry args={[1.9, 0.46, 1.1]} />
              <primitive object={palette.fabric.upholstery} attach="material" />
            </mesh>
          </group>
        )}

        {/* MASTER & COMMON BATHROOM FIXTURES */}
        <mesh position={[-outerSign * 3.2, 0.44, 0.1]} castShadow>
          <boxGeometry args={[1.55, 0.42, 0.55]} />
          <primitive object={palette.stone.whiteMarble} attach="material" />
        </mesh>
        <mesh position={[-outerSign * 3.2, 0.44, -4.8]} castShadow>
          <boxGeometry args={[1.45, 0.42, 0.55]} />
          <primitive object={palette.stone.whiteMarble} attach="material" />
        </mesh>

        {/* Warm Interior Ambient Highlight Point on Active Hover or Night */}
        {(isHovered || isNight) && (
          <pointLight
            position={[0, wallH + 0.6, 1.0]}
            intensity={isHovered ? 3.8 : 2.1}
            distance={14}
            color="#ffdba8"
          />
        )}

        {/* Clean Architectural Flat Identification Pill */}
        <Html
          position={[0, wallH + 0.85, 0]}
          center
          distanceFactor={24}
          zIndexRange={[10, 0]}
        >
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onSelectUnit(unit);
            }}
            className={`group flex items-center gap-2 border px-3 py-1.5 text-left shadow-lg backdrop-blur-md transition ${
              isHovered
                ? "border-bronze-300 bg-[#111317]/95 text-stone-50"
                : isPenthouse
                  ? "border-bronze-400/60 bg-[#111317]/90 text-stone-100"
                  : "border-stone-50/25 bg-[#111317]/88 text-stone-100"
            }`}
          >
            <div>
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-bronze-300">
                {unit.code}
              </p>
              <p className="whitespace-nowrap text-[11px] font-medium text-stone-100">
                {unit.type} · {unit.areaSqFt.toLocaleString()} sq.ft
              </p>
            </div>
            <span className="border-l border-stone-50/15 pl-2 font-mono text-[9px] uppercase tracking-[0.14em] text-cyan-300">
              Enter ↗
            </span>
          </button>
        </Html>
      </group>
    );
  };

  return (
    <group>
      {/* Central Lift Lobby & Fire-Stair Core Cutaway */}
      <group position={[0, slabTopY, 0]}>
        {/* Polished Basalt Elevator Lobby Floor */}
        <mesh position={[0, 0.015, 0]} receiveShadow>
          <boxGeometry args={[CORE_W - 0.1, 0.03, TOWER_D - 0.4]} />
          <primitive object={palette.stone.granite} attach="material" />
        </mesh>
        {/* Twin Brushed-Steel Elevator Shafts & Cars */}
        {[-1.15, 1.15].map((ex) => (
          <group key={ex} position={[ex, 0, -4.6]}>
            <mesh position={[0, wallH / 2, 0]} castShadow receiveShadow>
              <boxGeometry args={[1.9, wallH, 2.2]} />
              <primitive object={palette.stone.concrete} attach="material" />
            </mesh>
            <mesh position={[0, wallH * 0.46, 1.13]}>
              <boxGeometry args={[1.28, wallH * 0.88, 0.04]} />
              <primitive object={palette.metal.stainlessSteel} attach="material" />
            </mesh>
          </group>
        ))}
        {/* Open Feature Staircase Flights with Travertine Treads */}
        {Array.from({ length: 8 }).map((_, si) => (
          <mesh
            key={si}
            position={[si < 4 ? -0.95 : 0.95, 0.18 + (si % 4) * 0.24, 1.5 + (si % 4) * 0.45]}
            castShadow
            receiveShadow
          >
            <boxGeometry args={[1.45, 0.12, 0.34]} />
            <primitive object={palette.stone.travertine} attach="material" />
          </mesh>
        ))}
        {/* Apartment Wing Entry Portals */}
        <mesh position={[-CORE_W / 2, wallH / 2, 0]} castShadow>
          <boxGeometry args={[0.18, wallH, TOWER_D - 0.6]} />
          <primitive object={palette.stone.concrete} attach="material" />
        </mesh>
        <mesh position={[CORE_W / 2, wallH / 2, 0]} castShadow>
          <boxGeometry args={[0.18, wallH, TOWER_D - 0.6]} />
          <primitive object={palette.stone.concrete} attach="material" />
        </mesh>
      </group>

      {floor.apartments[0] && renderUnitInterior(floor.apartments[0], -1)}
      {floor.apartments[1] && renderUnitInterior(floor.apartments[1], 1)}
    </group>
  );
}

/**
 * Single full exterior + structural story of the 5-Story Tower.
 */
function TowerFloorModule({
  floor,
  isSelected,
  isHovered,
  isHiddenAbove,
  hoveredWing,
  setHoveredWing,
  onSelectFloor,
  onHoverFloor,
  onSelectUnit,
  palette,
  lighting,
  isNight,
  isDusk,
}: {
  floor: FloorConfig;
  isSelected: boolean;
  isHovered: boolean;
  isHiddenAbove: boolean;
  hoveredWing: 1 | 2 | null;
  setHoveredWing: (wing: 1 | 2 | null) => void;
  onSelectFloor: (n: number) => void;
  onHoverFloor: (n: number | null) => void;
  onSelectUnit: (unit: ApartmentUnit) => void;
  palette: ArchitecturalMaterialPalette;
  lighting: LightingPresetId;
  isNight: boolean;
  isDusk: boolean;
}) {
  const groupRef = useRef<THREE.Group | null>(null);
  const fadeRef = useRef(1);
  const h = floor.floorToFloor;
  const slabH = floor.slabHeight;
  const clearH = h - slabH;
  const isGround = floor.floorNumber === 1;

  // Interior Parallax Curtain-Wall Glazing Materials (Day / Dusk / Night synchronized)
  const wingParallaxMat = useMemo(
    () =>
      createInteriorParallaxGlassMaterial({
        lighting,
        baysX: 5,
        baysY: 1,
        roomDepth: 0.72,
        seedOffset: floor.floorNumber * 3.17,
        glowMultiplier: isGround ? 1.25 : 1.0,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [floor.floorNumber, isGround],
  );
  const sideParallaxMat = useMemo(
    () =>
      createInteriorParallaxGlassMaterial({
        lighting,
        baysX: 2,
        baysY: 1,
        roomDepth: 0.7,
        seedOffset: floor.floorNumber * 7.41,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [floor.floorNumber],
  );
  useEffect(
    () => () => {
      wingParallaxMat.dispose();
      sideParallaxMat.dispose();
    },
    [wingParallaxMat, sideParallaxMat],
  );
  useEffect(() => {
    updateInteriorParallaxMaterial(wingParallaxMat, lighting, isGround ? 1.25 : 1.0);
    updateInteriorParallaxMaterial(sideParallaxMat, lighting, 0.92);
  }, [lighting, wingParallaxMat, sideParallaxMat, isGround]);

  const marqueeTex = useMemo(() => getTowerMarqueeTexture(), []);

  useFrame((_, dt) => {
    const g = groupRef.current;
    if (!g) return;
    const targetVis = isHiddenAbove ? 0 : 1;
    fadeRef.current = THREE.MathUtils.lerp(fadeRef.current, targetVis, Math.min(1, dt * 8.5));
    const liftY = isHiddenAbove ? (1 - fadeRef.current) * 6.5 : 0;
    g.position.y = floor.elevationY + liftY;
    g.visible = fadeRef.current > 0.04;
  });

  const facadeBayXs = [-11.5, -7.2, -3.5, 3.5, 7.2, 11.5];

  return (
    <group ref={groupRef} position={[0, floor.elevationY, 0]}>
      {/* 1. Structural Concrete & Travertine Slab Deck */}
      <mesh
        position={[0, slabH / 2, 0]}
        castShadow
        receiveShadow
        onPointerOver={(e) => {
          e.stopPropagation();
          onHoverFloor(floor.floorNumber);
          document.body.style.cursor = "pointer";
        }}
        onPointerOut={(e) => {
          e.stopPropagation();
          onHoverFloor(null);
          document.body.style.cursor = "auto";
        }}
        onClick={(e) => {
          e.stopPropagation();
          onSelectFloor(floor.floorNumber);
        }}
      >
        <boxGeometry args={[TOWER_W + 0.4, slabH, TOWER_D + 0.4]} />
        <primitive
          object={isSelected ? palette.stone.whiteMarble : palette.stone.travertine}
          attach="material"
        />
      </mesh>

      {/* Selection / Hover Architectural Brass Perimeter Rim */}
      {(isSelected || isHovered) && (
        <mesh position={[0, slabH * 0.55, 0]}>
          <boxGeometry args={[TOWER_W + 0.54, 0.09, TOWER_D + 0.54]} />
          <meshStandardMaterial
            color="#d4af7a"
            emissive="#d4af7a"
            emissiveIntensity={isSelected ? 0.85 : 0.45}
            roughness={0.22}
            metalness={0.85}
          />
        </mesh>
      )}

      {/* 2. South & North Cantilevered Balconies (Left Wing 01 & Right Wing 02) */}
      {[-8.4, 8.4].map((wx) =>
        [TOWER_D / 2 + BALCONY_EXT / 2, -(TOWER_D / 2 + BALCONY_EXT / 2)].map((bz, bi) => {
          const zSign = bi === 0 ? 1 : -1;
          return (
            <group key={`${wx}-${bi}`} position={[wx, 0, bz]}>
              {/* Balcony Slab */}
              <mesh position={[0, slabH / 2, 0]} castShadow receiveShadow>
                <boxGeometry args={[WING_SPAN - 0.65, slabH * 0.82, BALCONY_EXT]} />
                <primitive object={palette.stone.travertine} attach="material" />
              </mesh>
              {/* Warm Teak Balcony Underside Soffit */}
              <mesh position={[0, 0.02, 0]}>
                <boxGeometry args={[WING_SPAN - 0.72, 0.03, BALCONY_EXT - 0.06]} />
                <primitive object={palette.wood.teak} attach="material" />
              </mesh>
              {/* Laminated Safety Glass Balustrade + Anodized Cap Rail */}
              <mesh position={[0, slabH + 0.56, zSign * (BALCONY_EXT / 2 - 0.05)]}>
                <boxGeometry args={[WING_SPAN - 0.7, 1.08, 0.04]} />
                <primitive object={palette.glass.balcony} attach="material" />
              </mesh>
              <mesh position={[0, slabH + 1.11, zSign * (BALCONY_EXT / 2 - 0.05)]}>
                <boxGeometry args={[WING_SPAN - 0.65, 0.04, 0.07]} />
                <primitive object={palette.metal.brushedAluminium} attach="material" />
              </mesh>
              {/* Side Glass Return Rails */}
              {[-1, 1].map((sx) => (
                <mesh
                  key={sx}
                  position={[sx * ((WING_SPAN - 0.7) / 2), slabH + 0.56, 0]}
                >
                  <boxGeometry args={[0.04, 1.08, BALCONY_EXT]} />
                  <primitive object={palette.glass.balcony} attach="material" />
                </mesh>
              ))}
              {/* Built-In Balcony Green Planter Trough */}
              <mesh position={[0, slabH + 0.14, zSign * (BALCONY_EXT / 2 - 0.25)]} castShadow>
                <boxGeometry args={[2.6, 0.26, 0.34]} />
                <primitive object={palette.stone.concrete} attach="material" />
              </mesh>
              <mesh position={[0, slabH + 0.34, zSign * (BALCONY_EXT / 2 - 0.25)]}>
                <boxGeometry args={[2.4, 0.24, 0.26]} />
                <meshStandardMaterial color="#3c563a" roughness={0.88} />
              </mesh>
            </group>
          );
        }),
      )}

      {/* 3. Continuous Structural Concrete Piers + Core Enclosure */}
      {[-TOWER_W / 2 + 0.28, -CORE_W / 2, CORE_W / 2, TOWER_W / 2 - 0.28].map((px) =>
        [-TOWER_D / 2 + 0.28, 0, TOWER_D / 2 - 0.28].map((pz) => (
          <mesh
            key={`${px}-${pz}`}
            position={[px, slabH + clearH / 2, pz]}
            castShadow
            receiveShadow
          >
            <boxGeometry args={[0.52, clearH, 0.52]} />
            <primitive object={palette.stone.concrete} attach="material" />
          </mesh>
        )),
      )}

      {/* When THIS floor is NOT isolated open-top, render full exterior facade & glazing */}
      {!isSelected && (
        <group
          onPointerOver={(e) => {
            e.stopPropagation();
            onHoverFloor(floor.floorNumber);
            document.body.style.cursor = "pointer";
          }}
          onPointerOut={(e) => {
            e.stopPropagation();
            onHoverFloor(null);
            document.body.style.cursor = "auto";
          }}
          onClick={(e) => {
            e.stopPropagation();
            onSelectFloor(floor.floorNumber);
          }}
        >
          {/* Central Core Glazed Stair & Elevator Bay Atrium */}
          <mesh position={[0, slabH + clearH / 2, 0]} castShadow receiveShadow>
            <boxGeometry args={[CORE_W - 0.15, clearH, TOWER_D - 0.25]} />
            <primitive object={palette.metal.matteBlack} attach="material" />
          </mesh>
          {/* Interior-Parallax Glazed Core Lobby Ribbon */}
          {[TOWER_D / 2 - 0.08, -(TOWER_D / 2 - 0.08)].map((cz, ci) => (
            <group key={ci} position={[0, slabH + clearH / 2, cz]}>
              <mesh material={sideParallaxMat}>
                <boxGeometry args={[3.4, clearH - 0.2, 0.08]} />
              </mesh>
            </group>
          ))}

          {/* Dark Anodized End Walls + Interior-Parallax Glazed Bedroom Curtain Bays */}
          {[-TOWER_W / 2 + 0.15, TOWER_W / 2 - 0.15].map((ex, ei) => (
            <group key={ei} position={[ex, slabH + clearH / 2, 0]}>
              <mesh castShadow receiveShadow>
                <boxGeometry args={[0.3, clearH, TOWER_D - 0.3]} />
                <primitive object={palette.metal.matteBlack} attach="material" />
              </mesh>
              {/* Deep Panoramic Side Curtain Windows Showing Interior Depth */}
              {[-3.9, 3.9].map((wz) => (
                <mesh
                  key={wz}
                  position={[ei === 0 ? -0.14 : 0.14, 0.05, wz]}
                  rotation={[0, ei === 0 ? -Math.PI / 2 : Math.PI / 2, 0]}
                  material={sideParallaxMat}
                >
                  <planeGeometry args={[5.4, clearH - 0.32]} />
                </mesh>
              ))}
            </group>
          ))}

          {/* South & North Full-Height Interior-Parallax Curtain Wall + Gunmetal Mullions */}
          {[TOWER_D / 2 - 0.14, -(TOWER_D / 2 - 0.14)].map((fz, fi) => {
            const outZ = fi === 0 ? 0.08 : -0.08;
            return (
              <group key={fi} position={[0, slabH + clearH / 2, fz]}>
                {[-8.4, 8.4].map((wx) => (
                  <group key={wx} position={[wx, 0, 0]}>
                    {/* Backing opaque slab-edge dark gunmetal spandrel */}
                    <mesh position={[0, -clearH * 0.44, outZ * 0.35]}>
                      <boxGeometry args={[WING_SPAN - 0.72, 0.34, 0.12]} />
                      <primitive object={palette.metal.matteBlack} attach="material" />
                    </mesh>
                    {/* Photorealistic 3D Interior-Parallax Curtain Glazing */}
                    <mesh position={[0, 0.04, 0]} rotation={[0, fi === 0 ? 0 : Math.PI, 0]} material={wingParallaxMat}>
                      <planeGeometry args={[WING_SPAN - 0.85, clearH - 0.24]} />
                    </mesh>
                    {/* Slender Anodized Aluminum Curtain-Wall Vertical Mullions */}
                    {[-4.8, -3.2, -1.6, 0, 1.6, 3.2, 4.8].map((mx) => (
                      <mesh key={mx} position={[mx, 0, outZ * 0.55]}>
                        <boxGeometry args={[0.055, clearH - 0.18, 0.08]} />
                        <primitive object={palette.metal.matteBlack} attach="material" />
                      </mesh>
                    ))}
                  </group>
                ))}
              </group>
            );
          })}

          {/* Architectural Brushed-Bronze / Teak Solar Louvers along Balcony Piers */}
          {facadeBayXs.map((bx) => (
            <group key={bx}>
              <mesh position={[bx, slabH + clearH / 2, TOWER_D / 2 + 0.02]} castShadow>
                <boxGeometry args={[0.24, clearH, 0.34]} />
                <primitive object={palette.wood.teak} attach="material" />
              </mesh>
              <mesh position={[bx, slabH + clearH / 2, -(TOWER_D / 2 + 0.02)]} castShadow>
                <boxGeometry args={[0.24, clearH, 0.34]} />
                <primitive object={palette.wood.teak} attach="material" />
              </mesh>
            </group>
          ))}

          {/* Ground Floor Double-Height Entrance Porte-Cochère, Backlit Sign Marquee & Warm Arrival Lobby */}
          {isGround && (
            <group position={[0, 0, TOWER_D / 2 + 1.85]}>
              {/* Porte-cochere cantilevered bronze canopy */}
              <mesh position={[0, 3.85, 0]} castShadow receiveShadow>
                <boxGeometry args={[9.4, 0.24, 4.4]} />
                <primitive object={palette.metal.matteBlack} attach="material" />
              </mesh>
              <mesh position={[0, 3.72, 0]}>
                <boxGeometry args={[9.1, 0.04, 4.1]} />
                <primitive object={palette.wood.teak} attach="material" />
              </mesh>
              {/* Backlit Architectural Signage Marquee Box (`ref3.png` entrance beacon) */}
              {marqueeTex && (
                <mesh position={[0, 3.5, 2.22]}>
                  <boxGeometry args={[4.4, 0.52, 0.08]} />
                  <meshStandardMaterial
                    map={marqueeTex}
                    emissive="#ffe7c2"
                    emissiveMap={marqueeTex}
                    emissiveIntensity={isNight ? 0.95 : isDusk ? 0.65 : 0.22}
                    roughness={0.28}
                  />
                </mesh>
              )}
              {/* Warm linear canopy down-glow illuminating arrival steps & facade */}
              <pointLight
                position={[0, 3.45, 0.8]}
                intensity={isNight ? 6.2 : isDusk ? 4.0 : 1.8}
                distance={13}
                color="#ffdba8"
              />
              {/* Twin sculpted travertine columns + Glass Lobby Interior Lights */}
              {[-3.9, 3.9].map((cx) => (
                <mesh key={cx} position={[cx, 1.9, 1.65]} castShadow receiveShadow>
                  <boxGeometry args={[0.48, 3.8, 0.48]} />
                  <primitive object={palette.stone.travertine} attach="material" />
                </mesh>
              ))}
              {/* Frameless double glass pivot entrance doors */}
              <mesh position={[0, 1.65, -1.6]}>
                <boxGeometry args={[3.4, 3.2, 0.08]} />
                <primitive object={palette.glass.clear} attach="material" />
              </mesh>
              <mesh position={[-0.08, 1.25, -1.52]}>
                <boxGeometry args={[0.04, 1.2, 0.12]} />
                <primitive object={palette.metal.brass} attach="material" />
              </mesh>
              <mesh position={[0.08, 1.25, -1.52]}>
                <boxGeometry args={[0.04, 1.2, 0.12]} />
                <primitive object={palette.metal.brass} attach="material" />
              </mesh>
            </group>
          )}
        </group>
      )}

      {/* When THIS floor IS isolated, render full furnished Open-Top Architectural Cutaway */}
      {isSelected && (
        <FloorCutawayPlan
          floor={floor}
          palette={palette}
          hoveredWing={hoveredWing}
          setHoveredWing={setHoveredWing}
          onSelectUnit={onSelectUnit}
          isNight={isNight}
        />
      )}

      {/* Clean Right-Spire Floor Selector Plaque */}
      <Html
        position={[TOWER_W / 2 + 2.25, slabH + clearH * 0.5, 0]}
        center
        distanceFactor={32}
        zIndexRange={[8, 0]}
      >
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onSelectFloor(floor.floorNumber);
          }}
          className={`flex items-center gap-2 border px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.16em] backdrop-blur-md transition ${
            isSelected
              ? "border-bronze-300 bg-bronze-500 text-[#111317] shadow-lg font-semibold"
              : isHovered
                ? "border-bronze-400 bg-charcoal-900/95 text-bronze-300"
                : "border-stone-50/20 bg-[#111317]/82 text-stone-200 hover:border-bronze-400/60"
          }`}
        >
          <span>{String(floor.floorNumber).padStart(2, "0")}</span>
          <span className="hidden sm:inline opacity-75">
            {floor.floorNumber === 1 ? "Ground" : floor.floorNumber === 5 ? "Penthouse" : `F0${floor.floorNumber}`}
          </span>
        </button>
      </Html>
    </group>
  );
}

/**
 * Rooftop Penthouse Terrace, Pergola Lounge & Elevator Overrun Bulkhead.
 */
function TowerRoofCrown({
  palette,
  hidden,
  isNight,
}: {
  palette: ArchitecturalMaterialPalette;
  hidden: boolean;
  isNight: boolean;
}) {
  const crownRef = useRef<THREE.Group | null>(null);
  const fadeRef = useRef(1);
  const baseRoofY = 18.9; // Top of Floor 05 (15.0 + 3.9)

  useFrame((_, dt) => {
    const g = crownRef.current;
    if (!g) return;
    fadeRef.current = THREE.MathUtils.lerp(fadeRef.current, hidden ? 0 : 1, Math.min(1, dt * 8.5));
    g.position.y = baseRoofY + (hidden ? (1 - fadeRef.current) * 6.5 : 0);
    g.visible = fadeRef.current > 0.04;
  });

  return (
    <group ref={crownRef} position={[0, baseRoofY, 0]}>
      {/* Main Roof Structural Slab */}
      <mesh position={[0, 0.18, 0]} castShadow receiveShadow>
        <boxGeometry args={[TOWER_W + 0.5, 0.36, TOWER_D + 0.5]} />
        <primitive object={palette.stone.travertine} attach="material" />
      </mesh>

      {/* Warm Continuous Cornice LED Hairline along Roof Crown Edge */}
      {[TOWER_D / 2 + 0.28, -(TOWER_D / 2 + 0.28)].map((pz, i) => (
        <mesh key={`led-${i}`} position={[0, 0.04, pz]}>
          <boxGeometry args={[TOWER_W + 0.52, 0.045, 0.03]} />
          <meshStandardMaterial
            color="#ffe9c8"
            emissive="#ffd294"
            emissiveIntensity={isNight ? 1.85 : 0.72}
          />
        </mesh>
      ))}

      {/* Architectural Parapet Perimeter Wall */}
      {[TOWER_D / 2 + 0.1, -(TOWER_D / 2 + 0.1)].map((pz, i) => (
        <mesh key={i} position={[0, 0.72, pz]} castShadow receiveShadow>
          <boxGeometry args={[TOWER_W + 0.5, 0.78, 0.24]} />
          <primitive object={palette.stone.concrete} attach="material" />
        </mesh>
      ))}
      {[-TOWER_W / 2 - 0.1, TOWER_W / 2 + 0.1].map((px, i) => (
        <mesh key={i} position={[px, 0.72, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.24, 0.78, TOWER_D + 0.4]} />
          <primitive object={palette.stone.concrete} attach="material" />
        </mesh>
      ))}

      {/* Central Elevator Machine Room & Rooftop Stair Bulkhead */}
      <mesh position={[0, 1.55, -2.5]} castShadow receiveShadow>
        <boxGeometry args={[CORE_W + 0.4, 2.4, 6.2]} />
        <primitive object={palette.stone.concrete} attach="material" />
      </mesh>
      {/* Brushed Brass Architectural Tower Crown Rim */}
      <mesh position={[0, 2.8, -2.5]}>
        <boxGeometry args={[CORE_W + 0.55, 0.12, 6.35]} />
        <primitive object={palette.metal.brass} attach="material" />
      </mesh>

      {/* Rooftop Sky Pergola Louvers */}
      {[-7.8, 7.8].map((px) => (
        <group key={px} position={[px, 0.36, 0]}>
          {/* Pergola edge beams */}
          {[-4.2, 4.2].map((bz) => (
            <mesh key={bz} position={[0, 2.35, bz]} castShadow>
              <boxGeometry args={[8.8, 0.16, 0.18]} />
              <primitive object={palette.metal.matteBlack} attach="material" />
            </mesh>
          ))}
          {/* 8 Slatted aluminium louvers */}
          {Array.from({ length: 8 }).map((_, li) => (
            <mesh key={li} position={[-3.8 + li * 1.08, 2.38, 0]} castShadow>
              <boxGeometry args={[0.08, 0.1, 8.6]} />
              <primitive object={palette.wood.teak} attach="material" />
            </mesh>
          ))}
          {/* Supporting columns */}
          {[-4.2, 4.2].map((cx) =>
            [-4.1, 4.1].map((cz) => (
              <mesh key={`${cx}-${cz}`} position={[cx, 1.18, cz]} castShadow>
                <boxGeometry args={[0.16, 2.36, 0.16]} />
                <primitive object={palette.metal.matteBlack} attach="material" />
              </mesh>
            )),
          )}
          {isNight && (
            <pointLight position={[0, 2.1, 0]} intensity={2.2} distance={10} color="#ffdba8" />
          )}
        </group>
      ))}
    </group>
  );
}

/**
 * Ground Estate Plaza, Driveway, Structured Parking Bays & Exterior Site Context.
 */
function TowerGroundEstate({
  palette,
  isNight,
  isDusk,
}: {
  palette: ArchitecturalMaterialPalette;
  isNight: boolean;
  isDusk: boolean;
}) {
  const streetLampIntensity = isNight ? 5.4 : isDusk ? 2.6 : 0;

  return (
    <group>
      {/* Surrounding Architectural Terrain Disk Grounding Estate & Skyline */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.04, 0]} receiveShadow>
        <circleGeometry args={[155, 64]} />
        <meshStandardMaterial color={isNight ? "#1c2220" : "#354032"} roughness={0.96} metalness={0} />
      </mesh>

      {/* Main Estate Stone Paver Arrival Forecourt */}
      <mesh position={[0, 0.01, 2.5]} receiveShadow>
        <boxGeometry args={[42, 0.04, 30]} />
        <primitive object={palette.stone.paver} attach="material" />
      </mesh>

      {/* Real Exterior Asphalt Residential Driveway (South Street Edge) */}
      <mesh position={[0, 0.02, 19.8]} receiveShadow>
        <boxGeometry args={[76, 0.04, 7.6]} />
        <primitive object={palette.stone.asphalt} attach="material" />
      </mesh>

      {/* Driveway Center Dashed Lane Markings */}
      {Array.from({ length: 12 }).map((_, i) => (
        <mesh key={i} position={[-30 + i * 5.4, 0.045, 19.8]}>
          <boxGeometry args={[2.2, 0.01, 0.14]} />
          <meshStandardMaterial color="#e4dfd4" roughness={0.85} />
        </mesh>
      ))}

      {/* Arrival Pedestrian Walkway from Street to Porte-Cochere */}
      <mesh position={[0, 0.045, 13.8]} receiveShadow>
        <boxGeometry args={[6.4, 0.04, 5.2]} />
        <primitive object={palette.stone.travertine} attach="material" />
      </mesh>

      {/* Structured Surface Visitor Parking Bays (East & West Aprons) */}
      {[-19.5, 19.5].map((apronX) => (
        <group key={apronX} position={[apronX, 0.025, 11.0]}>
          <mesh receiveShadow>
            <boxGeometry args={[7.2, 0.04, 12.6]} />
            <primitive object={palette.stone.asphalt} attach="material" />
          </mesh>
          {/* Painted White Parking Stall Lines */}
          {[-4.5, -1.5, 1.5, 4.5].map((sz) => (
            <mesh key={sz} position={[0, 0.026, sz]}>
              <boxGeometry args={[6.8, 0.01, 0.09]} />
              <meshStandardMaterial color="#eae6dc" roughness={0.82} />
            </mesh>
          ))}
          {/* Parked Sculptural Sedan Profiles (Realistic Scale ~4.7m x 1.85m x 1.42m) */}
          <group position={[0, 0.04, apronX < 0 ? -3.0 : 0.0]}>
            <mesh position={[0, 0.36, 0]} castShadow receiveShadow>
              <boxGeometry args={[4.4, 0.56, 1.8]} />
              <meshStandardMaterial
                color={apronX < 0 ? "#242b35" : "#8c8982"}
                roughness={0.22}
                metalness={0.78}
              />
            </mesh>
            <mesh position={[-0.25, 0.8, 0]} castShadow>
              <boxGeometry args={[2.3, 0.42, 1.56]} />
              <primitive object={palette.glass.tinted} attach="material" />
            </mesh>
          </group>
        </group>
      ))}

      {/* Sculpted Landscaped Lawn Borders & Low Estate Walls */}
      {[-23.5, 23.5].map((lx) => (
        <group key={lx} position={[lx, 0, -2]}>
          <mesh position={[0, 0.14, 0]} receiveShadow>
            <boxGeometry args={[8.5, 0.24, 34]} />
            <meshStandardMaterial color="#3c4c36" roughness={0.95} />
          </mesh>
        </group>
      ))}

      {/* Broad Travertine Entrance Arrival Steps & Forecourt Landing */}
      {[0, 1, 2].map((si) => (
        <mesh key={si} position={[0, 0.06 + si * 0.075, 15.8 - si * 0.65]} receiveShadow castShadow>
          <boxGeometry args={[7.4 - si * 0.35, 0.08, 1.4]} />
          <primitive object={palette.stone.travertine} attach="material" />
        </mesh>
      ))}

      {/* Organic Courtyard Rockery Boulders, Ornamental Shrubs & Warm Uplights */}
      {[-1, 1].map((side) => (
        <group key={side} position={[side * 7.8, 0.04, 12.8]}>
          {/* Low Granite Planter Bed Border */}
          <mesh position={[0, 0.1, 0]} receiveShadow>
            <boxGeometry args={[6.4, 0.22, 4.6]} />
            <meshStandardMaterial color="#313d2e" roughness={0.95} />
          </mesh>
          {/* Architectural Granite Boulders */}
          {[
            { pos: [-1.4, 0.35, 0.9], s: [0.95, 0.55, 0.75] },
            { pos: [1.1, 0.28, -0.6], s: [0.75, 0.44, 0.65] },
            { pos: [0.2, 0.24, 1.2], s: [0.58, 0.36, 0.52] },
          ].map((b, bi) => (
            <mesh
              key={bi}
              position={b.pos as [number, number, number]}
              scale={b.s as [number, number, number]}
              rotation={[0.2 * bi, 0.7 * bi, 0.15]}
              castShadow
              receiveShadow
            >
              <icosahedronGeometry args={[0.7, 1]} />
              <meshStandardMaterial color="#6e7278" roughness={0.86} metalness={0.05} />
            </mesh>
          ))}
          {/* Multi-Tier Ornamental Greenery Shrubs */}
          {[
            [-0.4, 0.38, -0.2, 0.62],
            [1.6, 0.42, 0.6, 0.7],
            [-1.9, 0.34, -0.9, 0.54],
            [0.4, 0.32, 0.4, 0.48],
          ].map(([sx, sy, sz, sr], si) => (
            <mesh key={si} position={[sx, sy, sz]} scale={[1.15, 0.85, 1.0]} castShadow>
              <dodecahedronGeometry args={[sr, 1]} />
              <meshStandardMaterial color={si % 2 === 0 ? "#2e442b" : "#3a5334"} roughness={0.9} />
            </mesh>
          ))}
          {/* Warm Landscape Spot Uplight Illuminating Boulders, Shrubs & Flanking Trees */}
          {(isNight || isDusk) && (
            <pointLight
              position={[0.3, 0.68, 0.8]}
              intensity={isNight ? 4.4 : 2.2}
              distance={9}
              color="#ffd696"
            />
          )}
        </group>
      ))}

      {/* 360° Distant City Skyline Silhouette Ring (`ref3.png` twilight backdrop) */}
      <group>
        {Array.from({ length: 28 }).map((_, i) => {
          const angle = (i / 28) * Math.PI * 2;
          const dist = 76 + (i % 4) * 9;
          const bx = Math.cos(angle) * dist;
          const bz = Math.sin(angle) * dist;
          const h = 16 + ((i * 19) % 34);
          const w = 6 + ((i * 7) % 8);
          return (
            <group key={i} position={[bx, h / 2 - 2.2, bz]} rotation={[0, -angle, 0]}>
              <mesh>
                <boxGeometry args={[w, h, w * 0.85]} />
                <meshStandardMaterial color={isNight ? "#0d1624" : "#3c4b5e"} roughness={0.85} />
              </mesh>
              {(isNight || isDusk) && (
                <mesh position={[0, h * 0.1, -w * 0.43]}>
                  <planeGeometry args={[w * 0.68, h * 0.7]} />
                  <meshStandardMaterial
                    color="#ffe2a8"
                    emissive="#ffd088"
                    emissiveIntensity={i % 3 === 0 ? 0.52 : 0.24}
                  />
                </mesh>
              )}
            </group>
          );
        })}
      </group>

      {/* Authentic Botanical Trees + Street Lamps + Estate Seating */}
      <BotanicalSiteTrees trees={ESTATE_TREES} />
      <GltfFurniture
        path="/models/street_lamp_01/street_lamp_01_1k.gltf"
        position={[-11.5, 0.04, 15.6]}
        scale={1.15}
      />
      <GltfFurniture
        path="/models/street_lamp_01/street_lamp_01_1k.gltf"
        position={[11.5, 0.04, 15.6]}
        scale={1.15}
      />
      <GltfFurniture
        path="/models/modular_street_seating/modular_street_seating_1k.gltf"
        position={[-7.8, 0.04, 12.6]}
        scale={1.0}
      />
      <GltfFurniture
        path="/models/modular_street_seating/modular_street_seating_1k.gltf"
        position={[7.8, 0.04, 12.6]}
        rotation={[0, Math.PI, 0]}
        scale={1.0}
      />

      {streetLampIntensity > 0 && (
        <>
          <pointLight position={[-11.5, 4.4, 15.6]} intensity={streetLampIntensity} distance={15} color="#ffd9a2" />
          <pointLight position={[11.5, 4.4, 15.6]} intensity={streetLampIntensity} distance={15} color="#ffd9a2" />
        </>
      )}
    </group>
  );
}

/**
 * Interactive 5-Story Photorealistic Residential Tower with Smooth Floor Isolation,
 * Open-Top Interior Floorplate Cutaways, Day/Dusk/Night Atmospheric Lighting,
 * and Grounded Architectural Estate Context.
 */
export function Tower5Interactive({
  lighting = "afternoon",
}: {
  lighting?: LightingPresetId;
}) {
  const { camera, size } = useThree();
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const qualityProfile = useShowroomStore((s) => s.qualityProfile);
  const isCompactViewport = size.width < 768;

  const selectedFloor = useShowroomStore((s) => s.selectedFloor);
  const hoveredFloor = useShowroomStore((s) => s.hoveredFloor);
  const setHoveredFloor = useShowroomStore((s) => s.setHoveredFloor);
  const selectFloor = useShowroomStore((s) => s.selectFloor);
  const selectApartment = useShowroomStore((s) => s.selectApartment);
  const cameraResetNonce = useShowroomStore((s) => s.cameraResetNonce);

  const [hoveredWing, setHoveredWing] = useState<1 | 2 | null>(null);

  const palette = useMemo(() => createArchitecturalMaterialPalette(), []);
  useEffect(() => () => palette.dispose(), [palette]);

  const isNight = lighting === "night";
  const isDusk = lighting === "golden";

  // Camera transition target frames full tower & isolated floor clearly to the left
  // of the desktop floating side panel, or pulled back smoothly on narrow mobile screens
  const targetCamPos = useRef(new THREE.Vector3(27.5, 13.8, 34.5));
  const targetLookAt = useRef(new THREE.Vector3(3.2, 8.2, 0));
  const isTransitioning = useRef(true);
  const prevStateKey = useRef("");

  useEffect(() => {
    const key = `${selectedFloor ?? "full"}:${cameraResetNonce}:${isCompactViewport ? "m" : "d"}`;
    if (key !== prevStateKey.current) {
      prevStateKey.current = key;
      if (selectedFloor !== null) {
        const fc = getFloorConfig(selectedFloor);
        const fy = fc ? fc.elevationY : (selectedFloor - 1) * 3.6;
        if (isCompactViewport) {
          targetCamPos.current.set(0.0, fy + 22.0, 29.0);
          targetLookAt.current.set(0.0, fy + 0.6, 0.2);
        } else {
          targetCamPos.current.set(2.4, fy + 17.5, 25.5);
          targetLookAt.current.set(3.4, fy + 1.0, 0.2);
        }
      } else {
        if (isCompactViewport) {
          targetCamPos.current.set(29.0, 15.0, 44.0);
          targetLookAt.current.set(0.0, 7.6, 0.0);
        } else {
          targetCamPos.current.set(27.5, 13.8, 34.5);
          targetLookAt.current.set(3.2, 8.2, 0.0);
        }
      }
      isTransitioning.current = true;
    }
  }, [selectedFloor, cameraResetNonce, isCompactViewport]);

  useFrame((_, dt) => {
    const controls = controlsRef.current;
    if (!controls) return;

    if (isTransitioning.current) {
      const alpha = Math.min(1, dt * 4.5);
      camera.position.lerp(targetCamPos.current, alpha);
      controls.target.lerp(targetLookAt.current, alpha);
      controls.update();

      if (
        camera.position.distanceTo(targetCamPos.current) < 0.08 &&
        controls.target.distanceTo(targetLookAt.current) < 0.08
      ) {
        camera.position.copy(targetCamPos.current);
        controls.target.copy(targetLookAt.current);
        controls.update();
        isTransitioning.current = false;
      }
    }
  });

  const hdrFile = isNight || isDusk
    ? "/hdr/modern_evening_street_1k.hdr"
    : "/hdr/kloofendal_48d_partly_cloudy_puresky_1k.hdr";

  return (
    <group>
      <SkyAtmosphere
        lighting={lighting}
        castShadow={qualityProfile !== "performance"}
        shadowExtent={34}
        shadowFar={105}
        fogNear={48}
        fogFar={165}
      />

      <Environment
        files={hdrFile}
        environmentIntensity={isNight ? 0.58 : isDusk ? 0.85 : 0.88}
        frames={1}
        resolution={qualityProfile === "performance" ? 64 : 128}
      />

      <TowerGroundEstate palette={palette} isNight={isNight} isDusk={isDusk} />

      {/* Individually Selectable Floors 01 to 05 */}
      {BUILDING_CONFIG.floors.map((floor) => {
        const isSelected = selectedFloor === floor.floorNumber;
        const isHiddenAbove = selectedFloor !== null && floor.floorNumber > selectedFloor;

        return (
          <TowerFloorModule
            key={floor.floorNumber}
            floor={floor}
            isSelected={isSelected}
            isHovered={hoveredFloor === floor.floorNumber}
            isHiddenAbove={isHiddenAbove}
            hoveredWing={hoveredWing}
            setHoveredWing={setHoveredWing}
            onSelectFloor={(n) => selectFloor(n === selectedFloor ? null : n)}
            onHoverFloor={setHoveredFloor}
            onSelectUnit={(unit) => selectApartment(unit.id)}
            palette={palette}
            lighting={lighting}
            isNight={isNight}
            isDusk={isDusk}
          />
        );
      })}

      <TowerRoofCrown
        palette={palette}
        hidden={selectedFloor !== null}
        isNight={isNight}
      />

      <OrbitControls
        ref={controlsRef}
        enableDamping
        dampingFactor={0.07}
        minDistance={8}
        maxDistance={66}
        minPolarAngle={0.22}
        maxPolarAngle={Math.PI / 2 - 0.04}
        onStart={() => {
          isTransitioning.current = false;
        }}
      />
    </group>
  );
}
