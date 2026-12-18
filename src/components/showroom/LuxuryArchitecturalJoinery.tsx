"use client";

import { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import type { ArchitecturalMaterialPalette } from "@/lib/architecturalMaterials";
import { GltfFurniture } from "./FurnitureModels";

/**
 * Custom pleated wave Belgian linen curtain mesh built via true sinusoidal
 * S-fold geometry (zero blocky cylinder primitives).
 */
export function PleatedSheerCurtains({
  position,
  width = 3.2,
  height = 3.02,
  curtainsOpen,
  mats,
  onClick,
}: {
  position: [number, number, number];
  width?: number;
  height?: number;
  curtainsOpen: boolean;
  mats: ArchitecturalMaterialPalette;
  onClick?: () => void;
}) {
  const leftRef = useRef<THREE.Mesh | null>(null);
  const rightRef = useRef<THREE.Mesh | null>(null);
  const openMix = useRef(curtainsOpen ? 1 : 0);

  const panelHalfW = width / 2;

  const waveGeometry = useMemo(() => {
    const segsX = 32;
    const segsY = 6;
    const geo = new THREE.PlaneGeometry(panelHalfW, height, segsX, segsY);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const u = (x + panelHalfW / 2) / panelHalfW;
      const v = (y + height / 2) / height;
      // S-fold pleated ripple strongest along lower/mid drape
      const fold = Math.sin(u * Math.PI * 10) * 0.052 * (0.45 + 0.55 * (1 - v));
      pos.setZ(i, fold);
    }
    geo.computeVertexNormals();
    return geo;
  }, [panelHalfW, height]);

  useFrame((_, dt) => {
    const target = curtainsOpen ? 1 : 0;
    openMix.current = THREE.MathUtils.lerp(openMix.current, target, Math.min(1, dt * 4.5));
    const scaleX = THREE.MathUtils.lerp(0.98, 0.24, openMix.current);
    const shift = THREE.MathUtils.lerp(panelHalfW * 0.5, width * 0.44, openMix.current);

    if (leftRef.current) {
      leftRef.current.scale.set(scaleX, 1, 1);
      leftRef.current.position.x = -shift;
    }
    if (rightRef.current) {
      rightRef.current.scale.set(scaleX, 1, 1);
      rightRef.current.position.x = shift;
    }
  });

  const doubleCurtainMat = useMemo(() => {
    const m = mats.fabric.curtain.clone();
    m.side = THREE.DoubleSide;
    return m;
  }, [mats.fabric.curtain]);

  return (
    <group
      position={position}
      onClick={(e) => {
        if (!onClick) return;
        e.stopPropagation();
        onClick();
      }}
    >
      {/* Recessed Brushed Brass Pelmet Track */}
      <mesh position={[0, height / 2 + 0.04, 0]} material={mats.metal.brass}>
        <boxGeometry args={[width + 0.14, 0.035, 0.075]} />
      </mesh>
      <mesh ref={leftRef} geometry={waveGeometry} material={doubleCurtainMat} castShadow />
      <mesh ref={rightRef} geometry={waveGeometry} material={doubleCurtainMat} castShadow />
    </group>
  );
}

