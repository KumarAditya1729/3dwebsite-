"use client";

import { useMemo } from "react";
import * as THREE from "three";
import {
  ArchitecturalMaterialId,
  getProceduralMaterialMaps,
  LIGHTING_PRESETS,
  LightingPresetId,
  MATERIAL_SPECS,
} from "./proceduralTextures";

function createBeveledRoundedRectGeometry(
  width: number,
  depth: number,
  radius: number,
  height: number,
  bevelSize = 0.04,
) {
  const shape = new THREE.Shape();
  const hw = width / 2 - radius;
  const hd = depth / 2 - radius;
  shape.moveTo(-hw, -depth / 2);
  shape.lineTo(hw, -depth / 2);
  shape.quadraticCurveTo(width / 2, -depth / 2, width / 2, -hd);
  shape.lineTo(width / 2, hd);
  shape.quadraticCurveTo(width / 2, depth / 2, hw, depth / 2);
  shape.lineTo(-hw, depth / 2);
  shape.quadraticCurveTo(-width / 2, depth / 2, -width / 2, hd);
  shape.lineTo(-width / 2, -hd);
  shape.quadraticCurveTo(-width / 2, -depth / 2, -hw, -depth / 2);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: height,
    bevelEnabled: true,
    bevelSegments: 4,
    steps: 1,
    bevelSize,
    bevelThickness: bevelSize,
  });
  geo.rotateX(-Math.PI / 2);
  return geo;
}

function createVaseGeometry() {
  const pts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.11, 0.0),
    new THREE.Vector2(0.16, 0.12),
    new THREE.Vector2(0.15, 0.25),
    new THREE.Vector2(0.07, 0.37),
    new THREE.Vector2(0.09, 0.44),
    new THREE.Vector2(0.06, 0.44),
  ];
  return new THREE.LatheGeometry(pts, 28);
}

function createLampShadeGeometry() {
  const pts = [
    new THREE.Vector2(0.06, 0.24),
    new THREE.Vector2(0.18, 0.18),
    new THREE.Vector2(0.28, 0.0),
    new THREE.Vector2(0.26, 0.0),
    new THREE.Vector2(0.16, 0.16),
    new THREE.Vector2(0.05, 0.22),
  ];
  return new THREE.LatheGeometry(pts, 24);
}

export interface LuxuryInteriorProps {
  materialId?: ArchitecturalMaterialId;
  lighting?: LightingPresetId;
  position?: [number, number, number];
  scale?: number;
  showEnclosure?: boolean;
  showGlassCurtainWall?: boolean;
  curtainWallOpacity?: number;
}

