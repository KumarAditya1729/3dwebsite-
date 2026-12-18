"use client";

import {
  HUMAN_ARCHETYPES,
  SHOWROOM_RECEPTION_ROSTER,
  type HumanArchetypeId,
  type HumanPoseMode,
} from "@/data/humans";
import { HumanCharacter } from "@/components/three/HumanCharacter";

export interface AvatarActorProps {
  role: "receptionist" | "maleCustomer" | "femaleCustomer";
  position: [number, number, number];
  rotationY?: number;
  isSpeaking?: boolean;
  pose?: HumanPoseMode;
  heightM?: number;
  archetypeOverride?: HumanArchetypeId;
}

/**
 * Showroom photographic residential actor wrapper backed by MIT-licensed rigged
 * GLTF humans with natural skeletal posture, finger curl, and facial micro-expressions.
 */
export function AvatarActor({
  role,
  position,
  rotationY = 0,
  isSpeaking = false,
  pose,
  heightM,
  archetypeOverride,
}: AvatarActorProps) {
  const preset = SHOWROOM_RECEPTION_ROSTER[role];
  const archetypeId = archetypeOverride ?? preset.archetype;
  const archetype = HUMAN_ARCHETYPES[archetypeId];
  const resolvedPose: HumanPoseMode = pose ?? (isSpeaking ? "talk" : preset.pose);
  const resolvedHeight = heightM ?? preset.heightM ?? archetype.defaultHeightM;

  return (
    <HumanCharacter
      id={`${preset.id}-${role}`}
      archetype={archetypeId}
      pose={resolvedPose}
      position={position}
      rotationY={rotationY}
      heightM={resolvedHeight}
      phaseOffset={preset.phaseOffset}
      materialOverride={preset.materialOverride}
      isSpeaking={isSpeaking}
      castShadow
    />
  );
}
