import * as THREE from "three";
import { GLTFLoader, type GLTF } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { clone as cloneSkinnedScene } from "three/examples/jsm/utils/SkeletonUtils.js";
import {
  HUMAN_ARCHETYPES,
  HUMAN_PERFORMANCE_CONFIG,
  type HumanActorSpec,
  type HumanMaterialTuning,
  type HumanPoseMode,
} from "@/data/humans";
import type {
  ArchitecturalCollisionWorld,
  ArchitecturalNavGrid,
} from "@/lib/architecturalNavigation";
import { downscaleTextureIfLarger } from "@/lib/architecturalMaterials";
import { isMobileDevice } from "@/lib/performanceEngine";

const AXIS_X = new THREE.Vector3(1, 0, 0);
const AXIS_Y = new THREE.Vector3(0, 1, 0);
const AXIS_Z = new THREE.Vector3(0, 0, 1);

const CANONICAL_BONES = [
  "Bip01",
  "Bip01_Pelvis",
  "Bip01_Spine",
  "Bip01_Spine1",
  "Bip01_Spine2",
  "Bip01_Neck",
  "Bip01_Head",
  "Bip01_L_Clavicle",
  "Bip01_L_UpperArm",
  "Bip01_L_Forearm",
  "Bip01_L_Hand",
  "Bip01_L_Finger0",
  "Bip01_L_Finger01",
  "Bip01_L_Finger1",
  "Bip01_L_Finger11",
  "Bip01_L_Finger12",
  "Bip01_L_Finger2",
  "Bip01_L_Finger21",
  "Bip01_L_Finger22",
  "Bip01_L_Finger3",
  "Bip01_L_Finger31",
  "Bip01_L_Finger32",
  "Bip01_L_Finger4",
  "Bip01_L_Finger41",
  "Bip01_L_Finger42",
  "Bip01_R_Clavicle",
  "Bip01_R_UpperArm",
  "Bip01_R_Forearm",
  "Bip01_R_Hand",
  "Bip01_R_Finger0",
  "Bip01_R_Finger01",
  "Bip01_R_Finger1",
  "Bip01_R_Finger11",
  "Bip01_R_Finger12",
  "Bip01_R_Finger2",
  "Bip01_R_Finger21",
  "Bip01_R_Finger22",
  "Bip01_R_Finger3",
  "Bip01_R_Finger31",
  "Bip01_R_Finger32",
  "Bip01_R_Finger4",
  "Bip01_R_Finger41",
  "Bip01_R_Finger42",
  "Bip01_L_Thigh",
  "Bip01_L_Calf",
  "Bip01_L_Foot",
  "Bip01_R_Thigh",
  "Bip01_R_Calf",
  "Bip01_R_Foot",
] as const;

const FINGER_LOCAL_KEYS = new Set<CanonicalBoneKey>([
  "Bip01_L_Finger0",
  "Bip01_L_Finger01",
  "Bip01_L_Finger1",
  "Bip01_L_Finger11",
  "Bip01_L_Finger12",
  "Bip01_L_Finger2",
  "Bip01_L_Finger21",
  "Bip01_L_Finger22",
  "Bip01_L_Finger3",
  "Bip01_L_Finger31",
  "Bip01_L_Finger32",
  "Bip01_L_Finger4",
  "Bip01_L_Finger41",
  "Bip01_L_Finger42",
  "Bip01_R_Finger0",
  "Bip01_R_Finger01",
  "Bip01_R_Finger1",
  "Bip01_R_Finger11",
  "Bip01_R_Finger12",
  "Bip01_R_Finger2",
  "Bip01_R_Finger21",
  "Bip01_R_Finger22",
  "Bip01_R_Finger3",
  "Bip01_R_Finger31",
  "Bip01_R_Finger32",
  "Bip01_R_Finger4",
  "Bip01_R_Finger41",
  "Bip01_R_Finger42",
]);

type CanonicalBoneKey = (typeof CANONICAL_BONES)[number];

interface AxisRotation {
  axis: THREE.Vector3;
  angle: number;
}

type PoseEvaluator = (
  tNorm: number,
  rotations: Partial<Record<CanonicalBoneKey, AxisRotation[]>>
) => number; // returns Bip01 vertical root offset in pre-scaled 2.0m units

interface LoadedHumanPrototype {
  scene: THREE.Group;
  clips: Record<HumanPoseMode, THREE.AnimationClip>;
}

const prototypeCache = new Map<string, Promise<LoadedHumanPrototype>>();
let sharedLoader: GLTFLoader | null = null;
let sharedShadowTexture: THREE.CanvasTexture | null = null;

// Bounded concurrency queue so 10 human GLBs never saturate mobile CPU/network simultaneously
let activeHumanLoads = 0;
const humanLoadQueue: (() => void)[] = [];
function acquireHumanLoadSlot(): Promise<void> {
  const limit = isMobileDevice() ? 2 : 4;
  if (activeHumanLoads < limit) {
    activeHumanLoads++;
    return Promise.resolve();
  }
  return new Promise((resolve) => {
    humanLoadQueue.push(() => {
      activeHumanLoads++;
      resolve();
    });
  });
}
function releaseHumanLoadSlot(): void {
  activeHumanLoads = Math.max(0, activeHumanLoads - 1);
  const next = humanLoadQueue.shift();
  if (next) next();
}

async function getGLTFLoader(): Promise<GLTFLoader> {
  await MeshoptDecoder.ready;
  if (!sharedLoader) {
    sharedLoader = new GLTFLoader();
    sharedLoader.setMeshoptDecoder(MeshoptDecoder);
  }
  return sharedLoader;
}

