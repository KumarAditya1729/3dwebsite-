"use client";

import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { Environment, OrbitControls } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import {
  APARTMENT_ROOMS,
  getApartmentById,
} from "@/data/showroom";
import { getEquipmentById } from "@/data/equipment";
import { APARTMENT_LIFESTYLE_ROSTER } from "@/data/humans";
import { useShowroomStore } from "@/store/useShowroomStore";
import { GltfFurniture } from "./FurnitureModels";
import { buildShowroomApartmentNavigation } from "@/lib/worldColliders";
import {
  createArchitecturalMaterialPalette,
} from "@/lib/architecturalMaterials";
import { preloadHumanArchetypes } from "@/lib/humanCharacterEngine";
import {
  LIGHTING_PRESETS,
  type LightingPresetId,
} from "@/components/three/proceduralTextures";
import { SkyAtmosphere } from "@/components/three/SkyAtmosphere";
import { HumanCharacter } from "@/components/three/HumanCharacter";
import {
  ArchitecturalFloorLamp,
  ArchitecturalBedSconce,
  LivingMediaWall,
  LuxuryBathroomFixtures,
  LuxuryKingPlatformBed,
  LuxuryModularKitchenRun,
  LuxuryQueenGuestBed,
  LuxurySlidingWardrobe,
  PleatedSheerCurtains,
} from "./LuxuryArchitecturalJoinery";
import { ApartmentAppliances } from "./ApartmentAppliances";

/** Hinged Walnut Architectural Interior Door */
function HingedInteriorDoor({
  position,
  rotationY = 0,
  width = 0.92,
  height = 2.42,
  doorsOpen,
  woodMat,
  brassMat,
  onClick,
}: {
  position: [number, number, number];
  rotationY?: number;
  width?: number;
  height?: number;
  doorsOpen: boolean;
  woodMat: THREE.Material;
  brassMat: THREE.Material;
  onClick: () => void;
}) {
  const leafRef = useRef<THREE.Group | null>(null);
  useFrame((_, dt) => {
    if (!leafRef.current) return;
    leafRef.current.rotation.y = THREE.MathUtils.lerp(
      leafRef.current.rotation.y,
      doorsOpen ? -1.32 : 0,
      Math.min(1, dt * 5),
    );
  });

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Jamb Frame */}
      <mesh position={[0, height / 2, 0]} material={woodMat}>
        <boxGeometry args={[0.14, height + 0.06, width + 0.1]} />
      </mesh>
      <group
        ref={leafRef}
        position={[0, 0, -width / 2]}
        onClick={(e) => {
          e.stopPropagation();
          onClick();
        }}
      >
        <mesh position={[0, height / 2, width / 2]} castShadow receiveShadow material={woodMat}>
          <boxGeometry args={[0.052, height, width - 0.04]} />
        </mesh>
        <mesh position={[0.04, 1.05, width - 0.11]} material={brassMat}>
          <boxGeometry args={[0.05, 0.03, 0.15]} />
        </mesh>
      </group>
    </group>
  );
}

/** Smooth Sliding Glass Terrace Door Leaf */
function SlidingGlassBalconyDoor({
  position,
  width = 2.9,
  height = 2.86,
  doorsOpen,
  glassMat,
  frameMat,
  onClick,
}: {
  position: [number, number, number];
  width?: number;
  height?: number;
  doorsOpen: boolean;
  glassMat: THREE.Material;
  frameMat: THREE.Material;
  onClick: () => void;
}) {
  const panelRef = useRef<THREE.Group | null>(null);
  useFrame((_, dt) => {
    if (!panelRef.current) return;
    panelRef.current.position.x = THREE.MathUtils.lerp(
      panelRef.current.position.x,
      doorsOpen ? -width * 0.44 : 0,
      Math.min(1, dt * 4.5),
    );
  });

  return (
    <group
      position={position}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
    >
      <group ref={panelRef}>
        <mesh position={[0, height / 2, 0]} material={glassMat}>
          <boxGeometry args={[width, height, 0.036]} />
        </mesh>
        <mesh position={[-width / 2, height / 2, 0]} material={frameMat}>
          <boxGeometry args={[0.055, height, 0.075]} />
        </mesh>
        <mesh position={[width / 2, height / 2, 0]} material={frameMat}>
          <boxGeometry args={[0.055, height, 0.075]} />
        </mesh>
      </group>
    </group>
  );
}

