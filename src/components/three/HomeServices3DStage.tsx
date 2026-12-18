"use client";

import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { Environment, Lightformer, OrbitControls } from "@react-three/drei";
import { EffectComposer, Bloom, ToneMapping } from "@react-three/postprocessing";
import { ToneMappingMode } from "postprocessing";
import { SERVICES, ServiceItem } from "@/data/services";
import { ThreeDScene } from "./SceneLoader";
import { SkyAtmosphere } from "./SkyAtmosphere";
import { getProceduralMaterialMaps, LightingPresetId } from "./proceduralTextures";

interface StagePose {
  lighting: LightingPresetId;
  slabGap: number;
  roofLift: number;
  wireOpacity: number;
  ringScale: number;
  interiorGlow: number;
  plumbOpacity: number;
  camPos: [number, number, number];
}

const STAGE_POSES: StagePose[] = [
  // 01: Initial Architectural Consultation — site datum & massing balance
  {
    lighting: "golden",
    slabGap: 0.0,
    roofLift: 0.0,
    wireOpacity: 0.35,
    ringScale: 0.92,
    interiorGlow: 0.7,
    plumbOpacity: 0.25,
    camPos: [8.5, 4.4, 9.2],
  },
  // 02: Architecture Design & Drawings — 2D CAD grid + crisp structural framing
  {
    lighting: "morning",
    slabGap: 0.28,
    roofLift: 0.35,
    wireOpacity: 0.85,
    ringScale: 0.75,
    interiorGlow: 0.35,
    plumbOpacity: 0.65,
    camPos: [9.2, 5.8, 7.6],
  },
  // 03: Interior Design Services — close luminous lounge & warm alabaster core
  {
    lighting: "golden",
    slabGap: 0.05,
    roofLift: 0.55,
    wireOpacity: 0.12,
    ringScale: 0.65,
    interiorGlow: 2.2,
    plumbOpacity: 0.1,
    camPos: [5.4, 2.5, 6.2],
  },
  // 04: Construction Management & Supervision — exploded slabs + vertical bronze plumb columns
  {
    lighting: "afternoon",
    slabGap: 0.72,
    roofLift: 1.05,
    wireOpacity: 0.45,
    ringScale: 0.8,
    interiorGlow: 0.3,
    plumbOpacity: 0.95,
    camPos: [8.8, 4.8, 8.8],
  },
  // 05: 360 VR Architectural Tours — radiant night skyline + orbital 360° VR rings
  {
    lighting: "night",
    slabGap: 0.12,
    roofLift: 0.25,
    wireOpacity: 0.42,
    ringScale: 1.32,
    interiorGlow: 2.5,
    plumbOpacity: 0.3,
    camPos: [7.6, 3.6, 8.2],
  },
  // 06: Architectural Animations & Films — sweeping golden flythrough arc
  {
    lighting: "golden",
    slabGap: 0.18,
    roofLift: 0.4,
    wireOpacity: 0.28,
    ringScale: 1.45,
    interiorGlow: 1.6,
    plumbOpacity: 0.35,
    camPos: [-8.2, 4.2, 8.6],
  },
];