export function LuxuryInteriorModel({
  materialId = "stone",
  lighting = "golden",
  position = [0, 0, 0],
  scale = 1,
  showEnclosure = true,
  showGlassCurtainWall = true,
  curtainWallOpacity = 0.22,
}: LuxuryInteriorProps) {
  const activeSpec = MATERIAL_SPECS[materialId];
  const preset = LIGHTING_PRESETS[lighting];

  const activeMaps = useMemo(() => getProceduralMaterialMaps(materialId), [materialId]);
  const timberMaps = useMemo(() => getProceduralMaterialMaps("timber"), []);
  const stoneMaps = useMemo(() => getProceduralMaterialMaps("stone"), []);
  const marbleMaps = useMemo(() => getProceduralMaterialMaps("marble"), []);

  const geometries = useMemo(() => {
    const sofaMainBase = createBeveledRoundedRectGeometry(3.3, 1.05, 0.14, 0.16, 0.03);
    const sofaChaiseBase = createBeveledRoundedRectGeometry(1.1, 2.05, 0.14, 0.16, 0.03);
    const seatCushion = createBeveledRoundedRectGeometry(0.96, 0.88, 0.1, 0.14, 0.045);
    const chaiseCushion = createBeveledRoundedRectGeometry(0.96, 1.85, 0.1, 0.14, 0.045);
    const backCushion = createBeveledRoundedRectGeometry(0.95, 0.26, 0.08, 0.44, 0.04);
    const armRest = createBeveledRoundedRectGeometry(0.24, 1.02, 0.08, 0.42, 0.035);
    const tableTop = createBeveledRoundedRectGeometry(1.72, 0.96, 0.28, 0.09, 0.025);
    const tablePlinth = createBeveledRoundedRectGeometry(0.54, 0.44, 0.14, 0.26, 0.02);
    const accentChairSeat = createBeveledRoundedRectGeometry(0.76, 0.72, 0.22, 0.14, 0.04);
    const vaseGeo = createVaseGeometry();
    const shadeGeo = createLampShadeGeometry();

    const arcCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.04, 0),
      new THREE.Vector3(-0.04, 1.3, 0.05),
      new THREE.Vector3(-0.35, 2.05, 0.25),
      new THREE.Vector3(-0.82, 2.15, 0.42),
      new THREE.Vector3(-1.05, 1.85, 0.48),
    ]);
    const arcTubeGeo = new THREE.TubeGeometry(arcCurve, 32, 0.018, 12, false);

    return {
      sofaMainBase,
      sofaChaiseBase,
      seatCushion,
      chaiseCushion,
      backCushion,
      armRest,
      tableTop,
      tablePlinth,
      accentChairSeat,
      vaseGeo,
      shadeGeo,
      arcTubeGeo,
    };
  }, []);

  const coveGlow = Math.max(0.5, preset.coveIntensity * 0.9);

  return (
    <group position={position} scale={scale}>
      {/* Warm Interior Point Lights */}
      <pointLight
        position={[0.2, 2.95, 0.1]}
        color="#ffdcb0"
        intensity={coveGlow * 2.2}
        distance={11}
      />
      <pointLight
        position={[-1.8, 1.4, -2.5]}
        color="#ffbe7d"
        intensity={coveGlow * 1.4}
        distance={6}
      />

      {/* Floor Slab (responds to Marble/Stone/Timber palette) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[10.8, 8.2]} />
        <meshStandardMaterial
          map={
            materialId === "marble"
              ? marbleMaps.map
              : materialId === "timber"
                ? timberMaps.map
                : stoneMaps.map
          }
          bumpMap={activeMaps.bumpMap}
          bumpScale={0.014}
          color={
            materialId === "marble"
              ? "#efe9df"
              : materialId === "timber"
                ? "#7c5b3d"
                : "#dcd1bf"
          }
          roughness={materialId === "marble" ? 0.24 : 0.56}
        />
      </mesh>

      {/* Tactile Woven Area Rug with Border */}
      <mesh position={[0.25, 0.015, 0.15]} receiveShadow>
        <boxGeometry args={[5.1, 0.025, 3.6]} />
        <meshStandardMaterial color="#d9d0c1" roughness={0.96} />
      </mesh>
      <mesh position={[0.25, 0.018, 0.15]} receiveShadow>
        <boxGeometry args={[4.6, 0.026, 3.1]} />
        <meshStandardMaterial color="#e6dfd2" roughness={0.98} />
      </mesh>

      {showEnclosure && (
        <>
          {/* Rear Feature Wall (responds to MaterialExplorer) */}
          <mesh position={[0, 1.85, -3.55]} castShadow receiveShadow>
            <boxGeometry args={[10.8, 3.7, 0.3]} />
            {materialId === "glass" ? (
              <meshPhysicalMaterial
                color={activeSpec.color}
                roughness={0.08}
                transparent
                opacity={0.45}
              />
            ) : (
              <meshStandardMaterial
                map={activeMaps.map}
                bumpMap={activeMaps.bumpMap}
                bumpScale={activeSpec.bumpScale}
                color={activeSpec.color}
                roughness={activeSpec.roughness}
                metalness={activeSpec.metalness}
              />
            )}
          </mesh>

          {/* Fluted Smoked-Oak Acoustic Slat Wall (Left-Rear Backdrop) */}
          <group position={[-3.3, 1.85, -3.34]}>
            {Array.from({ length: 18 }).map((_, idx) => (
              <mesh key={idx} position={[(idx - 8.5) * 0.16, 0, 0]} castShadow receiveShadow>
                <boxGeometry args={[0.065, 3.55, 0.08]} />
                <meshStandardMaterial
                  map={timberMaps.map}
                  color="#6b4d33"
                  roughness={0.58}
                />
              </mesh>
            ))}
          </group>

          {/* Backlit Veined Calacatta Fireplace Hearth & Console */}
          <group position={[-0.2, 0, -3.15]}>
            {/* Lower floating travertine hearth bench */}
            <mesh position={[0, 0.22, 0.18]} castShadow receiveShadow>
              <boxGeometry args={[4.4, 0.24, 0.68]} />
              <meshStandardMaterial
                map={stoneMaps.map}
                color="#dfd4c1"
                roughness={0.7}
              />
            </mesh>
            {/* Fireplace monolithic chimney breast */}
            <mesh position={[0, 1.9, -0.05]} castShadow receiveShadow>
              <boxGeometry args={[2.3, 3.3, 0.42]} />
              <meshStandardMaterial
                map={marbleMaps.map}
                bumpMap={marbleMaps.bumpMap}
                bumpScale={0.012}
                color="#f1ece3"
                roughness={0.28}
              />
            </mesh>
            {/* Recessed dark firebox */}
            <mesh position={[0, 0.68, 0.14]}>
              <boxGeometry args={[1.45, 0.34, 0.16]} />
              <meshStandardMaterial color="#191816" roughness={0.9} />
            </mesh>
            {/* Warm glowing ember line (triggers subtle bloom) */}
            <mesh position={[0, 0.56, 0.18]}>
              <boxGeometry args={[1.22, 0.035, 0.06]} />
              <meshStandardMaterial
                color="#ffaa55"
                emissive="#ff8c3a"
                emissiveIntensity={2.6}
              />
            </mesh>
            {/* Backlit vertical architectural LED halo behind marble monolith */}
            <mesh position={[-1.17, 1.9, -0.22]}>
              <boxGeometry args={[0.04, 3.1, 0.04]} />
              <meshStandardMaterial
                color="#ffe1b0"
                emissive="#ffbe73"
                emissiveIntensity={coveGlow * 1.9}
              />
            </mesh>
            <mesh position={[1.17, 1.9, -0.22]}>
              <boxGeometry args={[0.04, 3.1, 0.04]} />
              <meshStandardMaterial
                color="#ffe1b0"
                emissive="#ffbe73"
                emissiveIntensity={coveGlow * 1.9}
              />
            </mesh>
          </group>

          {/* Framed Architectural Artwork on Right Feature Wall */}
          <group position={[2.85, 2.0, -3.36]}>
            <mesh castShadow>
              <boxGeometry args={[1.55, 1.95, 0.06]} />
              <meshStandardMaterial color="#3b2f24" roughness={0.5} />
            </mesh>
            <mesh position={[0, 0, 0.032]}>
              <planeGeometry args={[1.42, 1.82]} />
              <meshStandardMaterial color="#efe9de" roughness={0.92} />
            </mesh>
            {/* Minimalist architectural relief sculpture inside frame */}
            <mesh position={[-0.18, 0.14, 0.042]}>
              <circleGeometry args={[0.38, 32]} />
              <meshStandardMaterial color="#c8b59b" roughness={0.85} />
            </mesh>
            <mesh position={[0.24, -0.26, 0.046]}>
              <boxGeometry args={[0.42, 0.62, 0.02]} />
              <meshStandardMaterial color="#9a7b56" roughness={0.75} />
            </mesh>
          </group>

          {/* Left Structural Side Wall with Shelving Niche */}
          <mesh position={[-5.25, 1.85, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.3, 3.7, 8.2]} />
            <meshStandardMaterial
              map={stoneMaps.map}
              color="#e3d8c6"
              roughness={0.75}
            />
          </mesh>

          {/* Smoked-Oak & Plaster Ceiling with Recessed Perimeter Cove */}
          <mesh position={[0, 3.62, 0]} receiveShadow>
            <boxGeometry args={[10.8, 0.18, 8.2]} />
            <meshStandardMaterial color="#f2ede4" roughness={0.85} />
          </mesh>
          <mesh position={[0, 3.51, -0.3]} receiveShadow>
            <boxGeometry args={[8.6, 0.06, 6.2]} />
            <meshStandardMaterial
              map={stoneMaps.map}
              color="#dfd3c1"
              emissive="#5e4730"
              emissiveIntensity={0.28}
              roughness={0.72}
            />
          </mesh>
          {/* Warm perimeter cove glow strip */}
          <mesh position={[0, 3.49, -3.32]}>
            <boxGeometry args={[8.6, 0.03, 0.04]} />
            <meshStandardMaterial
              color="#ffe4bd"
              emissive="#ffca85"
              emissiveIntensity={coveGlow * 1.8}
            />
          </mesh>
        </>
      )}

      {/* === SCULPTED L-SHAPED BOUCLÉ / LINEN SOFA === */}
      <group position={[-0.35, 0.03, 0.85]}>
        {/* Dark walnut timber base plinth & recessed shadow legs */}
        <mesh geometry={geometries.sofaMainBase} position={[0, 0.08, 0]} castShadow receiveShadow>
          <meshStandardMaterial color="#4e3824" roughness={0.58} />
        </mesh>
        <mesh
          geometry={geometries.sofaChaiseBase}
          position={[1.1, 0.08, -0.52]}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial color="#4e3824" roughness={0.58} />
        </mesh>

        {/* Plump Beveled Seat Cushions (3 main + 1 chaise) */}
        <mesh
          geometry={geometries.seatCushion}
          position={[-0.98, 0.25, -0.02]}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial color="#ece5d9" roughness={0.94} />
        </mesh>
        <mesh
          geometry={geometries.seatCushion}
          position={[0.04, 0.25, -0.02]}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial color="#ede6da" roughness={0.94} />
        </mesh>
        <mesh
          geometry={geometries.chaiseCushion}
          position={[1.08, 0.25, -0.52]}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial color="#eae2d5" roughness={0.94} />
        </mesh>

        {/* Backrest Frame & Cushions */}
        <mesh
          geometry={geometries.backCushion}
          position={[-0.98, 0.46, 0.37]}
          rotation={[-0.14, 0, 0]}
          castShadow
        >
          <meshStandardMaterial color="#e5ddd0" roughness={0.94} />
        </mesh>
        <mesh
          geometry={geometries.backCushion}
          position={[0.04, 0.46, 0.37]}
          rotation={[-0.14, 0, 0]}
          castShadow
        >
          <meshStandardMaterial color="#e5ddd0" roughness={0.94} />
        </mesh>
        <mesh
          geometry={geometries.backCushion}
          position={[1.08, 0.46, 0.37]}
          rotation={[-0.14, 0, 0]}
          castShadow
        >
          <meshStandardMaterial color="#e5ddd0" roughness={0.94} />
        </mesh>

        {/* Beveled Armrests */}
        <mesh geometry={geometries.armRest} position={[-1.56, 0.24, 0]} castShadow>
          <meshStandardMaterial color="#e1d8c9" roughness={0.93} />
        </mesh>
        <mesh geometry={geometries.armRest} position={[1.6, 0.24, 0]} castShadow>
          <meshStandardMaterial color="#e1d8c9" roughness={0.93} />
        </mesh>

        {/* Accent Throw Pillows (Warm Terracotta & Sage) */}
        <mesh position={[-1.24, 0.54, 0.18]} rotation={[0.25, 0.35, -0.18]} castShadow>
          <boxGeometry args={[0.36, 0.34, 0.12]} />
          <meshStandardMaterial color="#9a6b4c" roughness={0.9} />
        </mesh>
        <mesh position={[1.26, 0.54, 0.16]} rotation={[0.22, -0.4, 0.15]} castShadow>
          <boxGeometry args={[0.36, 0.34, 0.12]} />
          <meshStandardMaterial color="#586657" roughness={0.9} />
        </mesh>
      </group>

      {/* === SCULPTURAL TRAVERTINE COFFEE TABLE + DECOR === */}
      <group position={[0.1, 0.03, -0.88]}>
        <mesh geometry={geometries.tablePlinth} position={[-0.45, 0.0, 0]} castShadow receiveShadow>
          <meshStandardMaterial
            map={activeMaps.map}
            color={materialId === "glass" ? "#cfc8bc" : activeSpec.color}
            roughness={activeSpec.roughness}
            metalness={activeSpec.metalness}
          />
        </mesh>
        <mesh geometry={geometries.tablePlinth} position={[0.45, 0.0, 0]} castShadow receiveShadow>
          <meshStandardMaterial
            map={activeMaps.map}
            color={materialId === "glass" ? "#cfc8bc" : activeSpec.color}
            roughness={activeSpec.roughness}
            metalness={activeSpec.metalness}
          />
        </mesh>
        <mesh geometry={geometries.tableTop} position={[0, 0.28, 0]} castShadow receiveShadow>
          <meshStandardMaterial
            map={activeMaps.map}
            bumpMap={activeMaps.bumpMap}
            bumpScale={activeSpec.bumpScale}
            color={materialId === "glass" ? "#dde5e3" : activeSpec.color}
            roughness={activeSpec.roughness}
            metalness={activeSpec.metalness}
            transparent={materialId === "glass"}
            opacity={materialId === "glass" ? 0.58 : 1}
          />
        </mesh>

        {/* Turned Ceramic Vase (LatheGeometry) */}
        <mesh geometry={geometries.vaseGeo} position={[-0.36, 0.39, -0.05]} castShadow>
          <meshStandardMaterial color="#c4b59f" roughness={0.48} />
        </mesh>
        {/* Stacked Architectural Monographs */}
        <mesh position={[0.34, 0.415, 0.06]} rotation={[0, 0.18, 0]} castShadow>
          <boxGeometry args={[0.34, 0.04, 0.25]} />
          <meshStandardMaterial color="#272824" roughness={0.7} />
        </mesh>
        <mesh position={[0.32, 0.452, 0.05]} rotation={[0, -0.08, 0]} castShadow>
          <boxGeometry args={[0.3, 0.034, 0.22]} />
          <meshStandardMaterial color="#eae2d4" roughness={0.75} />
        </mesh>
        {/* Brushed Brass Tray */}
        <mesh position={[0.04, 0.4, 0.22]} castShadow>
          <cylinderGeometry args={[0.16, 0.15, 0.025, 24]} />
          <meshStandardMaterial color="#b49269" metalness={0.85} roughness={0.28} />
        </mesh>
      </group>

      {/* === SCULPTURAL ACCENT ARMCHAIR === */}
      <group position={[2.45, 0.03, -0.4]} rotation={[0, -0.75, 0]}>
        <mesh geometry={geometries.accentChairSeat} position={[0, 0.24, 0]} castShadow receiveShadow>
          <meshStandardMaterial color="#cbb99f" roughness={0.88} />
        </mesh>
        <mesh position={[0, 0.54, 0.28]} rotation={[-0.18, 0, 0]} castShadow>
          <boxGeometry args={[0.72, 0.44, 0.14]} />
          <meshStandardMaterial color="#c3af94" roughness={0.88} />
        </mesh>
        {[
          [-0.28, 0.13, -0.24],
          [0.28, 0.13, -0.24],
          [-0.28, 0.13, 0.24],
          [0.28, 0.13, 0.24],
        ].map(([lx, ly, lz], i) => (
          <mesh key={i} position={[lx, ly, lz]} castShadow>
            <cylinderGeometry args={[0.018, 0.014, 0.26, 10]} />
            <meshStandardMaterial color="#9e7e57" metalness={0.85} roughness={0.3} />
          </mesh>
        ))}
      </group>

      {/* === BRASS ARC FLOOR LAMP === */}
      <group position={[-2.55, 0.03, 0.95]}>
        <mesh position={[0, 0.03, 0]} castShadow>
          <cylinderGeometry args={[0.24, 0.24, 0.05, 24]} />
          <meshStandardMaterial
            map={marbleMaps.map}
            color="#e7e1d6"
            roughness={0.3}
          />
        </mesh>
        <mesh geometry={geometries.arcTubeGeo} castShadow>
          <meshStandardMaterial color="#b49269" metalness={0.88} roughness={0.26} />
        </mesh>
        <mesh geometry={geometries.shadeGeo} position={[-1.05, 1.66, 0.48]}>
          <meshStandardMaterial color="#b49269" metalness={0.82} roughness={0.3} />
        </mesh>
        <mesh position={[-1.05, 1.72, 0.48]}>
          <sphereGeometry args={[0.065, 16, 16]} />
          <meshStandardMaterial
            color="#fff2d6"
            emissive="#ffd696"
            emissiveIntensity={coveGlow * 2.2}
          />
        </mesh>
      </group>

      {/* === SUSPENDED BRASS HALO & ALABASTER CHANDELIER === */}
      <group position={[0.1, 2.78, -0.6]}>
        <mesh position={[0, 0.38, 0]}>
          <cylinderGeometry args={[0.008, 0.008, 0.72, 8]} />
          <meshStandardMaterial color="#8f724f" metalness={0.85} roughness={0.3} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
          <torusGeometry args={[0.62, 0.018, 14, 48]} />
          <meshStandardMaterial color="#b8976f" metalness={0.88} roughness={0.25} />
        </mesh>
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const ang = (i / 6) * Math.PI * 2;
          return (
            <mesh key={i} position={[Math.cos(ang) * 0.62, -0.04, Math.sin(ang) * 0.62]}>
              <sphereGeometry args={[0.07, 16, 16]} />
              <meshStandardMaterial
                color="#fff6e6"
                emissive="#ffd79e"
                emissiveIntensity={coveGlow * 1.9}
                roughness={0.2}
              />
            </mesh>
          );
        })}
      </group>

      {/* === SCULPTURAL TRAVERTINE VESSEL & ARCHITECTURAL BRANCHES === */}
      <group position={[4.1, 0.03, -2.35]}>
        <mesh geometry={geometries.vaseGeo} scale={[1.85, 1.5, 1.85]} castShadow>
          <meshStandardMaterial map={stoneMaps.map} color="#dbd0bf" roughness={0.62} />
        </mesh>
        {[
          [0, 0, 0.14],
          [-0.08, 0.35, -0.18],
          [0.09, -0.32, 0.12],
          [0.03, 0.18, -0.06],
        ].map(([rx, ry, rz], i) => (
          <group key={i} position={[0, 0.62, 0]} rotation={[rx, ry, rz]}>
            <mesh position={[0, 0.56, 0]} castShadow>
              <cylinderGeometry args={[0.008, 0.014, 1.12, 8]} />
              <meshStandardMaterial color="#6a543f" roughness={0.82} />
            </mesh>
            {[0.65, 0.82, 0.96, 1.08].map((h, j) => (
              <mesh
                key={j}
                position={[j % 2 === 0 ? 0.09 : -0.09, h, j % 2 === 0 ? 0.04 : -0.04]}
                rotation={[0.45, j * 1.1, j % 2 === 0 ? -0.6 : 0.6]}
                scale={[1, 0.38, 0.5]}
                castShadow
              >
                <sphereGeometry args={[0.085, 10, 8]} />
                <meshStandardMaterial color={j % 2 === 0 ? "#66745d" : "#78866f"} roughness={0.76} />
              </mesh>
            ))}
          </group>
        ))}
      </group>

      {/* === PANORAMIC GLAZING & SHEER PLEATED CURTAINS (Right & Front) === */}
      {showGlassCurtainWall && (
        <group position={[5.2, 1.85, 0]}>
          <mesh>
            <boxGeometry args={[0.05, 3.55, 8.0]} />
            <meshPhysicalMaterial
              color="#d5e2e0"
              roughness={0.06}
              metalness={0.08}
              transparent
              opacity={curtainWallOpacity}
            />
          </mesh>
          {[-3.2, -1.0, 1.2, 3.4].map((z, idx) => (
            <mesh key={idx} position={[0, 0, z]} castShadow>
              <boxGeometry args={[0.09, 3.6, 0.06]} />
              <meshStandardMaterial color="#7a6042" metalness={0.85} roughness={0.32} />
            </mesh>
          ))}
          {/* Wave-pleated sheer linen curtains pulled neatly to the edges */}
          {[-3.42, 3.42].map((z, idx) => (
            <mesh key={idx} position={[-0.14, 0, z]} rotation={[0, Math.PI / 2, 0]} castShadow>
              <planeGeometry args={[0.72, 3.48, 16, 2]} />
              <meshPhysicalMaterial
                color="#efeae0"
                roughness={0.92}
                sheen={0.4}
                transparent
                opacity={0.86}
                side={THREE.DoubleSide}
              />
            </mesh>
          ))}
        </group>
      )}
    </group>
  );
}
