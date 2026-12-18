"use client";

import { Suspense, useMemo } from "react";
import * as THREE from "three";
import { useGLTF } from "@react-three/drei";

export interface GltfFurnitureProps {
  path: string;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  targetHeight?: number;
  calibrateRole?: "kitchen" | "bedroom" | "living";
  castShadow?: boolean;
  receiveShadow?: boolean;
  onClick?: () => void;
  fallback?: React.ReactNode;
}

function LoadedGltfModel({
  path,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  targetHeight,
  calibrateRole,
  castShadow = true,
  receiveShadow = true,
  onClick,
}: Omit<GltfFurnitureProps, "fallback">) {
  const { scene } = useGLTF(path);

  const { cloned, normalizedScale } = useMemo(() => {
    const copy = scene.clone(true);
    copy.traverse((child) => {
      if (!(child instanceof THREE.Mesh)) return;
      child.castShadow = castShadow;
      child.receiveShadow = receiveShadow;
      if (!calibrateRole || !child.material) return;
      const wasArray = Array.isArray(child.material);
      const mats = wasArray ? child.material : [child.material];
      const nextMats = mats.map((orig: THREE.Material) => {
        if (!(orig instanceof THREE.MeshStandardMaterial)) return orig;
        const m = orig.clone();
        const name = (m.name || "").toLowerCase();
        m.envMapIntensity = 0.9;
        if (calibrateRole === "kitchen") {
          if (name.includes("light") || name.includes("metal")) {
            m.color.set("#bfc5cc");
            m.metalness = 0.82;
            m.roughness = 0.26;
          } else if (name.includes("dark") || name.includes("medium")) {
            m.color.set("#2e333a");
            m.metalness = 0.25;
            m.roughness = 0.42;
          } else if (name.includes("wood")) {
            m.color.set("#6e5038");
            m.roughness = 0.48;
          } else if (name.includes("glass")) {
            m.color.set("#9fb6c4");
            m.roughness = 0.08;
            m.transparent = true;
            m.opacity = 0.45;
          } else {
            m.color.set("#9d9182");
            m.roughness = 0.52;
          }
        } else if (calibrateRole === "bedroom") {
          if (name.includes("carpet") || name.includes("fabric")) {
            m.color.set("#776d63");
            m.roughness = 0.88;
          } else if (name.includes("wood")) {
            m.color.set("#5c402a");
            m.roughness = 0.46;
          } else {
            m.color.set("#e5dfd4");
            m.roughness = 0.78;
          }
        } else {
          m.roughness = Math.max(0.3, Math.min(0.88, m.roughness));
        }
        m.needsUpdate = true;
        return m;
      });
      child.material = wasArray ? nextMats : nextMats[0];
    });

    if (targetHeight && targetHeight > 0) {
      const box = new THREE.Box3().setFromObject(copy);
      const size = new THREE.Vector3();
      const center = new THREE.Vector3();
      box.getSize(size);
      box.getCenter(center);
      const s = targetHeight / Math.max(size.y, 0.001);
      copy.position.set(-center.x, -box.min.y, -center.z);
      return { cloned: copy, normalizedScale: s * scale };
    }
    return { cloned: copy, normalizedScale: scale };
  }, [scene, targetHeight, scale, calibrateRole, castShadow, receiveShadow]);

  return (
    <group
      position={position}
      rotation={rotation}
      scale={normalizedScale}
      onClick={
        onClick
          ? (e: { stopPropagation: () => void }) => {
              e.stopPropagation();
              onClick();
            }
          : undefined
      }
      onPointerOver={
        onClick
          ? (e: { stopPropagation: () => void }) => {
              e.stopPropagation();
              document.body.style.cursor = "pointer";
            }
          : undefined
      }
      onPointerOut={
        onClick
          ? () => {
              document.body.style.cursor = "auto";
            }
          : undefined
      }
    >
      <primitive object={cloned} />
    </group>
  );
}

export function GltfFurniture({
  fallback = null,
  ...props
}: GltfFurnitureProps) {
  return (
    <Suspense fallback={fallback}>
      <LoadedGltfModel {...props} />
    </Suspense>
  );
}

/**
 * Preload apartment furniture on-demand (e.g. when entering an apartment)
 * instead of eagerly downloading all 8 GLTFs at module import time.
 */
export function preloadApartmentFurniture(): void {
  useGLTF.preload("/models/sofa_03/sofa_03_1k.gltf");
  useGLTF.preload("/models/ArmChair_01/ArmChair_01_1k.gltf");
  useGLTF.preload("/models/modern_coffee_table_01/modern_coffee_table_01_1k.gltf");
  useGLTF.preload("/models/dining_table/dining_table_1k.gltf");
  useGLTF.preload("/models/dining_chair_02/dining_chair_02_1k.gltf");
  useGLTF.preload("/models/bar_chair_round_01/bar_chair_round_01_1k.gltf");
  useGLTF.preload("/models/potted_plant_04/potted_plant_04_1k.gltf");
  useGLTF.preload("/models/throw_pillows_01/throw_pillows_01_1k.gltf");
}