function MorphingArchitecturalSculpture({ activeIndex }: { activeIndex: number }) {
  const pose = STAGE_POSES[activeIndex] ?? STAGE_POSES[0];
  const stoneMaps = useMemo(() => getProceduralMaterialMaps("stone"), []);
  const timberMaps = useMemo(() => getProceduralMaterialMaps("timber"), []);

  const groupRef = useRef<THREE.Group>(null);
  const midSlabRef = useRef<THREE.Group>(null);
  const roofRef = useRef<THREE.Group>(null);
  const ringsRef = useRef<THREE.Group>(null);
  const wireMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const glowMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const plumbMatsRef = useRef<Array<THREE.MeshStandardMaterial | null>>([]);
  const isGlidingRef = useRef(true);

  const curCam = useMemo(() => new THREE.Vector3(...STAGE_POSES[0].camPos), []);

  useEffect(() => {
    isGlidingRef.current = true;
  }, [activeIndex]);

  useFrame(({ clock, camera, frameloop }, delta) => {
    const t = frameloop === "demand" ? 0 : clock.getElapsedTime();
    const s = frameloop === "demand" ? 1 : Math.min(1, delta * 4.5);

    if (groupRef.current && frameloop !== "demand") {
      groupRef.current.rotation.y += delta * 0.12;
    }

    if (midSlabRef.current) {
      midSlabRef.current.position.y = THREE.MathUtils.lerp(
        midSlabRef.current.position.y,
        1.15 + pose.slabGap,
        s,
      );
    }

    if (roofRef.current) {
      roofRef.current.position.y = THREE.MathUtils.lerp(
        roofRef.current.position.y,
        2.35 + pose.roofLift,
        s,
      );
    }

    if (ringsRef.current) {
      const targetScale = pose.ringScale;
      ringsRef.current.scale.setScalar(
        THREE.MathUtils.lerp(ringsRef.current.scale.x, targetScale, s),
      );
      ringsRef.current.rotation.y = t * 0.24;
      ringsRef.current.rotation.z = Math.sin(t * 0.35) * 0.08;
    }

    if (wireMatRef.current) {
      wireMatRef.current.opacity = THREE.MathUtils.lerp(
        wireMatRef.current.opacity,
        pose.wireOpacity,
        s,
      );
    }

    if (glowMatRef.current) {
      glowMatRef.current.emissiveIntensity = THREE.MathUtils.lerp(
        glowMatRef.current.emissiveIntensity,
        pose.interiorGlow,
        s,
      );
    }

    plumbMatsRef.current.forEach((mat) => {
      if (mat) {
        mat.opacity = THREE.MathUtils.lerp(mat.opacity, pose.plumbOpacity, s);
      }
    });

    if (isGlidingRef.current) {
      curCam.set(...pose.camPos);
      camera.position.lerp(curCam, frameloop === "demand" ? 1 : Math.min(1, delta * 3.2));
      camera.lookAt(0, 0.7, 0);
      if (camera.position.distanceTo(curCam) < 0.08) {
        isGlidingRef.current = false;
      }
    }
  });

  return (
    <>
      <SkyAtmosphere
        lighting={pose.lighting}
        fogNear={45}
        fogFar={160}
        shadowExtent={12}
        shadowFar={80}
        domeRadius={135}
        toneMappingManagedByComposer
      />

      <Environment resolution={64} frames={1}>
        <Lightformer
          form="rect"
          intensity={2.4}
          color="#fff4e0"
          scale={[12, 6, 1]}
          position={[0, 7, 2]}
          rotation={[Math.PI / 2, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={2.6}
          color="#d9e8f7"
          scale={[8, 6, 1]}
          position={[7, 3, 6]}
          rotation={[0, -Math.PI / 4, 0]}
        />
      </Environment>

      <group ref={groupRef} position={[0, -0.8, 0]}>
        {/* Architectural Base Plinth with Recessed Water Rim */}
        <mesh position={[0, 0.12, 0]} receiveShadow castShadow>
          <boxGeometry args={[6.4, 0.24, 5.2]} />
          <meshStandardMaterial map={stoneMaps.map} color="#e2d7c5" roughness={0.68} />
        </mesh>
        <mesh position={[0, 0.25, 0]} receiveShadow>
          <boxGeometry args={[5.9, 0.03, 4.7]} />
          <meshStandardMaterial color="#a8865d" metalness={0.86} roughness={0.28} />
        </mesh>

        {/* CAD Reference Grid at Site Datum */}
        <gridHelper args={[10, 14, "#b8976f", "#3a3c35"]} position={[0, -0.01, 0]} />

        {/* Vertical Bronze Construction Plumb Columns */}
        {[
          [-2.2, 1.5, -1.6],
          [2.2, 1.5, -1.6],
          [-2.2, 1.5, 1.6],
          [2.2, 1.5, 1.6],
        ].map(([x, y, z], idx) => (
          <mesh key={idx} position={[x, y, z]} castShadow>
            <cylinderGeometry args={[0.045, 0.045, 3.0, 10]} />
            <meshStandardMaterial
              ref={(el) => {
                plumbMatsRef.current[idx] = el;
              }}
              color="#b8976f"
              metalness={0.88}
              roughness={0.26}
              transparent
              opacity={0.5}
            />
          </mesh>
        ))}

        {/* Luminous Interior Living Core */}
        <mesh position={[-0.2, 0.88, -0.2]} castShadow>
          <boxGeometry args={[3.4, 1.15, 2.4]} />
          <meshStandardMaterial
            ref={glowMatRef}
            color="#4a3f34"
            emissive="#ffbd7a"
            emissiveIntensity={1.2}
            roughness={0.55}
          />
        </mesh>

        {/* Glass Curtain Enclosure */}
        <mesh position={[0.2, 0.92, 0.1]}>
          <boxGeometry args={[4.4, 1.25, 3.3]} />
          <meshPhysicalMaterial
            color="#d4e4e7"
            roughness={0.07}
            metalness={0.12}
            clearcoat={0.8}
            transparent
            opacity={0.34}
          />
        </mesh>

        {/* Mid Cantilevered Floor Plate */}
        <group ref={midSlabRef} position={[0, 1.15, 0]}>
          <mesh position={[0.25, 0.45, 0]} castShadow receiveShadow>
            <boxGeometry args={[5.4, 0.16, 4.1]} />
            <meshStandardMaterial color="#d4cec3" roughness={0.78} />
          </mesh>
          <mesh position={[-0.4, 1.05, -0.3]} castShadow receiveShadow>
            <boxGeometry args={[3.1, 1.05, 2.6]} />
            <meshStandardMaterial map={stoneMaps.map} color="#e6dccb" roughness={0.72} />
          </mesh>
        </group>

        {/* Sculpted Timber Soffit & Overhang Roof */}
        <group ref={roofRef} position={[0, 2.35, 0]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[5.8, 0.18, 4.2]} />
            <meshStandardMaterial map={timberMaps.map} color="#7a5b3e" roughness={0.62} />
          </mesh>
          <mesh position={[0, 0.11, 0]}>
            <boxGeometry args={[5.86, 0.05, 4.26]} />
            <meshStandardMaterial color="#a8875f" metalness={0.86} roughness={0.28} />
          </mesh>
        </group>

        {/* Vertical Timber Architectural Louvers */}
        {[-1.5, -1.1, -0.7, -0.3, 0.1].map((x) => (
          <mesh key={x} position={[x, 0.96, 1.72]} castShadow>
            <boxGeometry args={[0.06, 1.28, 0.12]} />
            <meshStandardMaterial map={timberMaps.map} color="#76563a" roughness={0.58} />
          </mesh>
        ))}

        {/* Sculptural Hairline Datum Axis (replaces debug wireframe cube) */}
        <mesh position={[0, 0.28, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[3.15, 3.19, 64]} />
          <meshBasicMaterial
            ref={wireMatRef}
            color="#c7a477"
            transparent
            opacity={0.35}
            side={THREE.DoubleSide}
          />
        </mesh>

        {/* 360° VR & Film Camera Orbital Rings */}
        <group ref={ringsRef} position={[0, 1.35, 0]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[3.4, 0.02, 12, 64]} />
            <meshStandardMaterial
              color="#d4af7a"
              emissive="#ffb870"
              emissiveIntensity={1.15}
              metalness={0.85}
              roughness={0.22}
            />
          </mesh>
          <mesh rotation={[Math.PI / 2.6, 0.4, 0]}>
            <torusGeometry args={[2.85, 0.015, 12, 56]} />
            <meshStandardMaterial color="#b8976f" metalness={0.85} roughness={0.28} />
          </mesh>
        </group>
      </group>

      <OrbitControls
        target={[0, 0.7, 0]}
        enablePan={false}
        enableZoom={false}
        minPolarAngle={Math.PI / 4}
        maxPolarAngle={Math.PI / 2.05}
        onStart={() => {
          isGlidingRef.current = false;
        }}
      />

      <EffectComposer multisampling={0}>
        <Bloom intensity={0.35} luminanceThreshold={0.95} luminanceSmoothing={0.22} mipmapBlur />
        <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
      </EffectComposer>
    </>
  );
}

export function HomeServices3DStage({ activeService }: { activeService: ServiceItem }) {
  const activeIndex = Math.max(
    0,
    SERVICES.findIndex((s) => s.slug === activeService.slug),
  );

  return (
    <div className="relative flex flex-col border border-stone-50/15 bg-charcoal-800">
      <ThreeDScene
        camera={{ position: STAGE_POSES[0].camPos, fov: 38 }}
        className="h-[360px] w-full md:h-[440px]"
        badgeText={`Discipline ${activeService.index} · Live 3D Morph`}
        ariaLabel={`Interactive 3D visualization for ${activeService.title}`}
      >
        <MorphingArchitecturalSculpture activeIndex={activeIndex} />
      </ThreeDScene>

      <div className="flex flex-col justify-between gap-2 border-t border-stone-50/12 bg-charcoal-900/90 px-6 py-5">
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-bronze-400">
            Active Stage · {activeService.index} / 06
          </span>
          <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-stone-400">
            Hover or Select Any Service
          </span>
        </div>
        <h3 className="font-display text-2xl font-light text-stone-50">{activeService.title}</h3>
        <p className="text-xs leading-relaxed text-stone-300">{activeService.tagline}</p>
      </div>
    </div>
  );
}