/** Architectural Brushed-Brass Standing Floor Lamp */
export function ArchitecturalFloorLamp({
  position,
  mats,
  lightsOn,
  lightBrightness,
  onClick,
}: {
  position: [number, number, number];
  mats: ArchitecturalMaterialPalette;
  lightsOn: boolean;
  lightBrightness: number;
  onClick: () => void;
}) {
  return (
    <group
      position={position}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
    >
      <mesh position={[0, 0.025, 0]} material={mats.stone.travertine} castShadow>
        <cylinderGeometry args={[0.2, 0.22, 0.05, 24]} />
      </mesh>
      <mesh position={[0, 0.85, 0]} material={mats.metal.brass} castShadow>
        <cylinderGeometry args={[0.016, 0.019, 1.65, 14]} />
      </mesh>
      <mesh position={[0, 1.68, 0]} rotation={[0, 0, -0.35]} material={mats.metal.brass} castShadow>
        <cylinderGeometry args={[0.011, 0.011, 0.4, 12]} />
      </mesh>
      <mesh position={[0.14, 1.66, 0]} castShadow>
        <cylinderGeometry args={[0.18, 0.26, 0.26, 28, 1, true]} />
        <meshStandardMaterial
          color="#f4ead8"
          roughness={0.78}
          side={THREE.DoubleSide}
          emissive="#ffcf90"
          emissiveIntensity={lightsOn ? 0.52 * lightBrightness : 0}
        />
      </mesh>
    </group>
  );
}

/** Architectural Brass Wall Bedside Sconce */
export function ArchitecturalBedSconce({
  position,
  rotationY = 0,
  mats,
  lightsOn,
  lightBrightness,
}: {
  position: [number, number, number];
  rotationY?: number;
  mats: ArchitecturalMaterialPalette;
  lightsOn: boolean;
  lightBrightness: number;
}) {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh position={[0, 0, 0.02]} material={mats.metal.brass}>
        <boxGeometry args={[0.075, 0.19, 0.02]} />
      </mesh>
      <mesh position={[0, -0.02, 0.1]} material={mats.metal.brass}>
        <cylinderGeometry args={[0.011, 0.011, 0.16, 10]} />
      </mesh>
      <mesh position={[0, 0.08, 0.12]}>
        <cylinderGeometry args={[0.07, 0.09, 0.17, 20]} />
        <meshStandardMaterial
          color="#f8eedc"
          emissive="#ffd6a0"
          emissiveIntensity={lightsOn ? 0.72 * lightBrightness : 0}
          roughness={0.62}
        />
      </mesh>
    </group>
  );
}

/** Living Salon Fluted Walnut Media Feature Wall & Low Console */
export function LivingMediaWall({
  position,
  rotationY = 0,
  mats,
  lightsOn,
}: {
  position: [number, number, number];
  rotationY?: number;
  mats: ArchitecturalMaterialPalette;
  lightsOn: boolean;
}) {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Honed Calacatta Center Panel */}
      <mesh position={[0, 1.56, 0.03]} receiveShadow material={mats.stone.whiteMarble}>
        <boxGeometry args={[3.4, 2.95, 0.04]} />
      </mesh>
      {/* Fluted Walnut Vertical Slats Flanking TV */}
      {Array.from({ length: 12 }).map((_, i) => {
        const x = i < 6 ? -2.05 + i * 0.068 : 1.7 + (i - 6) * 0.068;
        return (
          <mesh key={i} position={[x, 1.56, 0.05]} castShadow material={mats.wood.walnut}>
            <boxGeometry args={[0.038, 2.95, 0.045]} />
          </mesh>
        );
      })}
      {/* Ambient Backlit Cove Strips */}
      {[-1.72, 1.72].map((lx) => (
        <mesh key={lx} position={[lx, 1.56, 0.04]}>
          <boxGeometry args={[0.02, 2.85, 0.02]} />
          <meshStandardMaterial
            color="#ffe8c4"
            emissive="#ffd191"
            emissiveIntensity={lightsOn ? 1.35 : 0.05}
          />
        </mesh>
      ))}
      {/* Floating Low-Slung Smoked Walnut Credenza */}
      <mesh position={[0, 0.25, 0.22]} castShadow receiveShadow material={mats.wood.smokedWalnut}>
        <boxGeometry args={[3.5, 0.34, 0.42]} />
      </mesh>
      <mesh position={[0, 0.43, 0.22]} castShadow material={mats.stone.whiteMarble}>
        <boxGeometry args={[3.52, 0.028, 0.44]} />
      </mesh>
    </group>
  );
}