function getContactShadowTexture(): THREE.CanvasTexture {
  if (sharedShadowTexture) return sharedShadowTexture;
  const size = 128;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const grad = ctx.createRadialGradient(
      size / 2,
      size / 2,
      size * 0.08,
      size / 2,
      size / 2,
      size * 0.48
    );
    grad.addColorStop(0, "rgba(10, 12, 16, 0.44)");
    grad.addColorStop(0.55, "rgba(10, 12, 16, 0.16)");
    grad.addColorStop(1, "rgba(10, 12, 16, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  sharedShadowTexture = new THREE.CanvasTexture(canvas);
  sharedShadowTexture.colorSpace = THREE.SRGBColorSpace;
  return sharedShadowTexture;
}

function normalizeBoneName(name: string): string {
  return name.replace(/\s+/g, "_");
}

function resolveCanonicalBones(root: THREE.Object3D): Map<CanonicalBoneKey, THREE.Object3D> {
  const byNorm = new Map<string, THREE.Object3D>();
  root.traverse((obj) => {
    if (obj.name) {
      byNorm.set(normalizeBoneName(obj.name), obj);
    }
  });
  const result = new Map<CanonicalBoneKey, THREE.Object3D>();
  for (const key of CANONICAL_BONES) {
    const found = byNorm.get(key);
    if (found) result.set(key, found);
  }
  return result;
}

/**
 * Applies natural relaxed A-pose correction shared across standing/talking/walking clips
 * so arms hang naturally at the sides instead of holding the 3D-scan A-pose.
 */
function addNaturalHandCurl(
  rotations: Partial<Record<CanonicalBoneKey, AxisRotation[]>>,
  leftRelax = 1.0,
  rightRelax = 1.0
) {
  const curlSide = (side: "L" | "R", amount: number) => {
    const k = (s: string) => `Bip01_${side}_${s}` as CanonicalBoneKey;
    rotations[k("Finger0")] = [{ axis: AXIS_Z, angle: 0.14 * amount }];
    rotations[k("Finger01")] = [{ axis: AXIS_Z, angle: 0.16 * amount }];

    rotations[k("Finger1")] = [{ axis: AXIS_Z, angle: 0.18 * amount }];
    rotations[k("Finger11")] = [{ axis: AXIS_Z, angle: 0.24 * amount }];
    rotations[k("Finger12")] = [{ axis: AXIS_Z, angle: 0.16 * amount }];

    rotations[k("Finger2")] = [{ axis: AXIS_Z, angle: 0.24 * amount }];
    rotations[k("Finger21")] = [{ axis: AXIS_Z, angle: 0.32 * amount }];
    rotations[k("Finger22")] = [{ axis: AXIS_Z, angle: 0.2 * amount }];

    rotations[k("Finger3")] = [{ axis: AXIS_Z, angle: 0.3 * amount }];
    rotations[k("Finger31")] = [{ axis: AXIS_Z, angle: 0.38 * amount }];
    rotations[k("Finger32")] = [{ axis: AXIS_Z, angle: 0.24 * amount }];

    rotations[k("Finger4")] = [{ axis: AXIS_Z, angle: 0.36 * amount }];
    rotations[k("Finger41")] = [{ axis: AXIS_Z, angle: 0.42 * amount }];
    rotations[k("Finger42")] = [{ axis: AXIS_Z, angle: 0.28 * amount }];
  };

  curlSide("L", leftRelax);
  curlSide("R", rightRelax);
}

/**
 * Applies natural relaxed A-pose correction shared across standing/talking/walking clips
 * so shoulders slope naturally, arms hang close beside the torso, and fingers curl gently.
 */
function addRelaxedArmsBase(
  rotations: Partial<Record<CanonicalBoneKey, AxisRotation[]>>,
  lShoulderLift = 0,
  rShoulderLift = 0,
  lElbowBend = -0.32,
  rElbowBend = -0.34,
  leftFingerCurl = 1.0,
  rightFingerCurl = 1.0
) {
  rotations.Bip01_L_Clavicle = [{ axis: AXIS_Z, angle: -0.09 }];
  rotations.Bip01_R_Clavicle = [{ axis: AXIS_Z, angle: 0.09 }];

  rotations.Bip01_L_UpperArm = [
    { axis: AXIS_Z, angle: -0.78 + lShoulderLift },
    { axis: AXIS_X, angle: -0.06 },
  ];
  rotations.Bip01_R_UpperArm = [
    { axis: AXIS_Z, angle: 0.78 - rShoulderLift },
    { axis: AXIS_X, angle: -0.06 },
  ];

  rotations.Bip01_L_Forearm = [{ axis: AXIS_X, angle: lElbowBend }];
  rotations.Bip01_R_Forearm = [{ axis: AXIS_X, angle: rElbowBend }];
  rotations.Bip01_L_Hand = [{ axis: AXIS_Z, angle: -0.05 }, { axis: AXIS_Y, angle: 0.08 }];
  rotations.Bip01_R_Hand = [{ axis: AXIS_Z, angle: 0.05 }, { axis: AXIS_Y, angle: -0.08 }];
  addNaturalHandCurl(rotations, leftFingerCurl, rightFingerCurl);
}

const POSE_EVALUATORS: Record<HumanPoseMode, { duration: number; samples: number; evaluate: PoseEvaluator }> = {
  idle: {
    duration: 4.8,
    samples: 14,
    evaluate: (u, rot) => {
      const a = u * Math.PI * 2;
      const breath = Math.sin(a);
      const sway = Math.sin(a * 0.5 + 0.4);
      const look = Math.sin(a) * 0.14 + Math.sin(a * 2 + 0.3) * 0.04;

      // Subtle natural contrapposto weight distribution onto right hip
      rot.Bip01_Pelvis = [
        { axis: AXIS_Z, angle: -0.035 + sway * 0.014 },
        { axis: AXIS_Y, angle: -0.03 + Math.sin(a) * 0.025 },
      ];
      rot.Bip01_Spine = [{ axis: AXIS_X, angle: breath * 0.018 }, { axis: AXIS_Z, angle: 0.02 }];
      rot.Bip01_Spine1 = [{ axis: AXIS_X, angle: breath * 0.024 }];
      rot.Bip01_Spine2 = [{ axis: AXIS_X, angle: -breath * 0.014 }];
      rot.Bip01_Neck = [{ axis: AXIS_Y, angle: look * 0.38 }];
      rot.Bip01_Head = [
        { axis: AXIS_Y, angle: look },
        { axis: AXIS_X, angle: Math.sin(a * 2) * 0.035 - 0.02 },
      ];

      addRelaxedArmsBase(
        rot,
        breath * 0.015,
        breath * 0.014,
        -0.24 - breath * 0.025,
        -0.27 - breath * 0.022,
        1.0,
        1.05
      );
      rot.Bip01_L_Clavicle = [{ axis: AXIS_Z, angle: -0.11 }];
      rot.Bip01_R_Clavicle = [{ axis: AXIS_Z, angle: 0.11 }];
      rot.Bip01_L_UpperArm = [
        { axis: AXIS_Z, angle: -0.82 + breath * 0.015 },
        { axis: AXIS_X, angle: 0.02 },
      ];
      rot.Bip01_R_UpperArm = [
        { axis: AXIS_Z, angle: 0.82 - breath * 0.014 },
        { axis: AXIS_X, angle: -0.02 },
      ];
      rot.Bip01_L_Thigh = [{ axis: AXIS_Z, angle: 0.025 }, { axis: AXIS_X, angle: -0.06 }];
      rot.Bip01_L_Calf = [{ axis: AXIS_X, angle: 0.1 }];
      rot.Bip01_R_Thigh = [{ axis: AXIS_Z, angle: -0.015 }, { axis: AXIS_X, angle: 0.02 }];
      return -0.008;
    },
  },

  walk: {
    duration: 1.08,
    samples: 16,
    evaluate: (u, rot) => {
      const phi = u * Math.PI * 2;
      const s = Math.sin(phi);
      const c = Math.cos(phi);

      const lHip = -0.37 * s;
      const rHip = 0.37 * s;
      const lKnee = Math.max(0.05, 0.48 * Math.sin(phi + 1.05) + 0.08);
      const rKnee = Math.max(0.05, 0.48 * Math.sin(phi + Math.PI + 1.05) + 0.08);

      rot.Bip01_Pelvis = [
        { axis: AXIS_Y, angle: c * 0.065 },
        { axis: AXIS_Z, angle: s * 0.025 },
      ];
      rot.Bip01_Spine = [{ axis: AXIS_Y, angle: -c * 0.045 }];
      rot.Bip01_Spine1 = [
        { axis: AXIS_Y, angle: -c * 0.05 },
        { axis: AXIS_X, angle: 0.04 },
      ];
      rot.Bip01_Neck = [{ axis: AXIS_Y, angle: c * 0.03 }];
      rot.Bip01_Head = [{ axis: AXIS_X, angle: -0.02 + Math.abs(s) * 0.02 }];

      addRelaxedArmsBase(rot, 0, 0, -0.34, -0.34, 1.05, 1.05);
      // Natural opposite-arm counter-swing
      rot.Bip01_L_UpperArm = [
        { axis: AXIS_Z, angle: -0.78 },
        { axis: AXIS_X, angle: 0.28 * s - 0.05 },
      ];
      rot.Bip01_R_UpperArm = [
        { axis: AXIS_Z, angle: 0.78 },
        { axis: AXIS_X, angle: -0.28 * s - 0.05 },
      ];
      rot.Bip01_L_Forearm = [{ axis: AXIS_X, angle: -0.38 - Math.max(0, -s) * 0.24 }];
      rot.Bip01_R_Forearm = [{ axis: AXIS_X, angle: -0.38 - Math.max(0, s) * 0.24 }];

      rot.Bip01_L_Thigh = [{ axis: AXIS_X, angle: lHip }];
      rot.Bip01_L_Calf = [{ axis: AXIS_X, angle: lKnee }];
      rot.Bip01_L_Foot = [{ axis: AXIS_X, angle: -lHip * 0.28 - lKnee * 0.35 }];

      rot.Bip01_R_Thigh = [{ axis: AXIS_X, angle: rHip }];
      rot.Bip01_R_Calf = [{ axis: AXIS_X, angle: rKnee }];
      rot.Bip01_R_Foot = [{ axis: AXIS_X, angle: -rHip * 0.28 - rKnee * 0.35 }];

      // Double-frequency stride lift synced cleanly to knee extension
      return 0.022 * (1 - Math.cos(phi * 2)) * 0.5;
    },
  },

  talk: {
    duration: 4.6,
    samples: 16,
    evaluate: (u, rot) => {
      const a = u * Math.PI * 2;
      const g1 = Math.sin(a);
      const g2 = Math.sin(a * 2 + 0.5);
      // Natural conversational beat: hand rises smoothly during ~40% of phrase, then relaxes by waist
      const gest = Math.pow(Math.max(0, Math.sin(a)), 1.5);

      rot.Bip01_Pelvis = [
        { axis: AXIS_Y, angle: g1 * 0.035 },
        { axis: AXIS_Z, angle: -0.04 + g1 * 0.012 },
      ];
      rot.Bip01_Spine = [{ axis: AXIS_X, angle: 0.022 + g1 * 0.014 }];
      rot.Bip01_Spine1 = [
        { axis: AXIS_Y, angle: -0.03 + g1 * 0.05 },
        { axis: AXIS_X, angle: Math.sin(a * 2) * 0.016 },
      ];
      rot.Bip01_Neck = [{ axis: AXIS_Y, angle: g1 * 0.06 }];
      rot.Bip01_Head = [
        { axis: AXIS_Y, angle: g1 * 0.11 },
        { axis: AXIS_X, angle: g2 * 0.045 - 0.01 },
      ];

      addRelaxedArmsBase(rot, 0, 0, -0.24, -0.34, 1.05, 0.85);
      rot.Bip01_L_Clavicle = [{ axis: AXIS_Z, angle: -0.11 }];
      rot.Bip01_R_Clavicle = [{ axis: AXIS_Z, angle: 0.11 }];

      // Left arm hangs naturally relaxed beside the hip — never frozen in mid-air
      rot.Bip01_L_UpperArm = [
        { axis: AXIS_Z, angle: -0.82 },
        { axis: AXIS_X, angle: 0.03 - g1 * 0.02 },
      ];
      rot.Bip01_L_Forearm = [{ axis: AXIS_X, angle: -0.26 - g1 * 0.04 }];
      rot.Bip01_L_Hand = [{ axis: AXIS_Z, angle: -0.04 }, { axis: AXIS_Y, angle: 0.08 }];

      // Right arm delivers relaxed, low waist-level illustrative gestures
      rot.Bip01_R_UpperArm = [
        { axis: AXIS_Z, angle: 0.79 },
        { axis: AXIS_X, angle: -0.04 - gest * 0.12 },
      ];
      rot.Bip01_R_Forearm = [
        { axis: AXIS_X, angle: -0.36 - gest * 0.42 },
        { axis: AXIS_Y, angle: -0.12 * gest },
      ];
      rot.Bip01_R_Hand = [{ axis: AXIS_Y, angle: -0.15 * gest }, { axis: AXIS_Z, angle: 0.04 }];

      rot.Bip01_L_Thigh = [{ axis: AXIS_Z, angle: 0.025 }, { axis: AXIS_X, angle: -0.05 }];
      rot.Bip01_L_Calf = [{ axis: AXIS_X, angle: 0.09 }];
      return -0.006;
    },
  },

  present: {
    duration: 4.8,
    samples: 16,
    evaluate: (u, rot) => {
      const a = u * Math.PI * 2;
      const wave = Math.sin(a);
      const gest = Math.pow(Math.max(0, Math.sin(a + 0.35)), 1.4);

      rot.Bip01_Pelvis = [{ axis: AXIS_Y, angle: wave * 0.035 }, { axis: AXIS_Z, angle: -0.03 }];
      rot.Bip01_Spine1 = [
        { axis: AXIS_Y, angle: -0.04 + wave * 0.055 },
        { axis: AXIS_X, angle: 0.02 },
      ];
      rot.Bip01_Neck = [{ axis: AXIS_Y, angle: wave * 0.075 }];
      rot.Bip01_Head = [
        { axis: AXIS_Y, angle: wave * 0.14 },
        { axis: AXIS_X, angle: Math.sin(a * 2) * 0.038 },
      ];

      addRelaxedArmsBase(rot, 0, 0, -0.24, -0.44, 1.05, 0.72);
      rot.Bip01_L_Clavicle = [{ axis: AXIS_Z, angle: -0.11 }];
      rot.Bip01_R_Clavicle = [{ axis: AXIS_Z, angle: 0.11 }];

      // Left arm poised relaxed beside hip
      rot.Bip01_L_UpperArm = [
        { axis: AXIS_Z, angle: -0.82 },
        { axis: AXIS_X, angle: 0.02 },
      ];
      rot.Bip01_L_Forearm = [{ axis: AXIS_X, angle: -0.24 - wave * 0.03 }];
      rot.Bip01_L_Hand = [{ axis: AXIS_Z, angle: -0.04 }, { axis: AXIS_Y, angle: 0.08 }];

      // Right arm makes an understated open gesture cleanly when speaking
      rot.Bip01_R_UpperArm = [
        { axis: AXIS_Z, angle: 0.78 },
        { axis: AXIS_X, angle: -0.12 - gest * 0.16 },
      ];
      rot.Bip01_R_Forearm = [
        { axis: AXIS_X, angle: -0.44 - gest * 0.36 },
        { axis: AXIS_Y, angle: -0.16 * (0.4 + gest * 0.6) },
      ];
      rot.Bip01_R_Hand = [{ axis: AXIS_Y, angle: -0.18 }];
      rot.Bip01_R_Thigh = [{ axis: AXIS_Z, angle: -0.015 }, { axis: AXIS_X, angle: -0.03 }];
      rot.Bip01_R_Calf = [{ axis: AXIS_X, angle: 0.06 }];
      return -0.005;
    },
  },

  sit: {
    duration: 4.6,
    samples: 12,
    evaluate: (u, rot) => {
      const a = u * Math.PI * 2;
      const breath = Math.sin(a);
      const nod = Math.sin(a * 2) * 0.045;
      const glance = Math.sin(a) * 0.16;

      // Seated thighs horizontal (+Z), calves straight downward to floor
      rot.Bip01_L_Thigh = [
        { axis: AXIS_X, angle: -1.46 },
        { axis: AXIS_Y, angle: 0.05 },
      ];
      rot.Bip01_R_Thigh = [
        { axis: AXIS_X, angle: -1.46 },
        { axis: AXIS_Y, angle: -0.05 },
      ];
      rot.Bip01_L_Calf = [{ axis: AXIS_X, angle: 1.46 }];
      rot.Bip01_R_Calf = [{ axis: AXIS_X, angle: 1.46 }];
      rot.Bip01_L_Foot = [{ axis: AXIS_X, angle: 0.04 }];
      rot.Bip01_R_Foot = [{ axis: AXIS_X, angle: 0.04 }];

      rot.Bip01_Spine = [{ axis: AXIS_X, angle: 0.02 + breath * 0.015 }];
      rot.Bip01_Spine1 = [{ axis: AXIS_X, angle: breath * 0.02 }];
      rot.Bip01_Neck = [{ axis: AXIS_Y, angle: glance * 0.35 }];
      rot.Bip01_Head = [
        { axis: AXIS_Y, angle: glance },
        { axis: AXIS_X, angle: nod - 0.03 },
      ];

      addRelaxedArmsBase(rot, 0, 0, -1.04, -1.06, 0.85, 0.82);
      // Forearms resting politely at desk level with subtle greeting motion
      rot.Bip01_L_UpperArm = [
        { axis: AXIS_Z, angle: -0.76 },
        { axis: AXIS_X, angle: -0.18 },
      ];
      rot.Bip01_L_Forearm = [{ axis: AXIS_X, angle: -1.04 - breath * 0.05 }];
      rot.Bip01_R_UpperArm = [
        { axis: AXIS_Z, angle: 0.75 },
        { axis: AXIS_X, angle: -0.22 - Math.max(0, breath) * 0.08 },
      ];
      rot.Bip01_R_Forearm = [{ axis: AXIS_X, angle: -1.06 - breath * 0.14 }];

      // Lower pelvis to reception chair seat height (~0.47m)
      return -0.39;
    },
  },
};

/**
 * Bakes anatomically consistent Three.js AnimationClips by evaluating world-space
 * character-axis rotations step-by-step from Pelvis -> extremities and recording the
 * exact parent-local quaternions at every sample timestamp.
 */
function buildClipsForPrototype(prototypeScene: THREE.Group): Record<HumanPoseMode, THREE.AnimationClip> {
  prototypeScene.updateMatrixWorld(true);
  const protoBones = resolveCanonicalBones(prototypeScene);

  // Clone lightweight bone transform hierarchy only (no geometry/textures copied)
  const scratchRoot = new THREE.Group();
  const scratchMap = new Map<CanonicalBoneKey, THREE.Object3D>();
  const restLocals = new Map<
    CanonicalBoneKey,
    { pos: THREE.Vector3; quat: THREE.Quaternion; parentWorldQuat: THREE.Quaternion }
  >();

  // Mirror full chain transform from scene root -> each canonical bone
  const clonedBones = cloneSkinnedScene(prototypeScene) as THREE.Group;
  clonedBones.updateMatrixWorld(true);
  const clonedMap = resolveCanonicalBones(clonedBones);

  for (const key of CANONICAL_BONES) {
    const b = clonedMap.get(key);
    const pb = protoBones.get(key);
    if (!b || !pb) continue;
    scratchMap.set(key, b);
    const pwq = new THREE.Quaternion();
    if (b.parent) b.parent.getWorldQuaternion(pwq);
    restLocals.set(key, {
      pos: b.position.clone(),
      quat: b.quaternion.clone(),
      parentWorldQuat: pwq,
    });
  }
  scratchRoot.add(clonedBones);

  const tmpParentWQ = new THREE.Quaternion();
  const tmpBoneWQ = new THREE.Quaternion();
  const tmpDelta = new THREE.Quaternion();
  const tmpStep = new THREE.Quaternion();

  const clips = {} as Record<HumanPoseMode, THREE.AnimationClip>;

  (Object.keys(POSE_EVALUATORS) as HumanPoseMode[]).forEach((mode) => {
    const spec = POSE_EVALUATORS[mode];
    const times: number[] = [];
    const bipPositions: number[] = [];
    const boneQuats = new Map<CanonicalBoneKey, number[]>();

    for (const key of CANONICAL_BONES) {
      if (key !== "Bip01" && scratchMap.has(key)) {
        boneQuats.set(key, []);
      }
    }

    for (let i = 0; i <= spec.samples; i++) {
      const u = i / spec.samples;
      times.push(u * spec.duration);

      // Reset all tracked bones to exact GLTF bind-pose local transforms
      for (const [key, bone] of scratchMap.entries()) {
        const rest = restLocals.get(key);
        if (!rest) continue;
        bone.position.copy(rest.pos);
        bone.quaternion.copy(rest.quat);
      }

      const rotations: Partial<Record<CanonicalBoneKey, AxisRotation[]>> = {};
      const rootYOffset = spec.evaluate(u, rotations);

      const bipBone = scratchMap.get("Bip01");
      if (bipBone) {
        const rest = restLocals.get("Bip01")!;
        bipBone.position.set(rest.pos.x, rest.pos.y + rootYOffset, rest.pos.z);
        bipPositions.push(bipBone.position.x, bipBone.position.y, bipBone.position.z);
      }
      clonedBones.updateMatrixWorld(true);

      // Evaluate parent -> child in CANONICAL_BONES topological order
      for (const key of CANONICAL_BONES) {
        if (key === "Bip01") continue;
        const bone = scratchMap.get(key);
        if (!bone) continue;

        const steps = rotations[key];
        if (steps && steps.length > 0 && bone.parent) {
          if (FINGER_LOCAL_KEYS.has(key)) {
            tmpDelta.identity();
            for (const st of steps) {
              tmpStep.setFromAxisAngle(st.axis, st.angle);
              tmpDelta.multiply(tmpStep);
            }
            bone.quaternion.multiply(tmpDelta);
            bone.updateMatrixWorld(true);
          } else {
            bone.parent.getWorldQuaternion(tmpParentWQ);
            bone.getWorldQuaternion(tmpBoneWQ);
            tmpDelta.identity();
            for (const st of steps) {
              tmpStep.setFromAxisAngle(st.axis, st.angle);
              tmpDelta.premultiply(tmpStep);
            }
            const targetWorld = tmpDelta.multiply(tmpBoneWQ);
            bone.quaternion.copy(tmpParentWQ.invert().multiply(targetWorld));
            bone.updateMatrixWorld(true);
          }
        }

        const arr = boneQuats.get(key);
        if (arr) {
          arr.push(bone.quaternion.x, bone.quaternion.y, bone.quaternion.z, bone.quaternion.w);
        }
      }
    }

    const tracks: THREE.KeyframeTrack[] = [];
    const bipProto = protoBones.get("Bip01");
    if (bipProto && bipPositions.length > 0) {
      tracks.push(new THREE.VectorKeyframeTrack(`${bipProto.name}.position`, times, bipPositions));
    }
    for (const [key, values] of boneQuats.entries()) {
      const protoBone = protoBones.get(key);
      if (protoBone && values.length > 0) {
        tracks.push(new THREE.QuaternionKeyframeTrack(`${protoBone.name}.quaternion`, times, values));
      }
    }
    clips[mode] = new THREE.AnimationClip(mode, spec.duration, tracks);
  });

  return clips;
}

/**
 * Loads and caches a GLB human prototype (plus baked AnimationClips) once per URL.
 */
export function loadHumanPrototype(modelUrl: string): Promise<LoadedHumanPrototype> {
  const existing = prototypeCache.get(modelUrl);
  if (existing) return existing;

  const promise = (async (): Promise<LoadedHumanPrototype> => {
    await acquireHumanLoadSlot();
    try {
      const loader = await getGLTFLoader();
      const gltf: GLTF = await loader.loadAsync(modelUrl);
      gltf.scene.updateMatrixWorld(true);

      const mobile = isMobileDevice();
      const colorCap = mobile ? 512 : 1024;
      const utilCap = mobile ? 256 : 512;

      // Ensure crisp frustum visibility even when skinned vertices deform outside T-pose bbox
      // and cap GLB texture dimensions so 10 human archetypes fit comfortably within mobile VRAM
      gltf.scene.traverse((obj) => {
        if ((obj as THREE.SkinnedMesh).isSkinnedMesh) {
          const sm = obj as THREE.SkinnedMesh;
          sm.frustumCulled = false;
        }
        if ((obj as THREE.Mesh).isMesh) {
          const mesh = obj as THREE.Mesh;
          const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
          for (const m of mats) {
            if (m instanceof THREE.MeshStandardMaterial) {
              if (m.map) {
                downscaleTextureIfLarger(m.map, colorCap);
                m.map.anisotropy = mobile ? 1 : 4;
              }
              if (m.normalMap) {
                downscaleTextureIfLarger(m.normalMap, utilCap);
                m.normalMap.anisotropy = 1;
              }
              if (m.roughnessMap) downscaleTextureIfLarger(m.roughnessMap, utilCap);
              if (m.alphaMap) downscaleTextureIfLarger(m.alphaMap, utilCap);
            }
          }
        }
      });

      // Yield a micro-frame before synchronous clip baking so scroll/input stays responsive
      await new Promise((r) => setTimeout(r, 0));
      const clips = buildClipsForPrototype(gltf.scene);
      return { scene: gltf.scene, clips };
    } finally {
      releaseHumanLoadSlot();
    }
  })();

  prototypeCache.set(modelUrl, promise);
  return promise;
}

/**
 * Preloads a set of archetype GLBs asynchronously without blocking main thread.
 */
export function preloadHumanArchetypes(specs: HumanActorSpec[]) {
  const uniqueUrls = new Set(specs.map((s) => HUMAN_ARCHETYPES[s.archetype].modelUrl));
  for (const url of uniqueUrls) {
    void loadHumanPrototype(url).catch((err) => {
      console.warn("[HumanCharacter] Preload skipped:", url, err);
    });
  }
}

function applyMaterialCalibration(
  root: THREE.Object3D,
  tuning: HumanMaterialTuning,
  castShadow: boolean
): THREE.Material[] {
  const clonedMaterials: THREE.Material[] = [];

  root.traverse((obj) => {
    if ((obj as THREE.Mesh).isMesh) {
      const mesh = obj as THREE.Mesh;
      mesh.castShadow = castShadow;
      mesh.receiveShadow = true;

      const srcMat = mesh.material;
      if (Array.isArray(srcMat)) {
        mesh.material = srcMat.map((m) => calibrateSingleMaterial(m, tuning, clonedMaterials));
      } else if (srcMat) {
        mesh.material = calibrateSingleMaterial(srcMat, tuning, clonedMaterials);
      }
    }
  });

  return clonedMaterials;
}

let cachedSkinMicroNormal: THREE.CanvasTexture | null = null;
let cachedTwillMicroNormal: THREE.CanvasTexture | null = null;

function getSkinPoreDetailNormal(): THREE.CanvasTexture {
  if (cachedSkinMicroNormal) return cachedSkinMicroNormal;
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const img = ctx.createImageData(size, size);
  const h = new Float32Array(size * size);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = y * size + x;
      const gx = Math.sin((x / size) * Math.PI * 36) * Math.cos((y / size) * Math.PI * 36);
      const gy = Math.sin(((x + y) / size) * Math.PI * 22);
      const n = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
      const rand = n - Math.floor(n);
      // Organic pore pits + fine skin micro-creases
      h[idx] = 0.5 + gx * 0.16 + gy * 0.08 + (rand - 0.5) * 0.18;
    }
  }

  for (let y = 0; y < size; y++) {
    const ym = (y - 1 + size) % size;
    const yp = (y + 1) % size;
    for (let x = 0; x < size; x++) {
      const xm = (x - 1 + size) % size;
      const xp = (x + 1) % size;
      const p = (y * size + x) * 4;
      const dx = (h[y * size + xp] - h[y * size + xm]) * 2.2;
      const dy = (h[yp * size + x] - h[ym * size + x]) * 2.2;
      const invLen = 1 / Math.sqrt(dx * dx + dy * dy + 1);
      img.data[p] = Math.round((-dx * invLen * 0.5 + 0.5) * 255);
      img.data[p + 1] = Math.round((-dy * invLen * 0.5 + 0.5) * 255);
      img.data[p + 2] = Math.round((invLen * 0.5 + 0.5) * 255);
      img.data[p + 3] = 255;
    }
  }

  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.NoColorSpace;
  tex.needsUpdate = true;
  cachedSkinMicroNormal = tex;
  return tex;
}

