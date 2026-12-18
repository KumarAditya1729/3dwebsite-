"use client";

import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { LuxuryInteriorModel } from "./LuxuryInteriorModel";
import { BotanicalSiteTrees } from "@/components/showroom/BotanicalSiteTrees";
import {
  createInteriorParallaxGlassMaterial,
  updateInteriorParallaxMaterial,
} from "@/lib/architecturalWindowShader";
import {
  ArchitecturalMaterialId,
  getProceduralMaterialMaps,
  LIGHTING_PRESETS,
  LightingPresetId,
} from "./proceduralTextures";

const FLOOR_COUNT = 25;
const FLOOR_HEIGHT = 1.25;
const DISTANT_SILHOUETTE_COUNT = 44;

interface TreeSpec {
  pos: [number, number, number];
  scale: number;
  rotY: number;
  shade: string;
}

const GARDEN_TREES: TreeSpec[] = [
  { pos: [-12.5, 0.22, 6.4], scale: 1.05, rotY: 0.4, shade: "#4c5c4b" },
  { pos: [-14.2, 0.22, 1.8], scale: 1.18, rotY: 1.7, shade: "#5a6b58" },
  { pos: [-13.0, 0.22, -4.6], scale: 0.95, rotY: 2.3, shade: "#4b594b" },
  { pos: [12.8, 0.22, 6.0], scale: 1.1, rotY: 0.9, shade: "#556653" },
  { pos: [14.4, 0.22, 0.8], scale: 1.22, rotY: 2.9, shade: "#4c5c4b" },
  { pos: [12.6, 0.22, -5.2], scale: 0.98, rotY: 1.2, shade: "#62735f" },
  { pos: [-9.2, 0.22, -10.8], scale: 1.15, rotY: 0.6, shade: "#556653" },
  { pos: [9.4, 0.22, -11.0], scale: 1.08, rotY: 2.1, shade: "#4b594b" },
  { pos: [-16.5, 0.0, 10.2], scale: 1.3, rotY: 1.4, shade: "#5d6e5a" },
  { pos: [16.8, 0.0, 9.8], scale: 1.25, rotY: 0.3, shade: "#4e5e4d" },
  { pos: [-7.8, 0.48, 7.6], scale: 0.78, rotY: 1.9, shade: "#647660" },
  { pos: [7.8, 0.48, 7.6], scale: 0.8, rotY: 0.8, shade: "#5a6b58" },
];

function SculptedTree({
  position,
  scale,
  rotY,
  shade,
  wireframe,
}: {
  position: [number, number, number];
  scale: number;
  rotY: number;
  shade: string;
  wireframe: boolean;
}) {
  return (
    <group position={position} scale={scale} rotation={[0, rotY, 0]}>
      {/* Slender tapered architectural trunk */}
      <mesh position={[0, 0.9, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.045, 0.095, 1.85, 8]} />
        <meshStandardMaterial color="#5c4938" roughness={0.92} wireframe={wireframe} />
      </mesh>
      <mesh position={[0.16, 1.45, 0.08]} rotation={[0.18, 0, -0.45]} castShadow>
        <cylinderGeometry args={[0.02, 0.04, 0.75, 6]} />
        <meshStandardMaterial color="#5c4938" roughness={0.92} wireframe={wireframe} />
      </mesh>

      {/* Organic multi-crown sculpted foliage (icosahedron clusters) */}
      <mesh position={[0, 2.05, 0]} scale={[1.15, 0.85, 1.1]} castShadow receiveShadow>
        <icosahedronGeometry args={[0.72, 1]} />
        <meshStandardMaterial color={shade} roughness={0.88} wireframe={wireframe} />
      </mesh>
      <mesh position={[0.42, 1.82, 0.2]} scale={[1.05, 0.82, 0.95]} castShadow receiveShadow>
        <icosahedronGeometry args={[0.52, 1]} />
        <meshStandardMaterial color={shade} roughness={0.9} wireframe={wireframe} />
      </mesh>
      <mesh position={[-0.38, 1.88, -0.18]} scale={[1.0, 0.8, 1.05]} castShadow receiveShadow>
        <icosahedronGeometry args={[0.54, 1]} />
        <meshStandardMaterial color={shade} roughness={0.9} wireframe={wireframe} />
      </mesh>
      <mesh position={[0.06, 2.42, -0.12]} scale={[0.95, 0.78, 0.95]} castShadow>
        <icosahedronGeometry args={[0.46, 1]} />
        <meshStandardMaterial color="#677963" roughness={0.86} wireframe={wireframe} />
      </mesh>
    </group>
  );
}