/** Master Suite King Fluted Walnut Bed & Orthopedic Mattress */
export function LuxuryKingPlatformBed({
  position,
  rotationY = 0,
  cabinetMat,
  mats,
  lightsOn,
  lightBrightness,
}: {
  position: [number, number, number];
  rotationY?: number;
  cabinetMat: THREE.Material;
  mats: ArchitecturalMaterialPalette;
  lightsOn: boolean;
  lightBrightness: number;
}) {

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Full-Height Architectural Walnut Accent Frame */}
      <mesh position={[0, 1.48, -0.96]} castShadow receiveShadow material={cabinetMat}>
        <boxGeometry args={[3.35, 2.95, 0.07]} />
      </mesh>
      {/* Upholstered Bouclé Headboard Cushion */}
      <mesh position={[0, 0.78, -0.9]} castShadow material={mats.fabric.upholstery}>
        <boxGeometry args={[2.22, 0.96, 0.09]} />
      </mesh>
      {/* Timber Bed Platform Base */}
      <mesh position={[0, 0.16, 0.08]} castShadow receiveShadow material={cabinetMat}>
        <boxGeometry args={[2.12, 0.24, 2.18]} />
      </mesh>
      {/* Plush Latex Mattress */}
      <mesh position={[0, 0.38, 0.09]} castShadow receiveShadow material={mats.fabric.bedding}>
        <boxGeometry args={[1.98, 0.24, 2.02]} />
      </mesh>
      {/* Layered Warm Taupe Throw Blanket & Accent Pillows */}
      <mesh position={[0, 0.42, 0.65]} castShadow>
        <boxGeometry args={[2.04, 0.19, 0.85]} />
        <meshPhysicalMaterial color="#8f7e6c" roughness={0.9} sheen={0.55} />
      </mesh>
      {[-0.46, 0.46].map((px) => (
        <group key={px}>
          <mesh position={[px, 0.57, -0.7]} rotation={[0.32, 0, 0]} castShadow material={mats.fabric.bedding}>
            <boxGeometry args={[0.74, 0.14, 0.38]} />
          </mesh>
          <mesh position={[px, 0.55, -0.52]} rotation={[0.25, 0, 0]} castShadow>
            <boxGeometry args={[0.56, 0.12, 0.28]} />
            <meshPhysicalMaterial color="#7d6e5e" roughness={0.88} sheen={0.5} />
          </mesh>
        </group>
      ))}
      {/* Upholstered Tailored Bouclé Foot Bench */}
      <mesh position={[0, 0.22, 1.42]} castShadow receiveShadow>
        <boxGeometry args={[1.45, 0.38, 0.42]} />
        <meshPhysicalMaterial color="#6e5f50" roughness={0.88} sheen={0.55} />
      </mesh>

      {/* Poly Haven Nightstands & Brass Sconces */}
      <GltfFurniture
        path="/models/ClassicNightstand_01/ClassicNightstand_01_1k.gltf"
        position={[-1.42, 0, -0.74]}
        scale={0.96}
      />
      <GltfFurniture
        path="/models/ClassicNightstand_01/ClassicNightstand_01_1k.gltf"
        position={[1.42, 0, -0.74]}
        scale={0.96}
      />
      <ArchitecturalBedSconce
        position={[-1.42, 1.38, -0.92]}
        mats={mats}
        lightsOn={lightsOn}
        lightBrightness={lightBrightness}
      />
      <ArchitecturalBedSconce
        position={[1.42, 1.38, -0.92]}
        mats={mats}
        lightsOn={lightsOn}
        lightBrightness={lightBrightness}
      />
    </group>
  );
}