function getSuitTwillDetailNormal(): THREE.CanvasTexture {
  if (cachedTwillMicroNormal) return cachedTwillMicroNormal;
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const img = ctx.createImageData(size, size);
  const h = new Float32Array(size * size);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const diag = Math.sin(((x + y * 2) / size) * Math.PI * 32);
      const warp = Math.sin((x / size) * Math.PI * 48) * 0.4;
      h[y * size + x] = 0.5 + diag * 0.22 + warp * 0.14;
    }
  }

  for (let y = 0; y < size; y++) {
    const ym = (y - 1 + size) % size;
    const yp = (y + 1) % size;
    for (let x = 0; x < size; x++) {
      const xm = (x - 1 + size) % size;
      const xp = (x + 1) % size;
      const p = (y * size + x) * 4;
      const dx = (h[y * size + xp] - h[y * size + xm]) * 1.9;
      const dy = (h[yp * size + x] - h[ym * size + x]) * 1.9;
      const invLen = 1 / Math.sqrt(dx * dx + dy * dy + 1);
      img.data[p] = Math.round((-dx * invLen * 0.5 + 0.5) * 255);
      img.data[p + 1] = Math.round((-dy * invLen * 0.5 + 0.5) * 255);
      img.data[p + 2] = Math.round((invLen * 0.5 + 0.5) * 255);
      img.data[p + 3] = 255;
    }
  }

  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.NoColorSpace;
  tex.needsUpdate = true;
  cachedTwillMicroNormal = tex;
  return tex;
}