export interface Tower25Props {
  lighting: LightingPresetId;
  materialId?: ArchitecturalMaterialId;
  penthouseOpen?: number; // 0 = closed glass facade, 1 = parted open into penthouse interior
  wireframe?: boolean;
  highlightZone?: "all" | "podium" | "residences" | "sky-club" | "penthouse";
  exploded?: boolean;
}

export function Tower25Model({
  lighting,
  materialId = "stone",
  penthouseOpen = 0,
  wireframe = false,
  highlightZone = "all",
  exploded = false,
}: Tower25Props) {
  const slabsRef = useRef<THREE.InstancedMesh>(null);
  const trimRef = useRef<THREE.InstancedMesh>(null);
  const coresRef = useRef<THREE.InstancedMesh>(null);
  const railsRef = useRef<THREE.InstancedMesh>(null);
  const horizonRingRef = useRef<THREE.InstancedMesh>(null);
  const waterMatRef = useRef<THREE.ShaderMaterial>(null);
  const leftGlassDoorRef = useRef<THREE.Mesh>(null);
  const rightGlassDoorRef = useRef<THREE.Mesh>(null);

  const preset = LIGHTING_PRESETS[lighting];
  const stoneMaps = useMemo(() => getProceduralMaterialMaps("stone"), []);
  const concreteMaps = useMemo(() => getProceduralMaterialMaps("concrete"), []);
  const timberMaps = useMemo(() => getProceduralMaterialMaps("timber"), []);

  const waterUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uBaseColor: { value: new THREE.Color("#1f333a") },
      uHighlight: { value: new THREE.Color(preset.skyHorizon) },
      uSunColor: { value: new THREE.Color(preset.sunColor) },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  // Position all 25 floors + chamfered edge trims efficiently via InstancedMesh
  useEffect(() => {
    const dummy = new THREE.Object3D();
    for (let i = 0; i < FLOOR_COUNT; i++) {
      const explodeOffset = exploded ? i * 0.24 : 0;
      const y = 2.4 + i * FLOOR_HEIGHT + explodeOffset;

      // Taper upper floors gently for highrise architectural elegance
      const taper = i >= 18 ? 0.92 : i >= 12 ? 0.96 : 1.0;
      const altCantilever = i % 2 === 0 ? 0.32 : -0.22;
      const isUpperPenthouseVoid = i >= 23;
      const widthScale = taper * (i === 13 ? 1.08 : 1.0);

      // Crisp architectural floor slab + cantilevered balcony
      if (slabsRef.current) {
        dummy.position.set(altCantilever, y, 0);
        dummy.scale.set(
          isUpperPenthouseVoid ? 0.0001 : widthScale,
          isUpperPenthouseVoid ? 0.0001 : 1,
          isUpperPenthouseVoid ? 0.0001 : taper,
        );
        dummy.updateMatrix();
        slabsRef.current.setMatrixAt(i, dummy.matrix);
      }

      // Thin bronze chamfered edge trim band hugging each slab perimeter
      if (trimRef.current) {
        dummy.position.set(altCantilever, y - 0.05, 0);
        dummy.scale.set(
          isUpperPenthouseVoid ? 0.0001 : widthScale * 1.006,
          isUpperPenthouseVoid ? 0.0001 : 1,
          isUpperPenthouseVoid ? 0.0001 : taper * 1.006,
        );
        dummy.updateMatrix();
        trimRef.current.setMatrixAt(i, dummy.matrix);
      }

      // Warm illuminated interior core per floor (skip floors 22-24 which hold real interior)
      if (coresRef.current) {
        const isPenthouse = i >= 22;
        dummy.position.set(0, y + FLOOR_HEIGHT * 0.45, 0);
        dummy.scale.set(
          isPenthouse ? 0.0001 : taper,
          isPenthouse ? 0.0001 : i === 13 ? 0.35 : 1,
          isPenthouse ? 0.0001 : taper,
        );
        dummy.updateMatrix();
        coresRef.current.setMatrixAt(i, dummy.matrix);
      }

      // Jewel-like exterior glass curtain wall & balcony balustrade ribbon
      if (railsRef.current) {
        dummy.position.set(altCantilever, y + 0.42, 0);
        dummy.scale.set(
          isUpperPenthouseVoid ? 0.0001 : widthScale,
          isUpperPenthouseVoid ? 0.0001 : 1,
          isUpperPenthouseVoid ? 0.0001 : taper,
        );
        dummy.updateMatrix();
        railsRef.current.setMatrixAt(i, dummy.matrix);
      }
    }

    if (slabsRef.current) slabsRef.current.instanceMatrix.needsUpdate = true;
    if (trimRef.current) trimRef.current.instanceMatrix.needsUpdate = true;
    if (coresRef.current) coresRef.current.instanceMatrix.needsUpdate = true;
    if (railsRef.current) railsRef.current.instanceMatrix.needsUpdate = true;
  }, [exploded]);

  // Far-distant low-opacity horizon city silhouette ring at radius 95–120m
  useEffect(() => {
    if (!horizonRingRef.current) return;
    const dummy = new THREE.Object3D();
    for (let i = 0; i < DISTANT_SILHOUETTE_COUNT; i++) {
      const angle = (i / DISTANT_SILHOUETTE_COUNT) * Math.PI * 2;
      const pseudo = Math.abs(Math.sin(i * 12.9898 + 4.1414));
      const pseudo2 = Math.abs(Math.cos(i * 7.233 + 1.91));
      const radius = 96 + pseudo * 22; // 96m–118m far horizon band
      const width = 4.5 + pseudo2 * 6.5;
      const depth = 4.5 + pseudo * 5.5;
      const height = 5.5 + ((i * 17) % 19) * 1.15;

      dummy.position.set(Math.cos(angle) * radius, height / 2 - 0.1, Math.sin(angle) * radius);
      dummy.rotation.set(0, -angle + pseudo * 0.5, 0);
      dummy.scale.set(width, height, depth);
      dummy.updateMatrix();
      horizonRingRef.current.setMatrixAt(i, dummy.matrix);
    }
    horizonRingRef.current.instanceMatrix.needsUpdate = true;
  }, []);

  useFrame(({ clock, frameloop }) => {
    if (waterMatRef.current) {
      waterMatRef.current.uniforms.uTime.value = frameloop === "demand" ? 0 : clock.getElapsedTime();
      const s = frameloop === "demand" ? 1 : 0.08;
      waterMatRef.current.uniforms.uHighlight.value.lerp(new THREE.Color(preset.skyHorizon), s);
      waterMatRef.current.uniforms.uSunColor.value.lerp(new THREE.Color(preset.sunColor), s);
    }

    // Smoothly slide open the 25th-floor penthouse curtain wall glass when entering interior
    const slideOffset = THREE.MathUtils.clamp(penthouseOpen, 0, 1) * 2.85;
    const doorStep = frameloop === "demand" ? 1 : 0.12;
    if (leftGlassDoorRef.current) {
      leftGlassDoorRef.current.position.x = THREE.MathUtils.lerp(
        leftGlassDoorRef.current.position.x,
        -2.3 - slideOffset,
        doorStep,
      );
    }
    if (rightGlassDoorRef.current) {
      rightGlassDoorRef.current.position.x = THREE.MathUtils.lerp(
        rightGlassDoorRef.current.position.x,
        2.3 + slideOffset,
        doorStep,
      );
    }
  });

  // Sit 1cm cleanly above Floor 22 slab top (29.9 + 0.085 = 29.985) so floor & rug never clip
  const penthouseBaseY = 2.4 + 22 * FLOOR_HEIGHT + (exploded ? 22 * 0.24 : 0) + 0.095;
  const glassParallaxMat = useMemo(
    () =>
      createInteriorParallaxGlassMaterial({
        lighting,
        baysX: 4,
        baysY: 1,
        roomDepth: 0.72,
        seedOffset: 11.4,
        glassTint: "#9cc0d6",
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );
  useEffect(() => () => glassParallaxMat.dispose(), [glassParallaxMat]);
  useEffect(() => {
    updateInteriorParallaxMaterial(glassParallaxMat, lighting, 1.05);
  }, [lighting, glassParallaxMat]);

  const glowIntensity =
    lighting === "night" ? 1.85 : lighting === "golden" ? 0.95 : lighting === "morning" ? 0.3 : 0.15;

  const groundColor =
    lighting === "night"
      ? "#1b2029"
      : lighting === "golden"
        ? "#4a4339"
        : lighting === "morning"
          ? "#5e6257"
          : "#666b5e";

  const horizonColor =
    lighting === "night"
      ? "#1a263b"
      : lighting === "golden"
        ? "#7b645c"
        : lighting === "morning"
          ? "#8fa0b3"
          : "#8ea6be";

  return (
    <group>
      {/* Clean Architectural Reflecting Landscape Plinth & Access Boulevard */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.06, 0]} receiveShadow>
        <circleGeometry args={[145, 72]} />
        <meshStandardMaterial color={groundColor} roughness={0.94} wireframe={wireframe} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 13.8]} receiveShadow>
        <planeGeometry args={[52, 5.2]} />
        <meshStandardMaterial color="#1f232a" roughness={0.86} wireframe={wireframe} />
      </mesh>
      <mesh position={[0, 0.08, 10.6]} receiveShadow>
        <boxGeometry args={[36, 0.16, 1.6]} />
        <meshStandardMaterial map={stoneMaps.map} color="#d6cbb8" roughness={0.78} wireframe={wireframe} />
      </mesh>
      {[-9.8, 9.8].map((gx, idx) => (
        <mesh key={`g25-${idx}`} position={[gx, 0.95, 11.2]} castShadow>
          <boxGeometry args={[0.75, 1.7, 0.75]} />
          <meshStandardMaterial map={stoneMaps.map} color="#dfd4c1" roughness={0.72} wireframe={wireframe} />
        </mesh>
      ))}

      {/* Architectural Stone Courtyard Apron */}
      <mesh position={[0, 0.03, 0]} receiveShadow>
        <cylinderGeometry args={[23, 23.6, 0.16, 48]} />
        <meshStandardMaterial
          map={stoneMaps.map}
          color="#bfb5a3"
          roughness={0.82}
          wireframe={wireframe}
        />
      </mesh>

      {/* Stepped Garden Terraces & Turf Courtyards Flanking the Podium */}
      <mesh position={[-13.4, 0.14, 0.8]} receiveShadow castShadow>
        <boxGeometry args={[6.8, 0.24, 17.6]} />
        <meshStandardMaterial color="#4e5d4a" roughness={0.92} wireframe={wireframe} />
      </mesh>
      <mesh position={[13.4, 0.14, 0.8]} receiveShadow castShadow>
        <boxGeometry args={[6.8, 0.24, 17.6]} />
        <meshStandardMaterial color="#4e5d4a" roughness={0.92} wireframe={wireframe} />
      </mesh>
      {/* Travertine Terrace Retaining Edging */}
      <mesh position={[-10.05, 0.16, 0.8]} receiveShadow>
        <boxGeometry args={[0.24, 0.3, 17.8]} />
        <meshStandardMaterial map={stoneMaps.map} color="#dfd4c1" roughness={0.74} wireframe={wireframe} />
      </mesh>
      <mesh position={[10.05, 0.16, 0.8]} receiveShadow>
        <boxGeometry args={[0.24, 0.3, 17.8]} />
        <meshStandardMaterial map={stoneMaps.map} color="#dfd4c1" roughness={0.74} wireframe={wireframe} />
      </mesh>

      {/* Stepped Travertine Arrival Podium */}
      <mesh position={[0, 0.26, 0]} receiveShadow castShadow>
        <boxGeometry args={[20.2, 0.44, 17.2]} />
        <meshStandardMaterial
          map={stoneMaps.map}
          bumpMap={stoneMaps.bumpMap}
          bumpScale={0.025}
          color={highlightZone === "podium" ? "#ebe0cd" : "#ddd2bf"}
          roughness={0.74}
          wireframe={wireframe}
        />
      </mesh>
      <mesh position={[0, 0.54, -0.4]} receiveShadow castShadow>
        <boxGeometry args={[17.6, 0.24, 14.4]} />
        <meshStandardMaterial
          map={stoneMaps.map}
          color="#e5dac7"
          roughness={0.72}
          wireframe={wireframe}
        />
      </mesh>

      {/* Botanical Instanced Trees when shaded, or wireframe proxy in CAD wireframe mode */}
      {wireframe ? (
        GARDEN_TREES.map((tree, idx) => (
          <SculptedTree
            key={idx}
            position={tree.pos}
            scale={tree.scale}
            rotY={tree.rotY}
            shade={tree.shade}
            wireframe={wireframe}
          />
        ))
      ) : (
        <BotanicalSiteTrees
          trees={GARDEN_TREES.map((tree) => ({
            pos: tree.pos,
            height: 3.2 * tree.scale,
            rotY: tree.rotY,
          }))}
        />
      )}

      {/* Podium Double-Height Glazed Lobby & Porte-Cochère Canopy */}
      <mesh position={[0, 1.5, 0]} castShadow receiveShadow>
        <boxGeometry args={[11.6, 1.72, 8.6]} />
        <meshPhysicalMaterial
          color="#cfe2e6"
          roughness={0.07}
          metalness={0.14}
          clearcoat={0.8}
          transparent
          opacity={0.44}
          wireframe={wireframe}
        />
      </mesh>
      <mesh position={[0, 2.4, 1.4]} castShadow receiveShadow>
        <boxGeometry args={[14.2, 0.24, 11.4]} />
        <meshStandardMaterial
          map={concreteMaps.map}
          color="#d2ccc1"
          roughness={0.8}
          wireframe={wireframe}
        />
      </mesh>
      {/* Bronze Canopy Fascia Trim */}
      <mesh position={[0, 2.34, 1.4]}>
        <boxGeometry args={[14.28, 0.08, 11.48]} />
        <meshStandardMaterial
          color="#a8875f"
          metalness={0.88}
          roughness={0.28}
          wireframe={wireframe}
        />
      </mesh>

      {/* Infinity Reflecting Water Plaza & Grounded Basalt Coping Rim */}
      <mesh position={[0, 0.665, 5.05]} receiveShadow>
        <boxGeometry args={[15.6, 0.04, 3.55]} />
        <meshStandardMaterial color="#272926" roughness={0.65} wireframe={wireframe} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.695, 5.05]}>
        <planeGeometry args={[15.2, 3.25, 36, 16]} />
        {wireframe ? (
          <meshBasicMaterial color="#9a7b56" wireframe />
        ) : (
          <shaderMaterial
            ref={waterMatRef}
            uniforms={waterUniforms}
            vertexShader={`
              uniform float uTime;
              varying vec2 vUv;
              varying float vWave;
              void main() {
                vUv = uv;
                vec3 p = position;
                float w = sin(p.x * 1.4 + uTime * 0.9) * 0.012 + cos(p.y * 2.1 + uTime * 0.7) * 0.009;
                p.z += w;
                vWave = w;
                gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
              }
            `}
            fragmentShader={`
              uniform vec3 uBaseColor;
              uniform vec3 uHighlight;
              uniform vec3 uSunColor;
              varying vec2 vUv;
              varying float vWave;
              void main() {
                float fres = smoothstep(0.0, 1.0, vUv.y) * 0.42 + vWave * 14.0;
                float glint = smoothstep(0.014, 0.021, vWave) * 0.35;
                vec3 col = mix(uBaseColor, uHighlight, clamp(fres, 0.12, 0.72));
                col += uSunColor * glint;
                gl_FragColor = vec4(col, 0.94);
              }
            `}
            transparent
          />
        )}
      </mesh>

      {/* Far-Distant Low-Opacity Horizon City Silhouette Ring (radius 96–118m) */}
      <instancedMesh
        ref={horizonRingRef}
        args={[undefined, undefined, DISTANT_SILHOUETTE_COUNT]}
      >
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial
          color={horizonColor}
          roughness={0.95}
          transparent
          opacity={0.28}
          wireframe={wireframe}
        />
      </instancedMesh>

      {/* === 25-STOREY INSTANCED FLOOR PLATES, CHAMFERED BRONZE TRIM & CURTAIN WALL === */}
      <instancedMesh ref={slabsRef} args={[undefined, undefined, FLOOR_COUNT]} castShadow receiveShadow>
        <boxGeometry args={[10.8, 0.17, 8.2]} />
        <meshStandardMaterial
          map={concreteMaps.map}
          color={highlightZone === "residences" ? "#ebe2d3" : "#d9d3c8"}
          roughness={0.76}
          wireframe={wireframe}
        />
      </instancedMesh>

      <instancedMesh ref={trimRef} args={[undefined, undefined, FLOOR_COUNT]}>
        <boxGeometry args={[10.86, 0.055, 8.26]} />
        <meshStandardMaterial
          color="#a3825a"
          metalness={0.86}
          roughness={0.28}
          wireframe={wireframe}
        />
      </instancedMesh>

      <instancedMesh ref={coresRef} args={[undefined, undefined, FLOOR_COUNT]} material={wireframe ? undefined : glassParallaxMat}>
        <boxGeometry args={[9.45, FLOOR_HEIGHT * 0.86, 6.85]} />
        {wireframe && (
          <meshStandardMaterial
            color="#3b342c"
            emissive="#ffbd7a"
            emissiveIntensity={glowIntensity}
            roughness={0.62}
            wireframe
          />
        )}
      </instancedMesh>

      <instancedMesh ref={railsRef} args={[undefined, undefined, FLOOR_COUNT]}>
        <boxGeometry args={[10.68, 0.62, 8.08]} />
        <meshPhysicalMaterial
          color="#d2e4e8"
          roughness={0.07}
          metalness={0.14}
          clearcoat={0.85}
          clearcoatRoughness={0.08}
          transparent
          opacity={0.34}
          wireframe={wireframe}
        />
      </instancedMesh>

      {/* Vertical Brushed-Bronze Architectural Spine Fins + Structural Corner RC Columns + Teak Louvers */}
      {[
        [-5.25, -3.95],
        [5.25, -3.95],
        [-5.25, 3.95],
        [5.25, 3.95],
      ].map(([cx, cz], idx) => (
        <mesh key={`rc25-${idx}`} position={[cx, 18.2, cz]} castShadow receiveShadow>
          <boxGeometry args={[0.44, 31.8, 0.44]} />
          <meshStandardMaterial map={concreteMaps.map} color="#cfc8bc" roughness={0.84} wireframe={wireframe} />
        </mesh>
      ))}
      {[-2.8, 2.8].map((lx, idx) => (
        <mesh key={`louv25-${idx}`} position={[lx, 18.2, 4.18]} castShadow>
          <boxGeometry args={[0.1, 31.6, 0.24]} />
          <meshStandardMaterial map={timberMaps.map} color="#8a623f" roughness={0.56} wireframe={wireframe} />
        </mesh>
      ))}
      {[-4.2, -1.6, 1.6, 4.2].map((x, idx) => (
        <mesh key={idx} position={[x, 18.2, 4.08]} castShadow>
          <boxGeometry args={[0.13, 31.8, 0.34]} />
          <meshStandardMaterial
            color="#a6855c"
            metalness={0.88}
            roughness={0.28}
            wireframe={wireframe}
          />
        </mesh>
      ))}
      {[-4.2, -1.6, 1.6, 4.2].map((x, idx) => (
        <mesh key={`back-${idx}`} position={[x, 18.2, -4.08]} castShadow>
          <boxGeometry args={[0.13, 31.8, 0.34]} />
          <meshStandardMaterial
            color="#a6855c"
            metalness={0.88}
            roughness={0.28}
            wireframe={wireframe}
          />
        </mesh>
      ))}

      {/* === FLOOR 23–25 SKY PENTHOUSE CONTAINING THE FURNISHED LUXURY INTERIOR === */}
      <group position={[0, penthouseBaseY, 0]}>
        <LuxuryInteriorModel
          materialId={materialId}
          lighting={lighting}
          scale={0.86}
          showEnclosure
          showGlassCurtainWall={false}
        />

        {/* Sliding Front Penthouse Glass Curtain Wall (parts open as camera enters!) */}
        <mesh ref={leftGlassDoorRef} position={[-2.3, 1.65, 3.65]}>
          <boxGeometry args={[4.5, 3.2, 0.07]} />
          <meshPhysicalMaterial
            color="#d4e6ea"
            roughness={0.06}
            metalness={0.14}
            clearcoat={0.9}
            transparent
            opacity={0.36}
            wireframe={wireframe}
          />
        </mesh>
        <mesh ref={rightGlassDoorRef} position={[2.3, 1.65, 3.65]}>
          <boxGeometry args={[4.5, 3.2, 0.07]} />
          <meshPhysicalMaterial
            color="#d4e6ea"
            roughness={0.06}
            metalness={0.14}
            clearcoat={0.9}
            transparent
            opacity={0.36}
            wireframe={wireframe}
          />
        </mesh>

        {/* Sculpted Penthouse Crown & Sky-Deck Pergola */}
        <mesh position={[0, 3.4, 0]} castShadow receiveShadow>
          <boxGeometry args={[11.2, 0.32, 8.6]} />
          <meshStandardMaterial
            map={stoneMaps.map}
            color="#e5dac7"
            roughness={0.7}
            wireframe={wireframe}
          />
        </mesh>
        <mesh position={[0, 3.26, 0]}>
          <boxGeometry args={[11.26, 0.06, 8.66]} />
          <meshStandardMaterial
            color="#a6855c"
            metalness={0.88}
            roughness={0.28}
            wireframe={wireframe}
          />
        </mesh>
        <mesh position={[0, 4.15, -0.8]} castShadow>
          <boxGeometry args={[8.4, 1.15, 5.4]} />
          <meshStandardMaterial color="#2a2d2b" roughness={0.72} wireframe={wireframe} />
        </mesh>
      </group>
    </group>
  );
}