/** Standalone Interactive Bronze-Glass & Walnut Sliding Wardrobe */
export function LuxurySlidingWardrobe({
  position = [5.4, 0, 1.85],
  rotationY = 0,
  width = 2.8,
  cabinetMat,
  mats,
  wardrobeOpen,
  onToggleWardrobe,
  lightsOn,
  lightBrightness,
}: {
  position?: [number, number, number];
  rotationY?: number;
  width?: number;
  cabinetMat: THREE.Material;
  mats: ArchitecturalMaterialPalette;
  wardrobeOpen: boolean;
  onToggleWardrobe: () => void;
  lightsOn: boolean;
  lightBrightness: number;
}) {
  const slideRef = useRef<THREE.Mesh | null>(null);
  useFrame((_, dt) => {
    if (!slideRef.current) return;
    slideRef.current.position.x = THREE.MathUtils.lerp(
      slideRef.current.position.x,
      wardrobeOpen ? width * 0.2 : -width * 0.18,
      Math.min(1, dt * 6),
    );
  });

  return (
    <group
      position={position}
      rotation={[0, rotationY, 0]}
      onClick={(e) => {
        e.stopPropagation();
        onToggleWardrobe();
      }}
    >
      <mesh position={[0, 1.4, -0.2]} castShadow receiveShadow material={cabinetMat}>
        <boxGeometry args={[width, 2.8, 0.56]} />
      </mesh>
      <mesh position={[0, 1.4, 0.06]}>
        <boxGeometry args={[width - 0.14, 2.64, 0.04]} />
        <meshStandardMaterial
          color="#30261e"
          emissive="#ffca85"
          emissiveIntensity={lightsOn ? 0.45 * lightBrightness : 0.04}
        />
      </mesh>
      <mesh ref={slideRef} position={[-width * 0.18, 1.4, 0.1]} material={mats.glass.tinted}>
        <boxGeometry args={[width * 0.49, 2.74, 0.028]} />
      </mesh>
      <mesh position={[width * 0.24, 1.4, 0.1]} material={mats.glass.tinted}>
        <boxGeometry args={[width * 0.49, 2.74, 0.028]} />
      </mesh>
    </group>
  );
}

/** Queen Platform Bed for Bedroom 2 */
export function LuxuryQueenGuestBed({
  position,
  rotationY = 0,
  cabinetMat,
  mats,
  lightsOn,
  lightBrightness,
}: {
  position: [number, number, number];
  rotationY?: number;
  cabinetMat: THREE.Material;
  mats: ArchitecturalMaterialPalette;
  lightsOn: boolean;
  lightBrightness: number;
}) {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh position={[0, 0.65, -0.95]} castShadow material={mats.fabric.upholstery}>
        <boxGeometry args={[1.82, 1.05, 0.09]} />
      </mesh>
      <mesh position={[0, 0.15, 0.05]} castShadow receiveShadow material={cabinetMat}>
        <boxGeometry args={[1.72, 0.22, 2.02]} />
      </mesh>
      <mesh position={[0, 0.36, 0.06]} castShadow receiveShadow material={mats.fabric.bedding}>
        <boxGeometry args={[1.6, 0.22, 1.9]} />
      </mesh>
      <mesh position={[0, 0.4, 0.6]} castShadow material={mats.fabric.upholstery}>
        <boxGeometry args={[1.64, 0.17, 0.72]} />
      </mesh>
      {[-0.36, 0.36].map((px) => (
        <mesh key={px} position={[px, 0.54, -0.7]} rotation={[0.28, 0, 0]} castShadow material={mats.fabric.bedding}>
          <boxGeometry args={[0.6, 0.13, 0.34]} />
        </mesh>
      ))}
      <GltfFurniture
        path="/models/side_table_01/side_table_01_1k.gltf"
        position={[-1.12, 0, -0.68]}
        scale={0.86}
      />
      <GltfFurniture
        path="/models/side_table_01/side_table_01_1k.gltf"
        position={[1.12, 0, -0.68]}
        scale={0.86}
      />
      <ArchitecturalBedSconce
        position={[-1.12, 1.28, -0.95]}
        mats={mats}
        lightsOn={lightsOn}
        lightBrightness={lightBrightness}
      />
      <ArchitecturalBedSconce
        position={[1.12, 1.28, -0.95]}
        mats={mats}
        lightsOn={lightsOn}
        lightBrightness={lightBrightness}
      />
    </group>
  );
}