function calibrateSingleMaterial(
  mat: THREE.Material,
  tuning: HumanMaterialTuning,
  collector: THREE.Material[]
): THREE.Material {
  if (!(mat instanceof THREE.MeshStandardMaterial)) {
    const cloned = mat.clone();
    collector.push(cloned);
    return cloned;
  }

  const lower = mat.name.toLowerCase();
  const envIntensity = tuning.envMapIntensity ?? 0.92;
  const isHead = lower.includes("head") || lower.includes("skin") || lower.includes("face");
  const isHair = lower.includes("opacity") || lower.includes("hair");
  const isGlasses = lower.includes("glasses") || lower.includes("eye");

  // Upgrade human skin, hair & luxury suiting fabrics to MeshPhysicalMaterial
  // with dermal subsurface scattering, pore micro-relief, and woven cloth weave
  const physical = new THREE.MeshPhysicalMaterial({
    name: mat.name,
    map: mat.map,
    normalMap: mat.normalMap,
    normalScale: mat.normalScale ? mat.normalScale.clone() : new THREE.Vector2(1, 1),
    roughnessMap: mat.roughnessMap,
    aoMap: mat.aoMap,
    aoMapIntensity: mat.aoMapIntensity ?? 0.25,
    alphaMap: mat.alphaMap,
    color: mat.color.clone(),
    envMapIntensity: envIntensity,
    transparent: mat.transparent,
    opacity: mat.opacity,
  });

  if (isHead) {
    physical.roughness = Math.min(0.48, tuning.headRoughness ?? 0.45);
    physical.metalness = 0.0;
    physical.sheen = 0.06;
    physical.sheenRoughness = 0.64;
    physical.sheenColor = new THREE.Color("#dfa186");
    physical.clearcoat = 0.03;
    physical.clearcoatRoughness = 0.52;
    physical.envMapIntensity = Math.min(0.72, envIntensity * 0.78);
    physical.normalScale.set(1.04, 1.04);
    if (tuning.headTint) physical.color.set(tuning.headTint);

    if (typeof document !== "undefined") {
      const microTex = getSkinPoreDetailNormal();
      physical.customProgramCacheKey = () => "inc_human_skin_sss_v2";
      physical.onBeforeCompile = (shader) => {
        shader.uniforms.uSkinMicroN = { value: microTex };
        shader.fragmentShader =
          "uniform sampler2D uSkinMicroN;\n" +
          shader.fragmentShader
            .replace(
              "normal = normalize( tbn * mapN );",
              `
              #ifdef USE_MAP
                float incPoreSkin = smoothstep(0.03, 0.16, diffuseColor.r - min(diffuseColor.g, diffuseColor.b));
                vec3 incPoreN = texture2D( uSkinMicroN, vMapUv * 16.0 ).xyz * 2.0 - 1.0;
                mapN.xy += incPoreN.xy * 0.14 * incPoreSkin;
              #endif
              normal = normalize( tbn * mapN );
              `,
            )
            .replace(
              "#include <lights_fragment_end>",
              `
              #include <lights_fragment_end>
              float incSkinChroma = smoothstep(0.03, 0.16, diffuseColor.r - min(diffuseColor.g, diffuseColor.b));
              float incDirectLum = dot(reflectedLight.directDiffuse, vec3(0.299, 0.587, 0.114));
              float incWrapBand = smoothstep(0.0, 0.48, incDirectLum) * (1.0 - smoothstep(0.22, 0.85, incDirectLum));
              reflectedLight.indirectDiffuse += diffuseColor.rgb * vec3(0.36, 0.11, 0.05) * incSkinChroma * (0.06 + incWrapBand * 0.42);
              `,
            );
      };
    }
  } else if (isHair) {
    physical.roughness = 0.62;
    physical.metalness = 0.02;
    physical.envMapIntensity = 0.52;
    physical.sheen = 0.22;
    physical.sheenRoughness = 0.48;
    physical.sheenColor = new THREE.Color("#3b2f26");
    physical.alphaTest = 0.46;
    physical.side = THREE.DoubleSide;
    if (tuning.hairTint) physical.color.set(tuning.hairTint);
  } else if (isGlasses) {
    physical.roughness = 0.08;
    physical.metalness = 0.32;
    physical.clearcoat = 0.92;
    physical.clearcoatRoughness = 0.05;
    physical.envMapIntensity = 1.45;
  } else {
    physical.roughness = tuning.bodyRoughness ?? 0.85;
    physical.metalness = 0.02;
    physical.sheen = 0.14;
    physical.sheenRoughness = 0.80;
    physical.sheenColor = new THREE.Color("#625e59");
    physical.envMapIntensity = 0.50;
    physical.normalScale.set(1.12, 1.12);
    if (tuning.bodyTint) physical.color.set(tuning.bodyTint);

    if (typeof document !== "undefined") {
      const twillTex = getSuitTwillDetailNormal();
      physical.customProgramCacheKey = () => "inc_human_suit_twill_v2";
      physical.onBeforeCompile = (shader) => {
        shader.uniforms.uClothMicroN = { value: twillTex };
        shader.fragmentShader =
          "uniform sampler2D uClothMicroN;\n" +
          shader.fragmentShader.replace(
            "normal = normalize( tbn * mapN );",
            `
            #ifdef USE_MAP
              vec3 incTwillN = texture2D( uClothMicroN, vMapUv * 26.0 ).xyz * 2.0 - 1.0;
              mapN.xy += incTwillN.xy * 0.26;
            #endif
            normal = normalize( tbn * mapN );
            `,
          );
      };
    }
  }

  physical.needsUpdate = true;
  collector.push(physical);
  return physical;
}

