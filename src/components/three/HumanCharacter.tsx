"use client";

import { useEffect, useMemo, useRef, type ReactNode } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import {
  HUMAN_ARCHETYPES,
  type HumanActorSpec,
  type HumanArchetypeId,
  type HumanMaterialTuning,
  type HumanPoseMode,
} from "@/data/humans";
import {
  createHumanCharacter,
  type HumanCharacterInstance,
} from "@/lib/humanCharacterEngine";

export interface HumanCharacterProps {
  id: string;
  archetype: HumanArchetypeId;
  roleLabel?: string;
  pose?: HumanPoseMode;
  position?: [number, number, number];
  rotationY?: number;
  heightM?: number;
  phaseOffset?: number;
  seatedYOffset?: number;
  materialOverride?: HumanMaterialTuning;
  castShadow?: boolean;
  isSpeaking?: boolean;
  reducedMotion?: boolean;
  children?: ReactNode;
}

/**
 * Shared React Three Fiber component for photorealistic rigged humans.
 * Consumes the centralized humanCharacterEngine so every scene shares cached
 * GLB geometries, calibrated PBR skin/fabric materials, and skeletal clips.
 */
export function HumanCharacter({
  id,
  archetype,
  roleLabel = "Character",
  pose = "idle",
  position = [0, 0, 0],
  rotationY = 0,
  heightM,
  phaseOffset,
  seatedYOffset,
  materialOverride,
  castShadow = true,
  isSpeaking = false,
  reducedMotion = false,
  children,
}: HumanCharacterProps) {
  const mountRef = useRef<THREE.Group>(null);
  const instanceRef = useRef<HumanCharacterInstance | null>(null);

  const effectivePose: HumanPoseMode =
    isSpeaking && pose !== "sit" && pose !== "walk" ? "talk" : pose;

  const resolvedHeight = heightM ?? HUMAN_ARCHETYPES[archetype].defaultHeightM;

  const stableSpec: HumanActorSpec = useMemo(
    () => ({
      id,
      archetype,
      roleLabel,
      pose: effectivePose,
      position: [0, 0, 0],
      rotationY: 0,
      heightM: resolvedHeight,
      phaseOffset,
      seatedYOffset,
      materialOverride,
      castShadow,
    }),
    // Recreate underlying character rig only when identity, asset, stature, or static material overrides change
    [id, archetype, roleLabel, resolvedHeight, phaseOffset, seatedYOffset, materialOverride, castShadow] // eslint-disable-line react-hooks/exhaustive-deps
  );

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const instance = createHumanCharacter(stableSpec);
    instanceRef.current = instance;
    container.add(instance.root);

    return () => {
      container.remove(instance.root);
      instance.dispose();
      if (instanceRef.current === instance) {
        instanceRef.current = null;
      }
    };
  }, [stableSpec]);

  useEffect(() => {
    instanceRef.current?.setPose(effectivePose);
  }, [effectivePose]);

  useFrame((state, delta) => {
    instanceRef.current?.update(
      state.clock.elapsedTime,
      delta,
      reducedMotion,
      state.camera.position
    );
  });

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <group ref={mountRef} />
      {children}
    </group>
  );
}