/** Modular Kitchen Run + Monolithic Calacatta Waterfall Island + Dual-Bowl Sink */
export function LuxuryModularKitchenRun({
  cabinetMat,
  mats,
}: {
  cabinetMat: THREE.Material;
  mats: ArchitecturalMaterialPalette;
}) {
  return (
    <group>
      {/* Perimeter Counter Base & Upper Cabinets along North Kitchen Wall (z = -5.36, x = -7.4..-4.1) */}
      <mesh position={[-5.75, 0.44, -5.36]} castShadow receiveShadow material={cabinetMat}>
        <boxGeometry args={[3.35, 0.88, 0.68]} />
      </mesh>
      {/* Monolithic Calacatta Gold Marble Countertop Deck */}
      <mesh position={[-5.75, 0.9, -5.35]} castShadow receiveShadow material={mats.stone.whiteMarble}>
        <boxGeometry args={[3.42, 0.045, 0.72]} />
      </mesh>
      {/* Full-Height Calacatta Marble Backsplash */}
      <mesh position={[-5.75, 1.56, -5.66]} receiveShadow material={mats.stone.whiteMarble}>
        <boxGeometry args={[3.4, 1.28, 0.035]} />
      </mesh>
      {/* Upper Floating Smoked Cabinetry (split around Chimney Hood at -5.65) */}
      <mesh position={[-6.82, 2.52, -5.48]} castShadow material={cabinetMat}>
        <boxGeometry args={[1.18, 0.72, 0.42]} />
      </mesh>
      <mesh position={[-4.52, 2.52, -5.48]} castShadow material={cabinetMat}>
        <boxGeometry args={[0.92, 0.72, 0.42]} />
      </mesh>

      {/* Deep Stainless Steel Kitchen Sink + Gooseneck Mixer Faucet (`x = -6.72`) */}
      <group position={[-6.72, 0.91, -5.36]}>
        <mesh material={mats.metal.stainlessSteel}>
          <boxGeometry args={[0.68, 0.03, 0.44]} />
        </mesh>
        <mesh position={[0, 0.14, -0.18]} material={mats.metal.chrome}>
          <cylinderGeometry args={[0.015, 0.02, 0.28, 12]} />
        </mesh>
        <mesh position={[0, 0.27, -0.09]} rotation={[Math.PI / 2, 0, 0]} material={mats.metal.chrome}>
          <cylinderGeometry args={[0.012, 0.012, 0.18, 12]} />
        </mesh>
      </group>

      {/* Calacatta Waterfall Kitchen Island (`x = -5.65, z = -3.35`) */}
      <group position={[-5.65, 0, -3.35]}>
        <mesh position={[0, 0.45, 0]} castShadow receiveShadow material={cabinetMat}>
          <boxGeometry args={[2.85, 0.88, 0.88]} />
        </mesh>
        <mesh position={[0, 0.92, 0.03]} castShadow receiveShadow material={mats.stone.whiteMarble}>
          <boxGeometry args={[2.95, 0.055, 1.04]} />
        </mesh>
        {/* Waterfall Calacatta Stone Legs */}
        <mesh position={[-1.45, 0.45, 0.03]} castShadow receiveShadow material={mats.stone.whiteMarble}>
          <boxGeometry args={[0.055, 0.92, 1.04]} />
        </mesh>
        <mesh position={[1.45, 0.45, 0.03]} castShadow receiveShadow material={mats.stone.whiteMarble}>
          <boxGeometry args={[0.055, 0.92, 1.04]} />
        </mesh>
      </group>
    </group>
  );
}