export interface HumanNavigationContext {
  collisionWorld: ArchitecturalCollisionWorld;
  navGrid?: ArchitecturalNavGrid;
  loopNav?: boolean;
  floorY?: number;
  capsuleRadius?: number;
}

export interface HumanCharacterInstance {
  id: string;
  root: THREE.Group;
  spec: HumanActorSpec;
  ready: Promise<void>;
  setPose: (pose: HumanPoseMode, fadeSec?: number) => void;
  refreshNavRoute: () => void;
  update: (elapsedSec: number, dt: number, reducedMotion: boolean, cameraPos?: THREE.Vector3) => void;
  dispose: () => void;
}

/**
 * Instantiates a single photorealistic rigged human character backed by shared cached GLB
 * prototypes, SkeletonUtils cloning, smooth AnimationMixer crossfades, distance LOD,
 * and collision-aware NavMesh walking with sliding capsule resolution.
 */
export function createHumanCharacter(
  spec: HumanActorSpec,
  navContext?: HumanNavigationContext,
): HumanCharacterInstance {
  const archetype = HUMAN_ARCHETYPES[spec.archetype];
  const nativeHeightM = archetype.gender === "female" ? 1.71 : 1.78;
  const targetHeightM = spec.heightM ?? archetype.defaultHeightM;
  const scaleFactor = targetHeightM / nativeHeightM;
  const capsuleRadius = navContext?.capsuleRadius ?? 0.28;
  const nominalFloorY = navContext?.floorY ?? spec.floorY ?? spec.position[1] ?? 0;

  const root = new THREE.Group();
  root.name = `human-${spec.id}`;
  root.userData.noMerge = true;

  if (spec.waypoints && spec.waypoints.length > 0) {
    root.position.set(...spec.waypoints[0]);
  } else {
    root.position.set(...spec.position);
  }
  if (spec.rotationY !== undefined) {
    root.rotation.y = spec.rotationY;
  }

  // Register capsule in global architectural collision world (static + seated + walkers)
  if (navContext?.collisionWorld) {
    navContext.collisionWorld.registerAgent({
      id: spec.id,
      x: root.position.x,
      y: root.position.y,
      z: root.position.z,
      radius: capsuleRadius,
      height: targetHeightM,
    });
    if (spec.pose !== "sit") {
      const initialResolved = navContext.collisionWorld.resolveCapsuleMove(
        spec.id,
        root.position.x,
        root.position.z,
        capsuleRadius,
        targetHeightM,
        nominalFloorY,
      );
      root.position.set(initialResolved.x, initialResolved.y, initialResolved.z);
      navContext.collisionWorld.updateAgentPosition(
        spec.id,
        initialResolved.x,
        initialResolved.y,
        initialResolved.z,
      );
    }
  }

  // Subtle floor contact shadow disc (zero capsule or cartoon primitive fallback)
  const contactShadow = new THREE.Mesh(
    new THREE.PlaneGeometry(0.68, 0.68),
    new THREE.MeshBasicMaterial({
      map: getContactShadowTexture(),
      transparent: true,
      depthWrite: false,
      opacity: spec.pose === "sit" ? 0.35 : 0.78,
    })
  );
  contactShadow.rotation.x = -Math.PI / 2;
  contactShadow.position.y = 0.006;
  root.add(contactShadow);

  // Subtle architectural footprint ring visible only during initial GLB network fetch
  const loadingDisc = new THREE.Mesh(
    new THREE.RingGeometry(0.16, 0.2, 24),
    new THREE.MeshBasicMaterial({
      color: "#c8a97e",
      transparent: true,
      opacity: 0.32,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  loadingDisc.rotation.x = -Math.PI / 2;
  loadingDisc.position.y = 0.012;
  root.add(loadingDisc);

  let disposed = false;
  let mixer: THREE.AnimationMixer | null = null;
  let actions: Partial<Record<HumanPoseMode, THREE.AnimationAction>> = {};
  let activePose: HumanPoseMode = spec.pose;
  let clonedMaterials: THREE.Material[] = [];
  let skeletonRoot: THREE.Object3D | null = null;
  let rigPivot: THREE.Group | null = null;

  interface FacialBoneRef {
    node: THREE.Object3D;
    rest: THREE.Quaternion;
  }
  interface FacialRig {
    lEye?: FacialBoneRef;
    rEye?: FacialBoneRef;
    lBlinkTop?: FacialBoneRef;
    rBlinkTop?: FacialBoneRef;
    lBlinkBot?: FacialBoneRef;
    rBlinkBot?: FacialBoneRef;
    jaw?: FacialBoneRef;
    lMouthCorner?: FacialBoneRef;
    rMouthCorner?: FacialBoneRef;
    lInnerBrow?: FacialBoneRef;
    rInnerBrow?: FacialBoneRef;
  }
  let facialRig: FacialRig | null = null;
  const facialPhaseSeed = ((spec.phaseOffset ?? 0) * 1.73) % 10;
  const tmpFaceQ = new THREE.Quaternion();
  const tmpFaceQ2 = new THREE.Quaternion();
  const AXIS_Y_LOCAL = new THREE.Vector3(0, 1, 0);
  const AXIS_Z_LOCAL = new THREE.Vector3(0, 0, 1);

  const captureFacialRig = (rootObj: THREE.Object3D): FacialRig => {
    const byName = new Map<string, THREE.Object3D>();
    rootObj.traverse((o) => {
      if (o.name) byName.set(normalizeBoneName(o.name), o);
    });
    const grab = (key: string): FacialBoneRef | undefined => {
      const node = byName.get(key);
      return node ? { node, rest: node.quaternion.clone() } : undefined;
    };
    return {
      lEye: grab("Bip01_LEye"),
      rEye: grab("Bip01_REye"),
      lBlinkTop: grab("Bip01_LEyeBlinkTop"),
      rBlinkTop: grab("Bip01_REyeBlinkTop"),
      lBlinkBot: grab("Bip01_LEyeBlinkBottom"),
      rBlinkBot: grab("Bip01_REyeBlinkBottom"),
      jaw: grab("Bip01_MJaw"),
      lMouthCorner: grab("Bip01_LMouthCorner"),
      rMouthCorner: grab("Bip01_RMouthCorner"),
      lInnerBrow: grab("Bip01_LInnerEyebrow"),
      rInnerBrow: grab("Bip01_RInnerEyebrow"),
    };
  };

  const applyFacialAnimation = (tSec: number, pose: HumanPoseMode) => {
    if (!facialRig) return;
    const t = tSec + facialPhaseSeed;

    // 1. Natural blinking (3.4s cycle + occasional subtle double blink)
    const blinkCycle = t % 3.45;
    let blinkWeight = 0;
    if (blinkCycle < 0.16) {
      blinkWeight = Math.sin((blinkCycle / 0.16) * Math.PI);
    } else if ((t % 10.35) > 6.9 && (t % 10.35) < 7.05) {
      blinkWeight = Math.sin((((t % 10.35) - 6.9) / 0.15) * Math.PI) * 0.85;
    }

    if (facialRig.lBlinkTop) {
      tmpFaceQ.setFromAxisAngle(AXIS_Z_LOCAL, blinkWeight * 0.46);
      facialRig.lBlinkTop.node.quaternion.copy(facialRig.lBlinkTop.rest).multiply(tmpFaceQ);
    }
    if (facialRig.rBlinkTop) {
      tmpFaceQ.setFromAxisAngle(AXIS_Z_LOCAL, blinkWeight * 0.46);
      facialRig.rBlinkTop.node.quaternion.copy(facialRig.rBlinkTop.rest).multiply(tmpFaceQ);
    }
    if (facialRig.lBlinkBot) {
      tmpFaceQ.setFromAxisAngle(AXIS_Z_LOCAL, -blinkWeight * 0.14);
      facialRig.lBlinkBot.node.quaternion.copy(facialRig.lBlinkBot.rest).multiply(tmpFaceQ);
    }
    if (facialRig.rBlinkBot) {
      tmpFaceQ.setFromAxisAngle(AXIS_Z_LOCAL, -blinkWeight * 0.14);
      facialRig.rBlinkBot.node.quaternion.copy(facialRig.rBlinkBot.rest).multiply(tmpFaceQ);
    }

    // 2. Micro eye saccades toward interlocutor / camera
    const eyeYaw = Math.sin(t * 0.72) * 0.055 + Math.sin(t * 1.9) * 0.02;
    const eyePitch = Math.sin(t * 0.48 + 0.8) * 0.022;
    if (facialRig.lEye) {
      tmpFaceQ.setFromAxisAngle(AXIS_Y_LOCAL, eyeYaw);
      tmpFaceQ2.setFromAxisAngle(AXIS_Z_LOCAL, eyePitch);
      facialRig.lEye.node.quaternion.copy(facialRig.lEye.rest).multiply(tmpFaceQ).multiply(tmpFaceQ2);
    }
    if (facialRig.rEye) {
      tmpFaceQ.setFromAxisAngle(AXIS_Y_LOCAL, eyeYaw);
      tmpFaceQ2.setFromAxisAngle(AXIS_Z_LOCAL, eyePitch);
      facialRig.rEye.node.quaternion.copy(facialRig.rEye.rest).multiply(tmpFaceQ).multiply(tmpFaceQ2);
    }

    // 3. Natural conversation speech jaw & warm smile poise
    const isSpeaking = pose === "talk" || pose === "present";
    const speechEnvelope = isSpeaking
      ? Math.max(0, Math.sin(t * 5.2) * 0.5 + 0.35 + Math.sin(t * 8.7) * 0.28)
      : 0;
    if (facialRig.jaw) {
      tmpFaceQ.setFromAxisAngle(AXIS_Z_LOCAL, speechEnvelope * 0.075);
      facialRig.jaw.node.quaternion.copy(facialRig.jaw.rest).multiply(tmpFaceQ);
    }
    const smile = isSpeaking ? 0.08 : 0.055;
    if (facialRig.lMouthCorner) {
      tmpFaceQ.setFromAxisAngle(AXIS_Z_LOCAL, -smile);
      facialRig.lMouthCorner.node.quaternion.copy(facialRig.lMouthCorner.rest).multiply(tmpFaceQ);
    }
    if (facialRig.rMouthCorner) {
      tmpFaceQ.setFromAxisAngle(AXIS_Z_LOCAL, -smile);
      facialRig.rMouthCorner.node.quaternion.copy(facialRig.rMouthCorner.rest).multiply(tmpFaceQ);
    }
    if (facialRig.lInnerBrow) {
      tmpFaceQ.setFromAxisAngle(AXIS_Z_LOCAL, isSpeaking ? Math.sin(t * 2.1) * 0.035 - 0.02 : -0.01);
      facialRig.lInnerBrow.node.quaternion.copy(facialRig.lInnerBrow.rest).multiply(tmpFaceQ);
    }
    if (facialRig.rInnerBrow) {
      tmpFaceQ.setFromAxisAngle(AXIS_Z_LOCAL, isSpeaking ? Math.sin(t * 2.1) * 0.035 - 0.02 : -0.01);
      facialRig.rInnerBrow.node.quaternion.copy(facialRig.rInnerBrow.rest).multiply(tmpFaceQ);
    }
  };

  // Walk & Navigation state
  let activeRoute: [number, number, number][] = spec.waypoints ? [...spec.waypoints] : [];
  let routeBlocked = false;
  let routeTargetIdx = activeRoute.length > 1 ? 1 : 0;
  let blockedFrames = 0;
  let lodAccumulator = 0;
  const mobile = isMobileDevice();
  const effectiveCastShadow = mobile ? false : (spec.castShadow ?? true);
  let lastCastShadow = effectiveCastShadow;
  const tmpTo = new THREE.Vector3();
  const tmpDir = new THREE.Vector3();

  const buildNavRoute = () => {
    if (spec.pose !== "walk" || !spec.waypoints || spec.waypoints.length < 2) {
      activeRoute = [];
      return;
    }
    if (navContext?.navGrid) {
      navContext.navGrid.rebuild();
      const stopsXZ = spec.waypoints.map(([x, , z]): [number, number] => [x, z]);
      const built = navContext.navGrid.buildRoute(stopsXZ, navContext.loopNav ?? true);
      if (built.reachable && built.waypoints.length >= 2) {
        activeRoute = built.waypoints.map((pt) => [pt.x, pt.y, pt.z]);
        routeBlocked = false;
        routeTargetIdx = 1;
        blockedFrames = 0;
        return;
      }
      // Route blocked by closed door / unreachable room: hold cleanly in idle without passing through walls
      routeBlocked = true;
      activeRoute = [];
      return;
    }
    activeRoute = [...spec.waypoints];
    routeBlocked = false;
    routeTargetIdx = 1;
  };
  buildNavRoute();
  if (routeBlocked) {
    activePose = "idle";
  }

  const mergedTuning: HumanMaterialTuning = {
    ...archetype.materialTuning,
    ...spec.materialOverride,
  };

  const applyPose = (nextPose: HumanPoseMode, fadeSec = HUMAN_PERFORMANCE_CONFIG.crossFadeSec) => {
    const prevAction = actions[activePose];
    const nextAction = actions[nextPose];
    activePose = nextPose;
    contactShadow.material.opacity = nextPose === "sit" ? 0.35 : 0.78;
    if (!nextAction) return;
    if (prevAction && prevAction !== nextAction) {
      nextAction.reset().setEffectiveWeight(1).play();
      prevAction.crossFadeTo(nextAction, fadeSec, true);
    } else {
      nextAction.reset().setEffectiveWeight(1).play();
    }
  };

  const ready = loadHumanPrototype(archetype.modelUrl)
    .then((proto) => {
      if (disposed) return;

      const cloned = cloneSkinnedScene(proto.scene) as THREE.Group;
      clonedMaterials = applyMaterialCalibration(
        cloned,
        mergedTuning,
        effectiveCastShadow
      );

      // Grounded natively at y = 0 in GLB world units; scale cleanly to targetHeightM
      const groundPivot = new THREE.Group();
      groundPivot.scale.setScalar(scaleFactor);
      const rigOffset = new THREE.Group();
      rigOffset.position.y = spec.seatedYOffset ?? 0;
      rigOffset.add(cloned);
      groundPivot.add(rigOffset);

      root.add(groundPivot);
      root.remove(loadingDisc);
      loadingDisc.geometry.dispose();
      (loadingDisc.material as THREE.Material).dispose();

      rigPivot = groundPivot;
      skeletonRoot = cloned;
      facialRig = captureFacialRig(cloned);

      mixer = new THREE.AnimationMixer(cloned);
      (Object.keys(proto.clips) as HumanPoseMode[]).forEach((mode) => {
        const action = mixer!.clipAction(proto.clips[mode]);
        action.setLoop(THREE.LoopRepeat, Infinity);
        actions[mode] = action;
      });

      const startAction = actions[activePose] ?? actions.idle;
      if (startAction) {
        startAction.reset().play();
        // De-synchronize crowd phases cleanly
        if (spec.phaseOffset) {
          mixer.setTime((spec.phaseOffset % (startAction.getClip().duration || 1)));
        } else {
          mixer.update(0.016);
        }
      }
    })
    .catch((err) => {
      console.error(`[HumanCharacter] Failed to load ${archetype.modelUrl}:`, err);
    });

  return {
    id: spec.id,
    root,
    spec,
    ready,

    setPose(pose, fadeSec) {
      if (pose === activePose && actions[pose]?.isRunning()) return;
      applyPose(pose, fadeSec);
    },

    refreshNavRoute() {
      buildNavRoute();
      if (spec.pose === "walk") {
        if (routeBlocked && activePose !== "idle") {
          applyPose("idle", 0.35);
        } else if (!routeBlocked && activeRoute.length >= 2 && activePose !== "walk") {
          applyPose("walk", 0.35);
        }
      }
    },

    update(elapsedSec, dt, reducedMotion, cameraPos) {
      if (disposed) return;

      // Distance-based LOD for skeletal animation rate & dynamic shadow casting
      let distToCam = 0;
      if (cameraPos) {
        distToCam = root.position.distanceTo(cameraPos);
        if (distToCam > HUMAN_PERFORMANCE_CONFIG.cullAnimDistanceM) {
          // Far off-stage character: hold static pose without running collision or mixer work every frame
          return;
        }
        const wantShadow =
          effectiveCastShadow && distToCam < HUMAN_PERFORMANCE_CONFIG.shadowDisableDistanceM;
        if (rigPivot && wantShadow !== lastCastShadow) {
          lastCastShadow = wantShadow;
          rigPivot.traverse((o) => {
            if ((o as THREE.Mesh).isMesh) o.castShadow = wantShadow;
          });
        }
      }

      if (reducedMotion) {
        // Hold crisp static pose without continuous motion under reduced-motion preference
        if (mixer && skeletonRoot && elapsedSec < 0.1) mixer.update(0);
        return;
      }

      const clampedDt = Math.min(dt, 0.05);

      // Collision-aware NavMesh walking with capsule slide response and anti-foot-slide gait lock
      if (spec.pose === "walk") {
        if (routeBlocked || activeRoute.length < 2) {
          if (activePose !== "idle") applyPose("idle", 0.3);
        } else {
          if (activePose !== "walk") applyPose("walk", 0.25);

          const walkSpeed = spec.walkSpeed ?? 1.1;
          const targetPt = activeRoute[routeTargetIdx % activeRoute.length];
          tmpTo.set(targetPt[0], root.position.y, targetPt[2]);
          const distToTarget = Math.hypot(
            tmpTo.x - root.position.x,
            tmpTo.z - root.position.z,
          );

          if (distToTarget < 0.16) {
            routeTargetIdx = (routeTargetIdx + 1) % activeRoute.length;
          }

          const curTarget = activeRoute[routeTargetIdx % activeRoute.length];
          tmpDir.set(
            curTarget[0] - root.position.x,
            0,
            curTarget[2] - root.position.z,
          );
          const dirLen = tmpDir.length();
          if (dirLen > 0.001) {
            tmpDir.multiplyScalar(1 / dirLen);
            const stepLen = Math.min(dirLen, walkSpeed * clampedDt);
            const intendedX = root.position.x + tmpDir.x * stepLen;
            const intendedZ = root.position.z + tmpDir.z * stepLen;

            let nextX = intendedX;
            let nextY = nominalFloorY;
            let nextZ = intendedZ;

            if (navContext?.collisionWorld) {
              const resolved = navContext.collisionWorld.resolveCapsuleMove(
                spec.id,
                intendedX,
                intendedZ,
                capsuleRadius,
                targetHeightM,
                nominalFloorY,
              );
              nextX = resolved.x;
              nextY = resolved.y;
              nextZ = resolved.z;
              navContext.collisionWorld.updateAgentPosition(spec.id, nextX, nextY, nextZ);
            }

            const prevX = root.position.x;
            const prevZ = root.position.z;
            const actualDist = Math.hypot(nextX - prevX, nextZ - prevZ);
            const moveSpeedActual = clampedDt > 0.0001 ? actualDist / clampedDt : 0;

            root.position.set(nextX, nextY, nextZ);

            // Face actual resolved travel tangent (or intended path heading if pivoting)
            const faceDx = actualDist > 0.001 ? nextX - prevX : tmpDir.x;
            const faceDz = actualDist > 0.001 ? nextZ - prevZ : tmpDir.z;
            const targetYaw = Math.atan2(faceDx, faceDz);
            let diff = targetYaw - root.rotation.y;
            while (diff > Math.PI) diff -= Math.PI * 2;
            while (diff < -Math.PI) diff += Math.PI * 2;
            root.rotation.y += diff * Math.min(1, clampedDt * 6.5);

            // Lock gait speed to actual physical speed so feet never slide when obstructed
            const walkAction = actions.walk;
            if (walkAction) {
              const speedRatio = moveSpeedActual / Math.max(0.25, walkSpeed);
              if (speedRatio < 0.12) {
                blockedFrames += 1;
                walkAction.timeScale = 0.05;
                if (blockedFrames > 18) {
                  // Advance cleanly if temporary peer impasse, or pause in idle
                  routeTargetIdx = (routeTargetIdx + 1) % activeRoute.length;
                  blockedFrames = 0;
                }
              } else {
                blockedFrames = 0;
                walkAction.timeScale = Math.max(0.6, Math.min(1.3, walkSpeed / 1.15 * speedRatio));
              }
            }
          }
        }
      }

      if (!mixer) return;

      if (distToCam > HUMAN_PERFORMANCE_CONFIG.cullAnimDistanceM) {
        lodAccumulator += clampedDt;
        if (lodAccumulator < 0.12) return;
        mixer.update(lodAccumulator);
        lodAccumulator = 0;
      } else if (distToCam > HUMAN_PERFORMANCE_CONFIG.halfRateDistanceM) {
        lodAccumulator += clampedDt;
        if (lodAccumulator < 0.036) return;
        mixer.update(lodAccumulator);
        applyFacialAnimation(elapsedSec, activePose);
        lodAccumulator = 0;
      } else {
        mixer.update(clampedDt);
        applyFacialAnimation(elapsedSec, activePose);
      }
    },

    dispose() {
      disposed = true;
      if (mixer) {
        mixer.stopAllAction();
        if (skeletonRoot) mixer.uncacheRoot(skeletonRoot);
        mixer = null;
      }
      actions = {};
      for (const mat of clonedMaterials) {
        mat.dispose();
      }
      clonedMaterials = [];
      contactShadow.geometry.dispose();
      (contactShadow.material as THREE.Material).dispose();
      if (loadingDisc.parent) {
        loadingDisc.geometry.dispose();
        (loadingDisc.material as THREE.Material).dispose();
      }
    },
  };
}
