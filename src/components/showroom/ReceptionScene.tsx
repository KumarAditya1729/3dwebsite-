"use client";

import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { Environment, OrbitControls } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import { APARTMENT_LIFESTYLE_ROSTER, SHOWROOM_RECEPTION_ROSTER } from "@/data/humans";
import { getCalacattaMarbleTextures } from "@/lib/architecturalMaterials";
import { preloadHumanArchetypes } from "@/lib/humanCharacterEngine";
import { useShowroomStore } from "@/store/useShowroomStore";
import {
  getProceduralMaterialMaps,
  LIGHTING_PRESETS,
  type LightingPresetId,
} from "@/components/three/proceduralTextures";
import { AvatarActor } from "./AvatarActor";
import { GltfFurniture } from "./FurnitureModels";

export function ReceptionScene({
  activeActor,
  lighting = "afternoon",
}: {
  activeActor: "receptionist" | "maleCustomer" | "femaleCustomer";
  lighting?: LightingPresetId;
}) {
  const { camera } = useThree();
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const qualityProfile = useShowroomStore((s) => s.qualityProfile);
  const isNight = lighting === "night";
  const isDusk = lighting === "golden";
  const preset = LIGHTING_PRESETS[lighting];

  const hasSetInitial = useRef(false);
  useFrame(() => {
    if (!hasSetInitial.current && controlsRef.current) {
      camera.position.set(0.85, 1.64, 4.5);
      controlsRef.current.target.set(0.95, 1.15, -0.6);
      controlsRef.current.update();
      hasSetInitial.current = true;
    }
  });

  useEffect(() => {
    preloadHumanArchetypes([
      ...Object.values(SHOWROOM_RECEPTION_ROSTER),
      ...APARTMENT_LIFESTYLE_ROSTER,
    ]);
  }, []);

  const calacatta = useMemo(() => getCalacattaMarbleTextures(), []);
  const walnutMaps = useMemo(() => getProceduralMaterialMaps("timber"), []);

  const lampIntensity = isNight ? 5.2 : isDusk ? 4.0 : 2.8;

  return (
    <group>
      <color attach="background" args={[isNight ? "#0d121c" : isDusk ? "#2c221d" : "#22262e"]} />
      <ambientLight intensity={isNight ? 0.28 : 0.45} color={preset.ambientColor} />
      <hemisphereLight
        args={[isNight ? "#304464" : "#ece7df", "#383028", isNight ? 0.25 : 0.4]}
      />

      <Environment
        files="/hdr/glasshouse_interior_1k.hdr"
        environmentIntensity={isNight ? 0.45 : isDusk ? 0.72 : 0.92}
        frames={1}
        resolution={qualityProfile === "performance" ? 64 : 128}
      />

      {/* Crisp Studio Key + Back Rim Hair Catchlights */}
      <pointLight position={[-1.9, 2.25, -2.9]} intensity={isNight ? 1.8 : 2.6} distance={8} color="#d8e9ff" />
      <pointLight position={[2.2, 2.25, -2.9]} intensity={isNight ? 1.8 : 2.6} distance={8} color="#ffe4bd" />

      <directionalLight
        position={[4.5, 7.2, 5.5]}
        intensity={isNight ? 1.05 : isDusk ? 2.1 : 2.45}
        color={preset.sunColor}
        castShadow={qualityProfile !== "performance"}
        shadow-mapSize={qualityProfile === "high" ? [1536, 1536] : [1024, 1024]}
        shadow-bias={-0.0004}
      />
      <pointLight position={[0.2, 3.65, -1.2]} intensity={lampIntensity} distance={11} color="#ffe0b5" />
      <pointLight position={[-3.0, 2.8, 1.4]} intensity={lampIntensity * 0.65} distance={9} color="#ffe6c4" />

      {/* Monolithic Honed Calacatta Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[18, 16]} />
        <meshStandardMaterial
          map={calacatta.map}
          normalMap={calacatta.normalMap}
          normalScale={new THREE.Vector2(0.16, 0.16)}
          roughnessMap={calacatta.roughnessMap}
          roughness={0.82}
          metalness={0.02}
          envMapIntensity={1.15}
        />
      </mesh>

      {/* Architectural Plaster Wall & Fluted Walnut Baffle Back Feature */}
      <mesh position={[0, 2.35, -4.4]} receiveShadow>
        <boxGeometry args={[18, 4.7, 0.3]} />
        <meshStandardMaterial color="#1f232b" roughness={0.85} />
      </mesh>

      <mesh position={[0.2, 2.35, -4.22]} receiveShadow castShadow>
        <boxGeometry args={[5.4, 4.5, 0.08]} />
        <meshStandardMaterial
          map={walnutMaps.map}
          bumpMap={walnutMaps.bumpMap}
          bumpScale={0.02}
          roughness={0.58}
        />
      </mesh>

      {/* Brass Lobby Wordmark Plinth & Cove Strip */}
      <mesh position={[0.2, 2.65, -4.16]}>
        <boxGeometry args={[2.9, 0.56, 0.04]} />
        <meshStandardMaterial color="#c4a06d" roughness={0.28} metalness={0.86} />
      </mesh>
      <mesh position={[0.2, 4.52, -4.08]}>
        <boxGeometry args={[5.4, 0.05, 0.08]} />
        <meshStandardMaterial color="#ffdca8" emissive="#ffd196" emissiveIntensity={1.8} />
      </mesh>

      {/* Sculptural Calacatta & Brushed Brass Reception Desk */}
      <group position={[0.25, 0, -1.65]}>
        <mesh position={[0, 0.52, 0]} castShadow receiveShadow>
          <boxGeometry args={[3.5, 1.04, 0.88]} />
          <meshStandardMaterial
            map={calacatta.map}
            normalMap={calacatta.normalMap}
            normalScale={new THREE.Vector2(0.18, 0.18)}
            roughnessMap={calacatta.roughnessMap}
            roughness={0.84}
            metalness={0.03}
            envMapIntensity={1.2}
          />
        </mesh>
        <mesh position={[0, 0.52, 0.45]} castShadow>
          <boxGeometry args={[3.15, 0.035, 0.02]} />
          <meshStandardMaterial color="#c4a06d" roughness={0.24} metalness={0.88} />
        </mesh>
        <mesh position={[0, 1.055, 0.06]} castShadow>
          <boxGeometry args={[3.56, 0.03, 0.94]} />
          <meshStandardMaterial color="#1f2329" roughness={0.35} metalness={0.18} />
        </mesh>
        {/* Architectural iMac Display & Scaled Tower Study Model on Desk */}
        <mesh position={[0.15, 1.24, 0.02]} rotation={[0, -0.05, 0]} castShadow>
          <boxGeometry args={[0.52, 0.34, 0.025]} />
          <meshStandardMaterial color="#181a1f" roughness={0.2} metalness={0.82} />
        </mesh>
        <mesh position={[0.15, 1.24, 0.036]} rotation={[0, -0.05, 0]}>
          <planeGeometry args={[0.48, 0.29]} />
          <meshStandardMaterial color="#122130" emissive="#5fb4dc" emissiveIntensity={0.75} />
        </mesh>
        <mesh position={[-1.08, 1.18, 0.02]} castShadow>
          <boxGeometry args={[0.22, 0.24, 0.22]} />
          <meshStandardMaterial color="#d8cfc0" roughness={0.35} />
        </mesh>
      </group>

      {/* Ceiling Chandeliers */}
      <GltfFurniture
        path="/models/modern_ceiling_lamp_01/modern_ceiling_lamp_01_1k.gltf"
        position={[-1.4, 3.85, -0.25]}
        scale={1.32}
      />
      <GltfFurniture
        path="/models/modern_ceiling_lamp_01/modern_ceiling_lamp_01_1k.gltf"
        position={[1.8, 3.85, -0.25]}
        scale={1.32}
      />

      {/* Biophilic Lobby Planters & Visitor Lounge Chair */}
      <GltfFurniture
        path="/models/potted_plant_04/potted_plant_04_1k.gltf"
        position={[-3.35, 0, -3.55]}
        targetHeight={1.25}
      />
      <GltfFurniture
        path="/models/potted_plant_04/potted_plant_04_1k.gltf"
        position={[3.65, 0, -3.55]}
        targetHeight={1.25}
      />
      <GltfFurniture
        path="/models/ArmChair_01/ArmChair_01_1k.gltf"
        position={[3.15, 0, 1.25]}
        rotation={[0, -0.9, 0]}
        scale={1.08}
      />
      <GltfFurniture
        path="/models/side_table_01/side_table_01_1k.gltf"
        position={[3.75, 0, 0.45]}
        scale={0.95}
      />

      {/* Three Realistically Proportioned Showroom Humans */}
      <AvatarActor
        role="receptionist"
        position={SHOWROOM_RECEPTION_ROSTER.receptionist.position}
        rotationY={SHOWROOM_RECEPTION_ROSTER.receptionist.rotationY}
        pose={activeActor === "receptionist" ? "talk" : "idle"}
        isSpeaking={activeActor === "receptionist"}
      />
      <AvatarActor
        role="maleCustomer"
        position={SHOWROOM_RECEPTION_ROSTER.maleCustomer.position}
        rotationY={SHOWROOM_RECEPTION_ROSTER.maleCustomer.rotationY}
        pose={activeActor === "maleCustomer" ? "talk" : "idle"}
        isSpeaking={activeActor === "maleCustomer"}
      />
      <AvatarActor
        role="femaleCustomer"
        position={SHOWROOM_RECEPTION_ROSTER.femaleCustomer.position}
        rotationY={SHOWROOM_RECEPTION_ROSTER.femaleCustomer.rotationY}
        pose={activeActor === "femaleCustomer" ? "talk" : "idle"}
        isSpeaking={activeActor === "femaleCustomer"}
      />

      <OrbitControls
        ref={controlsRef}
        enablePan={false}
        minDistance={2.4}
        maxDistance={8.5}
        minPolarAngle={0.45}
        maxPolarAngle={Math.PI / 2 - 0.08}
        minAzimuthAngle={-Math.PI / 3}
        maxAzimuthAngle={Math.PI / 3}
        enableDamping
        dampingFactor={0.07}
      />
    </group>
  );
}