export function ApartmentWalkthroughScene({
  lighting: lightingProp,
}: {
  lighting?: LightingPresetId;
}) {
  const { camera } = useThree();
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const ceilingCapRef = useRef<THREE.Group | null>(null);

  const selectedApartmentId = useShowroomStore((s) => s.selectedApartmentId);
  const activeRoom = useShowroomStore((s) => s.activeRoom);
  const walkthroughMode = useShowroomStore((s) => s.walkthroughMode);
  const selectedEquipmentId = useShowroomStore((s) => s.selectedEquipmentId);
  const showResidents = useShowroomStore((s) => s.showResidents);
  const lightsOn = useShowroomStore((s) => s.lightsOn);
  const lightWarmth = useShowroomStore((s) => s.lightWarmth);
  const lightBrightness = useShowroomStore((s) => s.lightBrightness);
  const curtainsOpen = useShowroomStore((s) => s.curtainsOpen);
  const doorsOpen = useShowroomStore((s) => s.doorsOpen);
  const wardrobeOpen = useShowroomStore((s) => s.wardrobeOpen);
  const floorMaterial = useShowroomStore((s) => s.floorMaterial);
  const wallMaterial = useShowroomStore((s) => s.wallMaterial);
  const cabinetMaterial = useShowroomStore((s) => s.cabinetMaterial);
  const lightingPreset = useShowroomStore((s) => s.lightingPreset);
  const qualityProfile = useShowroomStore((s) => s.qualityProfile);
  const cameraResetNonce = useShowroomStore((s) => s.cameraResetNonce);

  const toggleLights = useShowroomStore((s) => s.toggleLights);
  const toggleCurtains = useShowroomStore((s) => s.toggleCurtains);
  const toggleDoors = useShowroomStore((s) => s.toggleDoors);
  const toggleWardrobe = useShowroomStore((s) => s.toggleWardrobe);
  const selectEquipment = useShowroomStore((s) => s.selectEquipment);

  const activeUnit = useMemo(
    () => getApartmentById(selectedApartmentId ?? "0301") ?? getApartmentById("0301")!,
    [selectedApartmentId],
  );
  const hasThirdBedroom = activeUnit.tier !== "2BHK";
  const resolvedLighting = lightingProp ?? lightingPreset;
  const preset = LIGHTING_PRESETS[resolvedLighting];
  const isNight = resolvedLighting === "night";
  const isDusk = resolvedLighting === "golden";

  useEffect(() => {
    preloadHumanArchetypes(APARTMENT_LIFESTYLE_ROSTER);
  }, []);

  const collisionWorld = useMemo(
    () => buildShowroomApartmentNavigation(doorsOpen, hasThirdBedroom),
    [doorsOpen, hasThirdBedroom],
  );

  const archMats = useMemo(() => createArchitecturalMaterialPalette(), []);
  useEffect(() => () => archMats.dispose(), [archMats]);

  const activeFloorMat = archMats.stone[floorMaterial as keyof typeof archMats.stone] ?? archMats.wood.parquetFloor;
  const activeWallMat = archMats.stone[wallMaterial as keyof typeof archMats.stone] ?? archMats.stone.plaster;
  const activeCabinetMat = archMats.wood[cabinetMaterial as keyof typeof archMats.wood] ?? archMats.wood.walnut;

  const isTransitioning = useRef(true);
  const targetCamPos = useRef(new THREE.Vector3(0.0, 12.6, 13.6));
  const targetLookAt = useRef(new THREE.Vector3(0.0, 0.65, 0.25));
  const prevCamKey = useRef("");

  useEffect(() => {
    const eq = getEquipmentById(selectedEquipmentId);
    const key = `${activeUnit.id}:${activeRoom}:${eq?.id ?? "none"}:${cameraResetNonce}`;
    if (key !== prevCamKey.current) {
      prevCamKey.current = key;
      if (eq && eq.tiers.includes(activeUnit.tier)) {
        targetCamPos.current.set(...eq.cameraPos);
        targetLookAt.current.set(...eq.cameraTarget);
      } else {
        const room =
          APARTMENT_ROOMS.find((r) => r.id === activeRoom) ?? APARTMENT_ROOMS[0];
        targetCamPos.current.set(...room.cameraPos);
        targetLookAt.current.set(...room.target);
      }
      isTransitioning.current = true;
    }
  }, [activeUnit, activeRoom, selectedEquipmentId, cameraResetNonce]);

  // First-person WASD / Arrow walkthrough controls
  const keys = useRef<Record<string, boolean>>({});
  useEffect(() => {
    const onDown = (e: KeyboardEvent) => {
      keys.current[e.code] = true;
    };
    const onUp = (e: KeyboardEvent) => {
      keys.current[e.code] = false;
    };
    window.addEventListener("keydown", onDown);
    window.addEventListener("keyup", onUp);
    return () => {
      window.removeEventListener("keydown", onDown);
      window.removeEventListener("keyup", onUp);
    };
  }, []);

  const forwardVec = useRef(new THREE.Vector3());
  const rightVec = useRef(new THREE.Vector3());
  const desiredCamVec = useRef(new THREE.Vector3());
  const prevOrbitTarget = useRef(new THREE.Vector3(0, 1.0, 0));

  useFrame((_, dt) => {
    const controls = controlsRef.current;

    // Auto-reveal open-top cutaway whenever camera sits above roof datum (e.g. Aerial Overview)
    if (ceilingCapRef.current) {
      ceilingCapRef.current.visible = camera.position.y < 3.42 && activeRoom !== "overview";
    }

    if (walkthroughMode === "walk" && controls) {
      camera.getWorldDirection(forwardVec.current);
      forwardVec.current.y = 0;
      if (forwardVec.current.lengthSq() > 0.0001) forwardVec.current.normalize();
      rightVec.current.crossVectors(forwardVec.current, THREE.Object3D.DEFAULT_UP).normalize();

      const moveSpeed = 3.2 * Math.min(dt, 0.05);
      desiredCamVec.current.copy(camera.position);
      let moved = false;

      if (keys.current.KeyW || keys.current.ArrowUp) {
        desiredCamVec.current.addScaledVector(forwardVec.current, moveSpeed);
        moved = true;
      }
      if (keys.current.KeyS || keys.current.ArrowDown) {
        desiredCamVec.current.addScaledVector(forwardVec.current, -moveSpeed);
        moved = true;
      }
      if (keys.current.KeyD || keys.current.ArrowRight) {
        desiredCamVec.current.addScaledVector(rightVec.current, moveSpeed);
        moved = true;
      }
      if (keys.current.KeyA || keys.current.ArrowLeft) {
        desiredCamVec.current.addScaledVector(rightVec.current, -moveSpeed);
        moved = true;
      }

      if (moved) {
        isTransitioning.current = false;
        const resolved = collisionWorld.resolveCameraPosition(
          desiredCamVec.current.x,
          1.54,
          desiredCamVec.current.z,
          0.32,
          0.85,
          0.25,
        );
        const dx = resolved.x - camera.position.x;
        const dz = resolved.z - camera.position.z;
        camera.position.set(resolved.x, 1.54, resolved.z);
        controls.target.set(controls.target.x + dx, 1.54, controls.target.z + dz);
        controls.update();
      }
      return;
    }

    if (controls && isTransitioning.current) {
      const alpha = Math.min(1, dt * 4.8);
      camera.position.lerp(targetCamPos.current, alpha);
      controls.target.lerp(targetLookAt.current, alpha);
      controls.update();

      if (
        camera.position.distanceTo(targetCamPos.current) < 0.06 &&
        controls.target.distanceTo(targetLookAt.current) < 0.06
      ) {
        camera.position.copy(targetCamPos.current);
        controls.target.copy(targetLookAt.current);
        controls.update();
        isTransitioning.current = false;
      }
    } else if (controls && activeRoom !== "overview") {
      // Prevent OrbitControls dragging through interior walls / glass when inside a room
      const resolved = collisionWorld.resolveCameraPosition(
        camera.position.x,
        camera.position.y,
        camera.position.z,
        0.26,
        0.65,
        0.24,
      );
      if (resolved.collided) {
        camera.position.set(resolved.x, THREE.MathUtils.clamp(resolved.y, 0.45, 2.95), resolved.z);
        controls.target.lerp(prevOrbitTarget.current, 0.35);
        controls.update();
      }
    }

    if (controls) {
      prevOrbitTarget.current.copy(controls.target);
    }
  });

  const warmHex = useMemo(() => {
    const c = new THREE.Color("#fff5e6").lerp(new THREE.Color("#ffb668"), lightWarmth);
    return `#${c.getHexString()}`;
  }, [lightWarmth]);

  const coveGlow = lightsOn ? (isNight ? 1.35 : isDusk ? 1.05 : 0.45) * lightBrightness : 0.02;
  const roomLightIntensity = lightsOn
    ? (isNight ? 2.45 : isDusk ? 1.95 : 1.05) * lightBrightness
    : 0;

  return (
    <group>
      <SkyAtmosphere
        lighting={resolvedLighting}
        castShadow={qualityProfile !== "performance"}
        shadowExtent={14}
        shadowFar={80}
      />

      {/* Realistic HDRI Glasshouse Interior Reflection Map */}
      <Environment
        files={
          isNight || isDusk
            ? "/hdr/modern_evening_street_1k.hdr"
            : "/hdr/glasshouse_interior_1k.hdr"
        }
        frames={1}
        resolution={qualityProfile === "performance" ? 64 : 128}
        environmentIntensity={isNight ? 0.26 : isDusk ? 0.34 : 0.44}
      />

      <ambientLight intensity={isNight ? 0.22 : preset.ambientIntensity} color={preset.ambientColor} />

      {/* Real-Time Architectural Room Lights */}
      {roomLightIntensity > 0 && (
        <>
          <pointLight position={[-5.1, 2.85, 3.0]} intensity={roomLightIntensity * 1.15} distance={10} color={warmHex} />
          <pointLight position={[-5.5, 2.75, -0.75]} intensity={roomLightIntensity * 0.95} distance={8} color={warmHex} />
          <pointLight position={[-5.6, 2.75, -4.1]} intensity={roomLightIntensity * 0.95} distance={8} color={warmHex} />
          <pointLight position={[6.5, 2.75, 3.6]} intensity={roomLightIntensity * 0.95} distance={8} color={warmHex} />
          <pointLight position={[6.6, 2.7, -3.7]} intensity={roomLightIntensity * 0.85} distance={7.5} color={warmHex} />
          <pointLight position={[0.0, 2.8, -4.2]} intensity={roomLightIntensity * 0.85} distance={7} color={warmHex} />
        </>
      )}

      {/* ── FLOOR SLABS & WET-ZONE TILE INLAYS ────────────────────────────────── */}
      {/* Main Continuous Apartment Floor Deck (17.2m x 11.6m) */}
      <mesh position={[0, -0.1, 0]} receiveShadow material={activeFloorMat}>
        <boxGeometry args={[17.4, 0.2, 11.8]} />
      </mesh>
      {/* Common Bathroom Porcelain Slab Tile */}
      <mesh position={[3.25, 0.006, -4.3]} receiveShadow material={archMats.stone.granite}>
        <boxGeometry args={[2.8, 0.012, 2.8]} />
      </mesh>
      {/* Master Bathroom Porcelain Slab Tile */}
      <mesh position={[3.25, 0.006, 1.15]} receiveShadow material={archMats.stone.marbleTile}>
        <boxGeometry args={[2.8, 0.012, 2.7]} />
      </mesh>
      {/* Sky Balcony Exterior Deck (`z: 5.6..8.1, x: -8.6..+8.6`) */}
      <mesh position={[0, -0.095, 6.88]} receiveShadow material={archMats.wood.teak}>
        <boxGeometry args={[17.4, 0.19, 2.55]} />
      </mesh>

      {/* ── EXTERIOR ENVELOPE WALLS & PANORAMIC SLIDING GLASS ─────────────────── */}
      {/* North Wall (with Main Double Entry Frame at x = 0) */}
      <mesh position={[-4.7, 1.6, -5.8]} castShadow receiveShadow material={activeWallMat}>
        <boxGeometry args={[7.8, 3.2, 0.26]} />
      </mesh>
      <mesh position={[4.7, 1.6, -5.8]} castShadow receiveShadow material={activeWallMat}>
        <boxGeometry args={[7.8, 3.2, 0.26]} />
      </mesh>
      <mesh position={[0, 2.9, -5.8]} castShadow receiveShadow material={activeWallMat}>
        <boxGeometry args={[1.6, 0.6, 0.26]} />
      </mesh>
      {/* Main Double Walnut Entrance Door */}
      <mesh position={[0, 1.32, -5.75]} castShadow material={activeCabinetMat}>
        <boxGeometry args={[1.56, 2.64, 0.1]} />
      </mesh>

      {/* West Wall (`x = -8.6`) + Dining Clerestory Window */}
      <mesh position={[-8.6, 1.6, -3.7]} castShadow receiveShadow material={activeWallMat}>
        <boxGeometry args={[0.26, 3.2, 4.4]} />
      </mesh>
      <mesh position={[-8.6, 1.6, 3.1]} castShadow receiveShadow material={activeWallMat}>
        <boxGeometry args={[0.26, 3.2, 5.4]} />
      </mesh>
      <mesh position={[-8.6, 0.48, -0.55]} castShadow receiveShadow material={activeWallMat}>
        <boxGeometry args={[0.26, 0.96, 1.9]} />
      </mesh>
      <mesh position={[-8.6, 2.86, -0.55]} castShadow receiveShadow material={activeWallMat}>
        <boxGeometry args={[0.26, 0.68, 1.9]} />
      </mesh>
      <mesh position={[-8.58, 1.74, -0.55]} material={archMats.glass.clear}>
        <boxGeometry args={[0.04, 1.56, 1.88]} />
      </mesh>

      {/* East Wall (`x = +8.6`) with Framed Bedroom Windows */}
      <mesh position={[8.6, 1.6, 0]} castShadow receiveShadow material={activeWallMat}>
        <boxGeometry args={[0.26, 3.2, 11.8]} />
      </mesh>
      {[-3.6, -0.1, 3.65].map((wz, wi) => (
        <mesh key={wi} position={[8.44, 1.72, wz]} material={archMats.glass.clear}>
          <boxGeometry args={[0.06, 1.85, 1.9]} />
        </mesh>
      ))}

      {/* South Panoramic Low-E Curtain Wall + Openable Terrace Sliders (`z = 5.6`) */}
      <mesh position={[-7.5, 1.6, 5.6]} material={archMats.glass.clear}>
        <boxGeometry args={[2.1, 3.1, 0.05]} />
      </mesh>
      <SlidingGlassBalconyDoor
        position={[-4.9, 0, 5.6]}
        width={3.0}
        height={2.95}
        doorsOpen={doorsOpen}
        glassMat={archMats.glass.clear}
        frameMat={archMats.metal.matteBlack}
        onClick={toggleDoors}
      />
      <mesh position={[0.4, 1.6, 5.6]} material={archMats.glass.clear}>
        <boxGeometry args={[7.6, 3.1, 0.05]} />
      </mesh>
      <SlidingGlassBalconyDoor
        position={[5.5, 0, 5.6]}
        width={2.6}
        height={2.95}
        doorsOpen={doorsOpen}
        glassMat={archMats.glass.clear}
        frameMat={archMats.metal.matteBlack}
        onClick={toggleDoors}
      />
      <mesh position={[7.7, 1.6, 5.6]} material={archMats.glass.clear}>
        <boxGeometry args={[1.8, 3.1, 0.05]} />
      </mesh>
      {/* Window Mullion Posts */}
      {[-8.48, -6.4, -3.4, -0.4, 1.8, 4.2, 6.8, 8.48].map((mx) => (
        <mesh key={mx} position={[mx, 1.6, 5.6]} material={archMats.metal.matteBlack}>
          <boxGeometry args={[0.075, 3.2, 0.09]} />
        </mesh>
      ))}

      {/* Sky Balcony Laminated Glass Balustrade + Brushed Aluminium Top Rail */}
      <mesh position={[0, 0.56, 8.05]} material={archMats.glass.balcony}>
        <boxGeometry args={[17.1, 1.12, 0.04]} />
      </mesh>
      <mesh position={[0, 1.13, 8.05]} material={archMats.metal.brushedAluminium}>
        <boxGeometry args={[17.15, 0.045, 0.07]} />
      </mesh>
      {[-8.55, 8.55].map((rx) => (
        <mesh key={rx} position={[rx, 0.56, 6.85]} material={archMats.glass.balcony}>
          <boxGeometry args={[0.04, 1.12, 2.45]} />
        </mesh>
      ))}

      {/* ── INTERIOR ROOM DIVIDING WALLS & OPEN DOORS ─────────────────────────── */}
      {/* Central Acoustic Spine (`x = +1.8`) */}
      <mesh position={[1.8, 1.6, -4.02]} castShadow receiveShadow material={activeWallMat}>
        <boxGeometry args={[0.18, 3.2, 3.55]} />
      </mesh>
      <mesh position={[1.8, 1.6, 1.65]} castShadow receiveShadow material={activeWallMat}>
        <boxGeometry args={[0.18, 3.2, 4.4]} />
      </mesh>
      <mesh position={[1.8, 1.6, 5.32]} castShadow receiveShadow material={activeWallMat}>
        <boxGeometry args={[0.18, 3.2, 0.55]} />
      </mesh>
      <HingedInteriorDoor
        position={[1.8, 0, 4.45]}
        width={1.15}
        doorsOpen={doorsOpen}
        woodMat={activeCabinetMat}
        brassMat={archMats.metal.brass}
        onClick={toggleDoors}
      />

      {/* Common Bath Enclosure (`x: 1.8..4.7, z: -5.7..-2.9`) */}
      <mesh position={[4.7, 1.6, -4.3]} castShadow receiveShadow material={activeWallMat}>
        <boxGeometry args={[0.18, 3.2, 2.8]} />
      </mesh>
      <mesh position={[2.3, 1.6, -2.9]} castShadow receiveShadow material={activeWallMat}>
        <boxGeometry args={[1.0, 3.2, 0.18]} />
      </mesh>
      <mesh position={[4.2, 1.6, -2.9]} castShadow receiveShadow material={activeWallMat}>
        <boxGeometry args={[1.0, 3.2, 0.18]} />
      </mesh>
      <HingedInteriorDoor
        position={[3.25, 0, -2.9]}
        rotationY={Math.PI / 2}
        width={0.9}
        doorsOpen={doorsOpen}
        woodMat={activeCabinetMat}
        brassMat={archMats.metal.brass}
        onClick={toggleDoors}
      />

      {/* East Vestibule / Bedroom Corridor Partition (`x = +4.7`) */}
      <mesh position={[4.7, 1.6, -2.75]} castShadow receiveShadow material={activeWallMat}>
        <boxGeometry args={[0.18, 3.2, 0.3]} />
      </mesh>
      <HingedInteriorDoor
        position={[4.7, 0, -2.15]}
        width={0.92}
        doorsOpen={doorsOpen}
        woodMat={activeCabinetMat}
        brassMat={archMats.metal.brass}
        onClick={toggleDoors}
      />
      <mesh position={[4.7, 1.6, -1.48]} castShadow receiveShadow material={activeWallMat}>
        <boxGeometry args={[0.18, 3.2, 0.42]} />
      </mesh>
      {hasThirdBedroom ? (
        <HingedInteriorDoor
          position={[4.7, 0, -0.8]}
          width={0.92}
          doorsOpen={doorsOpen}
          woodMat={activeCabinetMat}
          brassMat={archMats.metal.brass}
          onClick={toggleDoors}
        />
      ) : null}
      <mesh position={[4.7, 1.6, 0.65]} castShadow receiveShadow material={activeWallMat}>
        <boxGeometry args={[0.18, 3.2, 1.95]} />
      </mesh>

      {/* Bed 2 / Bed 3 Cross Wall & Bed 3 / Master Cross Wall */}
      <mesh position={[6.6, 1.6, -1.6]} castShadow receiveShadow material={activeWallMat}>
        <boxGeometry args={[3.8, 3.2, 0.18]} />
      </mesh>
      {hasThirdBedroom && (
        <mesh position={[6.6, 1.6, 1.6]} castShadow receiveShadow material={activeWallMat}>
          <boxGeometry args={[3.8, 3.2, 0.18]} />
        </mesh>
      )}

      {/* Master Bath Enclosure (`x: 1.8..4.7, z: -0.2..2.5`) */}
      <mesh position={[3.25, 1.6, -0.2]} castShadow receiveShadow material={activeWallMat}>
        <boxGeometry args={[2.9, 3.2, 0.18]} />
      </mesh>
      <mesh position={[2.35, 1.6, 2.5]} castShadow receiveShadow material={activeWallMat}>
        <boxGeometry args={[1.05, 3.2, 0.18]} />
      </mesh>
      <mesh position={[4.25, 1.6, 2.5]} castShadow receiveShadow material={activeWallMat}>
        <boxGeometry args={[0.95, 3.2, 0.18]} />
      </mesh>
      <HingedInteriorDoor
        position={[3.35, 0, 2.5]}
        rotationY={Math.PI / 2}
        width={0.92}
        doorsOpen={doorsOpen}
        woodMat={activeCabinetMat}
        brassMat={archMats.metal.brass}
        onClick={toggleDoors}
      />

      {/* ── AUTO-CUTAWAY ACOUSTIC CEILING & COVE LIGHTING CAP ─────────────────── */}
      <group ref={ceilingCapRef}>
        <mesh position={[0, 3.22, 0]} receiveShadow>
          <boxGeometry args={[17.4, 0.14, 11.8]} />
          <meshStandardMaterial color="#f1ede5" roughness={0.86} />
        </mesh>
        {/* Warm 2700K Living & Master Linear Perimeter Coves */}
        <mesh position={[-5.1, 3.12, 3.2]}>
          <boxGeometry args={[5.4, 0.03, 4.2]} />
          <meshStandardMaterial color="#ffe4bc" emissive="#ffd18f" emissiveIntensity={coveGlow} />
        </mesh>
        <mesh position={[6.5, 3.12, 3.65]}>
          <boxGeometry args={[3.4, 0.03, 3.4]} />
          <meshStandardMaterial color="#ffe4bc" emissive="#ffd18f" emissiveIntensity={coveGlow} />
        </mesh>
      </group>

      {/* ── ENTRANCE FOYER ZONE (`x: -1.8..+1.8, z: -5.8..-3.2`) ───────────────── */}
      <GltfFurniture
        path="/models/modern_wooden_cabinet/modern_wooden_cabinet_1k.gltf"
        position={[1.38, 0, -4.4]}
        rotation={[0, -Math.PI / 2, 0]}
        scale={0.88}
      />
      <GltfFurniture
        path="/models/brass_vase_02/brass_vase_02_1k.gltf"
        position={[1.38, 0.85, -4.4]}
        targetHeight={0.32}
      />
      <GltfFurniture
        path="/models/modern_ceiling_lamp_01/modern_ceiling_lamp_01_1k.gltf"
        position={[0.0, 2.38, -4.4]}
        scale={0.95}
      />

      {/* ── LIVING SALON ZONE (`x: -8.5..-1.8, z: +0.8..+5.6`) ─────────────────── */}
      <LivingMediaWall
        position={[-8.46, 0, 3.2]}
        rotationY={Math.PI / 2}
        mats={archMats}
        lightsOn={lightsOn}
      />
      {/* Herringbone Wool Area Rug */}
      <mesh position={[-5.65, 0.012, 3.2]} receiveShadow material={archMats.fabric.carpet}>
        <boxGeometry args={[3.8, 0.018, 4.4]} />
      </mesh>
      <GltfFurniture
        path="/models/sofa_03/sofa_03_1k.gltf"
        position={[-4.8, 0, 3.2]}
        rotation={[0, -Math.PI / 2, 0]}
        scale={1.0}
        onClick={() => selectEquipment("furn-sofa")}
      />
      <GltfFurniture
        path="/models/throw_pillows_01/throw_pillows_01_1k.gltf"
        position={[-4.76, 0.42, 3.2]}
        rotation={[0, -Math.PI / 2, 0]}
        targetHeight={0.34}
      />
      <GltfFurniture
        path="/models/CoffeeTable_01/CoffeeTable_01_1k.gltf"
        position={[-6.45, 0, 3.2]}
        rotation={[0, Math.PI / 2, 0]}
        scale={1.0}
        onClick={() => selectEquipment("furn-sofa")}
      />
      <GltfFurniture
        path="/models/book_encyclopedia_set_01/book_encyclopedia_set_01_1k.gltf"
        position={[-6.45, 0.52, 2.85]}
        rotation={[0, 0.3, 0]}
        targetHeight={0.14}
      />
      <GltfFurniture
        path="/models/ceramic_vase_01/ceramic_vase_01_1k.gltf"
        position={[-6.45, 0.52, 3.5]}
        scale={0.95}
      />
      <GltfFurniture
        path="/models/ArmChair_01/ArmChair_01_1k.gltf"
        position={[-5.35, 0, 4.78]}
        rotation={[0, -2.35, 0]}
        scale={1.0}
      />
      <GltfFurniture
        path="/models/Ottoman_01/Ottoman_01_1k.gltf"
        position={[-6.15, 0, 1.68]}
        rotation={[0, 0.4, 0]}
        targetHeight={0.44}
      />
      <GltfFurniture
        path="/models/side_table_01/side_table_01_1k.gltf"
        position={[-4.8, 0, 1.68]}
        scale={0.96}
      />
      <GltfFurniture
        path="/models/fern_02/fern_02_1k.gltf"
        position={[-4.8, 0.54, 1.68]}
        targetHeight={0.19}
      />
      <GltfFurniture
        path="/models/potted_plant_04/potted_plant_04_1k.gltf"
        position={[-7.65, 0, 1.15]}
        targetHeight={1.25}
      />
      <ArchitecturalFloorLamp
        position={[-4.5, 0, 4.82]}
        mats={archMats}
        lightsOn={lightsOn}
        lightBrightness={lightBrightness}
        onClick={() => {
          toggleLights();
          selectEquipment("eq-led-cove");
        }}
      />
      {/* Realistic Sinusoidal Pleated Sheer Curtains across South Living Glazing */}
      <PleatedSheerCurtains
        position={[-5.0, 1.56, 5.42]}
        width={5.6}
        height={3.02}
        curtainsOpen={curtainsOpen}
        mats={archMats}
        onClick={() => {
          toggleCurtains();
          selectEquipment("furn-curtains");
        }}
      />

      {/* ── DINING & MODULAR KITCHEN ZONE (`x: -8.5..-2.4, z: -5.7..+0.7`) ────── */}
      <LuxuryModularKitchenRun cabinetMat={activeCabinetMat} mats={archMats} />
      <GltfFurniture
        path="/models/bar_chair_round_01/bar_chair_round_01_1k.gltf"
        position={[-6.4, 0, -2.55]}
        rotation={[0, Math.PI, 0]}
        scale={1.0}
      />
      <GltfFurniture
        path="/models/bar_chair_round_01/bar_chair_round_01_1k.gltf"
        position={[-5.65, 0, -2.55]}
        rotation={[0, Math.PI, 0]}
        scale={1.0}
      />
      <GltfFurniture
        path="/models/bar_chair_round_01/bar_chair_round_01_1k.gltf"
        position={[-4.9, 0, -2.55]}
        rotation={[0, Math.PI, 0]}
        scale={1.0}
      />

      {/* 6-Seater Oak Dining Table, Chairs & Linear Chandelier */}
      <GltfFurniture
        path="/models/dining_table/dining_table_1k.gltf"
        position={[-5.5, 0, -0.75]}
        scale={1.08}
        onClick={() => selectEquipment("furn-dining")}
      />
      <GltfFurniture
        path="/models/dining_chair_02/dining_chair_02_1k.gltf"
        position={[-6.65, 0, -0.75]}
        rotation={[0, Math.PI / 2, 0]}
        scale={1.0}
      />
      <GltfFurniture
        path="/models/dining_chair_02/dining_chair_02_1k.gltf"
        position={[-4.35, 0, -0.75]}
        rotation={[0, -Math.PI / 2, 0]}
        scale={1.0}
      />
      {[-5.95, -5.05].map((cx) => (
        <group key={cx}>
          <GltfFurniture
            path="/models/dining_chair_02/dining_chair_02_1k.gltf"
            position={[cx, 0, -1.42]}
            rotation={[0, 0, 0]}
            scale={1.0}
          />
          <GltfFurniture
            path="/models/dining_chair_02/dining_chair_02_1k.gltf"
            position={[cx, 0, -0.08]}
            rotation={[0, Math.PI, 0]}
            scale={1.0}
          />
        </group>
      ))}
      <GltfFurniture
        path="/models/brass_vase_02/brass_vase_02_1k.gltf"
        position={[-5.5, 0.77, -0.75]}
        targetHeight={0.32}
      />
      <GltfFurniture
        path="/models/modern_ceiling_lamp_01/modern_ceiling_lamp_01_1k.gltf"
        position={[-5.5, 2.2, -0.75]}
        scale={1.05}
      />
      <GltfFurniture
        path="/models/hanging_picture_frame_01/hanging_picture_frame_01_1k.gltf"
        position={[-8.44, 1.75, -1.95]}
        rotation={[0, Math.PI / 2, 0]}
        targetHeight={0.78}
      />

      {/* ── MASTER BEDROOM SUITE (`x: +1.9..+8.5, z: +1.6..+5.6`) ─────────────── */}
      <mesh position={[6.5, 0.012, 3.65]} receiveShadow material={archMats.fabric.carpet}>
        <boxGeometry args={[3.4, 0.018, 3.3]} />
      </mesh>
      <LuxuryKingPlatformBed
        position={[7.2, 0, 3.65]}
        rotationY={-Math.PI / 2}
        cabinetMat={activeCabinetMat}
        mats={archMats}
        lightsOn={lightsOn}
        lightBrightness={lightBrightness}
      />
      <LuxurySlidingWardrobe
        position={[5.8, 0, 1.92]}
        width={2.6}
        cabinetMat={activeCabinetMat}
        mats={archMats}
        wardrobeOpen={wardrobeOpen}
        onToggleWardrobe={() => {
          toggleWardrobe();
          selectEquipment("furn-wardrobe");
        }}
        lightsOn={lightsOn}
        lightBrightness={lightBrightness}
      />
      <GltfFurniture
        path="/models/hanging_picture_frame_02/hanging_picture_frame_02_1k.gltf"
        position={[8.42, 1.8, 3.65]}
        rotation={[0, -Math.PI / 2, 0]}
        targetHeight={0.62}
      />
      <PleatedSheerCurtains
        position={[5.5, 1.56, 5.42]}
        width={3.6}
        height={3.02}
        curtainsOpen={curtainsOpen}
        mats={archMats}
        onClick={() => {
          toggleCurtains();
          selectEquipment("furn-curtains");
        }}
      />

      {/* ── BEDROOM 2 GUEST SUITE (`x: +4.7..+8.5, z: -5.7..-1.6`) ─────────────── */}
      <mesh position={[6.7, 0.012, -3.65]} receiveShadow material={archMats.fabric.carpet}>
        <boxGeometry args={[2.8, 0.018, 2.7]} />
      </mesh>
      <LuxuryQueenGuestBed
        position={[7.15, 0, -3.65]}
        rotationY={-Math.PI / 2}
        cabinetMat={activeCabinetMat}
        mats={archMats}
        lightsOn={lightsOn}
        lightBrightness={lightBrightness}
      />
      <LuxurySlidingWardrobe
        position={[5.7, 0, -5.32]}
        width={1.7}
        cabinetMat={activeCabinetMat}
        mats={archMats}
        wardrobeOpen={wardrobeOpen}
        onToggleWardrobe={toggleWardrobe}
        lightsOn={lightsOn}
        lightBrightness={lightBrightness}
      />
      <GltfFurniture
        path="/models/potted_plant_04/potted_plant_04_1k.gltf"
        position={[5.15, 0, -4.9]}
        targetHeight={1.08}
      />

      {/* ── BEDROOM 3 / ARCHITECT STUDY (`3BHK` & `PENTHOUSE` ONLY) ───────────── */}
      {hasThirdBedroom && (
        <group>
          <GltfFurniture
            path="/models/WoodenTable_01/WoodenTable_01_1k.gltf"
            position={[6.4, 0, -0.78]}
            targetHeight={0.74}
            onClick={() => selectEquipment("furn-study-desk")}
          />
          <GltfFurniture
            path="/models/desk_lamp_arm_01/desk_lamp_arm_01_1k.gltf"
            position={[6.98, 0.75, -0.82]}
            rotation={[0, -0.6, 0]}
            scale={0.78}
          />
          <GltfFurniture
            path="/models/dining_chair_02/dining_chair_02_1k.gltf"
            position={[6.4, 0, -0.02]}
            rotation={[0, Math.PI, 0]}
            scale={1.0}
          />
          {/* Upholstered Guest Daybed + Wall Bookcase */}
          <mesh position={[6.2, 0.24, 0.98]} castShadow receiveShadow material={archMats.fabric.upholstery}>
            <boxGeometry args={[1.95, 0.44, 0.92]} />
          </mesh>
          <mesh position={[8.22, 1.25, 0.15]} castShadow receiveShadow material={activeCabinetMat}>
            <boxGeometry args={[0.38, 2.4, 2.1]} />
          </mesh>
          <ArchitecturalBedSconce
            position={[8.42, 1.45, 0.95]}
            rotationY={-Math.PI / 2}
            mats={archMats}
            lightsOn={lightsOn}
            lightBrightness={lightBrightness}
          />
        </group>
      )}

      {/* ── MASTER & COMMON LUXURY BATHROOMS ──────────────────────────────────── */}
      <LuxuryBathroomFixtures
        position={[3.35, 0, 1.15]}
        mats={archMats}
        lightsOn={lightsOn}
        lightBrightness={lightBrightness}
        mirrorLabel
      />
      <LuxuryBathroomFixtures
        position={[3.35, 0, -4.3]}
        mats={archMats}
        lightsOn={lightsOn}
        lightBrightness={lightBrightness}
      />

      {/* ── PRIVATE SKY BALCONY BISTRO LOUNGE & PLANTERS ──────────────────────── */}
      <GltfFurniture
        path="/models/outdoor_table_chair_set_01/outdoor_table_chair_set_01_1k.gltf"
        position={[-4.2, 0, 6.95]}
        scale={1.05}
        onClick={() => selectEquipment("furn-balcony-set")}
      />
      <GltfFurniture
        path="/models/potted_plant_04/potted_plant_04_1k.gltf"
        position={[-7.55, 0, 7.15]}
        targetHeight={1.15}
      />
      <GltfFurniture
        path="/models/potted_plant_04/potted_plant_04_1k.gltf"
        position={[7.45, 0, 7.15]}
        targetHeight={1.18}
      />
      <GltfFurniture
        path="/models/fern_02/fern_02_1k.gltf"
        position={[2.45, 0, 7.28]}
        targetHeight={0.55}
      />

      {/* ── INTERACTIVE ELECTRICAL, PLUMBING & SMART-HOME EQUIPMENT ───────────── */}
      <ApartmentAppliances tier={activeUnit.tier} mats={archMats} />

      {/* ── OPTIONAL PHOTOREALISTIC RESIDENTIAL VISITORS & ARCHITECT ──────────── */}
      {showResidents &&
        APARTMENT_LIFESTYLE_ROSTER.map((actor) => (
          <HumanCharacter
            key={actor.id}
            id={actor.id}
            archetype={actor.archetype}
            pose={actor.pose}
            position={actor.position}
            rotationY={actor.rotationY}
            heightM={actor.heightM}
            phaseOffset={actor.phaseOffset}
            materialOverride={actor.materialOverride}
            isSpeaking={actor.pose === "talk" || actor.pose === "present"}
            castShadow={qualityProfile !== "performance"}
          />
        ))}

      <OrbitControls
        ref={controlsRef}
        enabled={walkthroughMode === "orbit"}
        enableDamping
        dampingFactor={0.075}
        minDistance={1.15}
        maxDistance={26}
        minPolarAngle={0.2}
        maxPolarAngle={Math.PI / 2 - 0.04}
        onStart={() => {
          isTransitioning.current = false;
        }}
      />
    </group>
  );
}