/** Architectural Spa Bathroom Ensemble (Calacatta Vanity, Mirror, WC, Rain Shower & Glass Screen) */
export function LuxuryBathroomFixtures({
  position = [0, 0, 0],
  rotationY = 0,
  mats,
  lightsOn,
  lightBrightness,
  mirrorLabel = false,
}: {
  position?: [number, number, number];
  rotationY?: number;
  mats: ArchitecturalMaterialPalette;
  lightsOn: boolean;
  lightBrightness: number;
  mirrorLabel?: boolean;
}) {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Floating Walnut & Calacatta Double/Single Vanity */}
      <mesh position={[-0.35, 0.56, -0.9]} castShadow receiveShadow material={mats.wood.smokedWalnut}>
        <boxGeometry args={[1.42, 0.42, 0.52]} />
      </mesh>
      <mesh position={[-0.35, 0.79, -0.9]} castShadow material={mats.stone.whiteMarble}>
        <boxGeometry args={[1.46, 0.045, 0.54]} />
      </mesh>
      {/* Vessel Washbasin & Mixer Faucet */}
      <mesh position={[-0.35, 0.86, -0.88]} castShadow>
        <cylinderGeometry args={[0.22, 0.18, 0.12, 24]} />
        <meshStandardMaterial color="#faf8f3" roughness={0.14} />
      </mesh>
      <mesh position={[-0.35, 0.94, -1.04]} material={mats.metal.chrome}>
        <cylinderGeometry args={[0.015, 0.018, 0.22, 12]} />
      </mesh>

      {/* Backlit Floating Vanity Mirror */}
      <mesh position={[-0.35, 1.56, -1.11]} material={mats.metal.brass}>
        <boxGeometry args={[1.18, 1.05, 0.03]} />
      </mesh>
      <mesh position={[-0.35, 1.56, -1.09]}>
        <planeGeometry args={[1.12, 0.98]} />
        <meshStandardMaterial
          color={mirrorLabel ? "#72808e" : "#687482"}
          roughness={0.04}
          metalness={0.96}
          envMapIntensity={1.1}
        />
      </mesh>
      <mesh position={[-0.35, 1.56, -1.135]}>
        <boxGeometry args={[1.22, 1.09, 0.012]} />
        <meshStandardMaterial
          color="#ffe6bd"
          emissive="#ffd499"
          emissiveIntensity={lightsOn ? 0.55 * lightBrightness : 0.03}
        />
      </mesh>

      {/* Wall-Hung Ceramic Toilet (`x = +0.75`) */}
      <group position={[0.75, 0.38, -0.9]}>
        <mesh castShadow>
          <boxGeometry args={[0.38, 0.36, 0.56]} />
          <meshStandardMaterial color="#faf8f5" roughness={0.14} />
        </mesh>
        <mesh position={[0, 0.2, 0.04]} castShadow>
          <boxGeometry args={[0.36, 0.04, 0.44]} />
          <meshStandardMaterial color="#f5f3ef" roughness={0.18} />
        </mesh>
      </group>

      {/* Tempered Glass Walk-In Rain Shower Enclosure (`z = +0.35`) */}
      <mesh position={[-0.25, 1.25, 0.3]} material={mats.glass.shower}>
        <boxGeometry args={[0.025, 2.45, 1.45]} />
      </mesh>
      <mesh position={[0.65, 2.25, 0.45]} material={mats.metal.chrome}>
        <boxGeometry args={[0.34, 0.03, 0.34]} />
      </mesh>
      <mesh position={[0.65, 1.25, 0.92]} material={mats.metal.chrome}>
        <cylinderGeometry args={[0.014, 0.014, 0.65, 12]} />
      </mesh>
      {/* Brushed Chrome Wall Towel Rail */}
      <mesh position={[-1.08, 1.15, -0.25]} material={mats.metal.chrome}>
        <boxGeometry args={[0.04, 0.025, 0.62]} />
      </mesh>
    </group>
  );
}
