/**
 * Centralized configuration for all photorealistic 3D human characters across the
 * Incredoo Architects experience. Single source of truth for asset URLs, anatomical
 * scaling, material calibration, animation profiles, LOD thresholds, and scene rosters.
 */

export type HumanArchetypeId =
  | "receptionist-female"
  | "executive-female-senior"
  | "designer-female"
  | "executive-female"
  | "executive-male"
  | "architect-male-vest"
  | "architect-male-indian"
  | "visitor-male-shirt"
  | "resident-female"
  | "resident-male";

export type HumanPoseMode = "idle" | "walk" | "talk" | "present" | "sit";

export type HumanGender = "female" | "male";

export interface HumanArchetypeConfig {
  id: HumanArchetypeId;
  modelUrl: string;
  gender: HumanGender;
  /** Default architectural stature in meters (1.62m - 1.82m) */
  defaultHeightM: number;
  /** Baseline PBR skin/fabric calibration */
  materialTuning: HumanMaterialTuning;
}

export interface HumanMaterialTuning {
  /** Subtle multiply tint on *_head material (warmth / complexion variation) */
  headTint?: string;
  /** Subtle multiply tint on *_body material (suit/outfit diversity) */
  bodyTint?: string;
  /** Subtle multiply tint on *_opacity hair/lash layer */
  hairTint?: string;
  /** Roughness override for skin (*_head), default 0.56 */
  headRoughness?: number;
  /** Roughness override for clothing (*_body), default 0.80 */
  bodyRoughness?: number;
  /** Environment reflection multiplier, default 0.85 */
  envMapIntensity?: number;
}

export interface HumanPerformanceConfig {
  /** Distance (m) beyond which mixer steps at half-rate (~24-30fps) */
  halfRateDistanceM: number;
  /** Distance (m) beyond which far-away idle animations throttle further */
  cullAnimDistanceM: number;
  /** Distance (m) beyond which dynamic castShadow disables to save shadow-pass budget */
  shadowDisableDistanceM: number;
  /** Crossfade blend duration (seconds) between pose modes */
  crossFadeSec: number;
}

export const HUMAN_PERFORMANCE_CONFIG: HumanPerformanceConfig = {
  halfRateDistanceM: 18,
  cullAnimDistanceM: 58,
  shadowDisableDistanceM: 34,
  crossFadeSec: 0.35,
};

/**
 * Registry of MIT-licensed rigged 3D photorealistic human GLB assets in /public/models/humans/.
 * All assets share the 80-joint Bip01 skeletal rig, normalized 2.0m pre-scale height, and
 * 1024x1024 PBR baseColor + normal maps compressed with Meshopt + WebP.
 */
export const HUMAN_ARCHETYPES: Record<HumanArchetypeId, HumanArchetypeConfig> = {
  "receptionist-female": {
    id: "receptionist-female",
    modelUrl: "/models/humans/business-female-01.glb",
    gender: "female",
    defaultHeightM: 1.66,
    materialTuning: {
      headTint: "#fffaf6",
      bodyTint: "#fcfcfa",
      headRoughness: 0.54,
      bodyRoughness: 0.78,
      envMapIntensity: 0.88,
    },
  },
  "executive-female-senior": {
    id: "executive-female-senior",
    modelUrl: "/models/humans/business-female-02.glb",
    gender: "female",
    defaultHeightM: 1.68,
    materialTuning: {
      headTint: "#f6ebe2",
      bodyTint: "#faf8f6",
      headRoughness: 0.56,
      bodyRoughness: 0.79,
      envMapIntensity: 0.85,
    },
  },
  "designer-female": {
    id: "designer-female",
    modelUrl: "/models/humans/business-female-03.glb",
    gender: "female",
    defaultHeightM: 1.67,
    materialTuning: {
      headTint: "#f7ece4",
      bodyTint: "#fdfaf6",
      headRoughness: 0.55,
      bodyRoughness: 0.78,
      envMapIntensity: 0.86,
    },
  },
  "executive-female": {
    id: "executive-female",
    modelUrl: "/models/humans/business-female-04.glb",
    gender: "female",
    defaultHeightM: 1.71,
    materialTuning: {
      headTint: "#f5e9e0",
      bodyTint: "#f8f9fa",
      headRoughness: 0.54,
      bodyRoughness: 0.76,
      envMapIntensity: 0.88,
    },
  },
  "executive-male": {
    id: "executive-male",
    modelUrl: "/models/humans/business-male-01.glb",
    gender: "male",
    defaultHeightM: 1.78,
    materialTuning: {
      headTint: "#f5e8dd",
      bodyTint: "#fafafa",
      headRoughness: 0.56,
      bodyRoughness: 0.78,
      envMapIntensity: 0.86,
    },
  },
  "architect-male-vest": {
    id: "architect-male-vest",
    modelUrl: "/models/humans/business-male-04.glb",
    gender: "male",
    defaultHeightM: 1.79,
    materialTuning: {
      headTint: "#f4e6da",
      bodyTint: "#f9f8f6",
      headRoughness: 0.56,
      bodyRoughness: 0.8,
      envMapIntensity: 0.85,
    },
  },
  "architect-male-indian": {
    id: "architect-male-indian",
    modelUrl: "/models/humans/business-male-05.glb",
    gender: "male",
    defaultHeightM: 1.77,
    materialTuning: {
      headTint: "#fffaf5",
      bodyTint: "#fafafa",
      headRoughness: 0.54,
      bodyRoughness: 0.78,
      envMapIntensity: 0.88,
    },
  },
  "visitor-male-shirt": {
    id: "visitor-male-shirt",
    modelUrl: "/models/humans/business-male-06.glb",
    gender: "male",
    defaultHeightM: 1.76,
    materialTuning: {
      headTint: "#f4e5d8",
      bodyTint: "#fbfbfb",
      headRoughness: 0.55,
      bodyRoughness: 0.76,
      envMapIntensity: 0.88,
    },
  },
  "resident-female": {
    id: "resident-female",
    modelUrl: "/models/humans/female-adult-02.glb",
    gender: "female",
    defaultHeightM: 1.65,
    materialTuning: {
      headTint: "#f4e6da",
      bodyTint: "#faf9f7",
      headRoughness: 0.55,
      bodyRoughness: 0.82,
      envMapIntensity: 0.82,
    },
  },
  "resident-male": {
    id: "resident-male",
    modelUrl: "/models/humans/male-adult-02.glb",
    gender: "male",
    defaultHeightM: 1.75,
    materialTuning: {
      headTint: "#f2e3d6",
      bodyTint: "#faf8f4",
      headRoughness: 0.56,
      bodyRoughness: 0.82,
      envMapIntensity: 0.82,
    },
  },
};

export interface HumanActorSpec {
  id: string;
  archetype: HumanArchetypeId;
  roleLabel: string;
  pose: HumanPoseMode;
  position: [number, number, number];
  rotationY?: number;
  heightM?: number;
  walkSpeed?: number;
  waypoints?: [number, number, number][];
  /** NavMesh region key for pathfinding & doorway traversal */
  navZone?: "gallery" | "neighbourhood" | "suite";
  /** Nominal standing floor elevation (m) for capsule ground lock */
  floorY?: number;
  phaseOffset?: number;
  /** Offset applied in seated pose so glutes sit flush on the scene chair */
  seatedYOffset?: number;
  /** Optional per-character look/tint overrides for visual individuality */
  materialOverride?: HumanMaterialTuning;
  castShadow?: boolean;
}

/**
 * Populates the 10-person architectural showcase crowd across the Experience Centre
 * and Scroll Walkthrough chapters: Reception, Gallery Spine, Cutaway Tower Model,
 * Neighbourhood Streetscape, and Home Interior Suite.
 */
export function buildExperienceHumanRoster(variant: "intro" | "scroll"): HumanActorSpec[] {
  const zReception = variant === "intro" ? 6 : 10;
  const zModel = variant === "intro" ? -38.5 : -51;
  const zLocation = variant === "intro" ? -54.5 : -19;
  const zInterior = variant === "intro" ? -74 : -95;
  const locCenterX = variant === "intro" ? -6.8 : 0;

  return [
    // 1. Seated Female Receptionist welcoming guests behind the marble reception desk
    {
      id: "rec-receptionist-girl",
      archetype: "receptionist-female",
      roleLabel: "Receptionist",
      pose: "sit",
      position: [0.0, 0, zReception - 0.95],
      rotationY: 0,
      heightM: 1.66,
      phaseOffset: 0.4,
      seatedYOffset: 0.12,
      castShadow: true,
    },
    // 2. Principal Indian Architect & Business Executive conversing at Reception left
    {
      id: "rec-architect",
      archetype: "architect-male-indian",
      roleLabel: "Principal Architect",
      pose: "present",
      position: [-1.85, 0, zReception + 1.55],
      rotationY: 1.16,
      heightM: 1.79,
      phaseOffset: 0.4,
      materialOverride: { headTint: "#fcf4ec", bodyTint: "#f2f3f5", headRoughness: 0.45 },
      castShadow: true,
    },
    // 3. Female Executive Client conversing near Reception left
    {
      id: "rec-client",
      archetype: "executive-female",
      roleLabel: "Client Executive",
      pose: "talk",
      position: [-0.62, 0, zReception + 1.82],
      rotationY: -1.32,
      heightM: 1.69,
      phaseOffset: 3.1,
      materialOverride: { headTint: "#faf1e9", bodyTint: "#f4f5f7", headRoughness: 0.44 },
      castShadow: true,
    },
    // 4. Strolling Visitor touring the Experience Gallery spine
    {
      id: "gallery-walker-1",
      archetype: "visitor-male-shirt",
      roleLabel: "Gallery Visitor",
      pose: "walk",
      position: [-4.85, 0, zReception - 1.8],
      heightM: 1.76,
      walkSpeed: 1.18,
      navZone: "gallery",
      floorY: 0,
      phaseOffset: 0.3,
      materialOverride: { headTint: "#fbf2ea", bodyTint: "#f5f6f8", headRoughness: 0.46 },
      waypoints: [
        [-4.85, 0, zReception - 1.8],
        [-4.85, 0, zModel + 6.4],
        [2.8, 0, zModel + 6.4],
        [3.85, 0, zReception - 2.2],
      ],
      castShadow: true,
    },
    // 5. Studio Architect presenting the 14-Floor Cutaway Scale Model
    {
      id: "model-architect",
      archetype: "architect-male-vest",
      roleLabel: "Lead Design Architect",
      pose: "present",
      position: [4.2, 0, zModel + 3.2],
      rotationY: -0.75,
      heightM: 1.8,
      phaseOffset: 0.6,
      castShadow: true,
    },
    // 6. Senior Visitor inspecting the Cutaway Scale Model
    {
      id: "model-visitor",
      archetype: "executive-female-senior",
      roleLabel: "Design Patron",
      pose: "talk",
      position: [3.1, 0, zModel + 4.0],
      rotationY: 1.15,
      heightM: 1.68,
      phaseOffset: 0.6 + Math.PI,
      castShadow: true,
    },
    // 7. Businessman walking around the Neighbourhood Streetscape / Location Masterplan
    {
      id: "city-walker",
      archetype: "executive-male",
      roleLabel: "Site Visitor",
      pose: "walk",
      position: [locCenterX - 1.55, 0.3, zLocation + 1.4],
      heightM: 1.77,
      walkSpeed: 1.04,
      navZone: "neighbourhood",
      floorY: 0.3,
      phaseOffset: 1.1,
      materialOverride: { headTint: "#ead0ba", bodyTint: "#edeae5" },
      waypoints: [
        [locCenterX - 1.55, 0.3, zLocation + 1.4],
        [locCenterX + 1.55, 0.3, zLocation + 1.4],
        [locCenterX + 1.55, 0.3, zLocation - 1.4],
        [locCenterX - 1.55, 0.3, zLocation - 1.4],
      ],
      castShadow: true,
    },
    // 8. Female Interior Designer discussing curated furniture inside the Home Suite
    {
      id: "home-designer",
      archetype: "designer-female",
      roleLabel: "Senior Interior Designer",
      pose: "present",
      position: [1.4, 0.12, zInterior + 1.8],
      rotationY: -2.2,
      heightM: 1.68,
      phaseOffset: 1.2,
      materialOverride: { headTint: "#efd5c0" },
      castShadow: true,
    },
    // 9. Homeowner conversing inside the furnished Home Suite
    {
      id: "home-owner",
      archetype: "resident-male",
      roleLabel: "Homeowner",
      pose: "talk",
      position: [0.35, 0.12, zInterior + 0.95],
      rotationY: 0.85,
      heightM: 1.76,
      phaseOffset: 1.2 + Math.PI,
      materialOverride: { headTint: "#e9ccb4" },
      castShadow: true,
    },
    // 10. Resident walking between Living Lounge, Dining Perimeter, Kitchen & Master Bedroom via Open Doorway
    {
      id: "home-walker",
      archetype: "resident-female",
      roleLabel: "Suite Resident",
      pose: "walk",
      position: [-3.4, 0.12, zInterior + 1.5],
      heightM: 1.65,
      walkSpeed: 0.92,
      navZone: "suite",
      floorY: 0.12,
      phaseOffset: 2.0,
      materialOverride: { headTint: "#eed3be" },
      waypoints: [
        [-3.4, 0.12, zInterior + 1.5],
        [-0.35, 0.12, zInterior + 1.5],
        [2.9, 0.12, zInterior + 0.85],
        [0.35, 0.12, zInterior - 0.75],
        [0.35, 0.12, zInterior - 3.25],
        [-0.1, 0.12, zInterior - 3.65],
        [0.35, 0.12, zInterior - 0.75],
        [-0.35, 0.12, zInterior + 1.5],
      ],
      castShadow: true,
    },
  ];
}

/**
 * Character presets for the interactive 50-Floor Showroom Reception (/showroom).
 * Coordinates match ReceptionScene.tsx marble lobby & reception desk placement.
 */
export const SHOWROOM_RECEPTION_ROSTER: Record<
  "receptionist" | "maleCustomer" | "femaleCustomer",
  HumanActorSpec
> = {
  receptionist: {
    id: "showroom-receptionist",
    archetype: "receptionist-female",
    roleLabel: "Sales Director",
    pose: "talk",
    position: [0.35, 0, -2.25],
    rotationY: -0.06,
    heightM: 1.66,
    phaseOffset: 0.2,
    materialOverride: { headTint: "#faf0e7", headRoughness: 0.46 },
    castShadow: true,
  },
  maleCustomer: {
    id: "showroom-male-visitor",
    archetype: "architect-male-indian",
    roleLabel: "Arjun",
    pose: "idle",
    position: [-0.92, 0, 0.72],
    rotationY: Math.PI - 0.36,
    heightM: 1.78,
    phaseOffset: 1.4,
    materialOverride: { headTint: "#f6ebe0", bodyTint: "#5b6472", headRoughness: 0.47 },
    castShadow: true,
  },
  femaleCustomer: {
    id: "showroom-female-visitor",
    archetype: "designer-female",
    roleLabel: "Meera",
    pose: "idle",
    position: [1.62, 0, 0.64],
    rotationY: Math.PI + 0.32,
    heightM: 1.67,
    phaseOffset: 2.3,
    materialOverride: { headTint: "#fbf2ea", bodyTint: "#ebe3d5", headRoughness: 0.46 },
    castShadow: true,
  },
};

/**
 * Photorealistic residential visitors & consultant roster staged inside the
 * apartment suites — clear of furniture, islands, walls, and door leaf clearances.
 */
export const APARTMENT_LIFESTYLE_ROSTER: HumanActorSpec[] = [
  {
    id: "apt-architect",
    archetype: "architect-male-indian",
    roleLabel: "Principal Architect",
    pose: "present",
    position: [-3.45, 0, 0.92],
    rotationY: -0.45,
    heightM: 1.79,
    phaseOffset: 0.3,
    materialOverride: { headTint: "#f6ebe0", bodyTint: "#5c6472", headRoughness: 0.46 },
    castShadow: true,
  },
  {
    id: "apt-couple-husband",
    archetype: "executive-male",
    roleLabel: "Homeowner",
    pose: "talk",
    position: [-4.05, 0, 1.88],
    rotationY: 2.52,
    heightM: 1.78,
    phaseOffset: 1.6,
    materialOverride: { headTint: "#f4e8dc", bodyTint: "#4d596b", headRoughness: 0.47 },
    castShadow: true,
  },
  {
    id: "apt-couple-wife",
    archetype: "executive-female",
    roleLabel: "Homeowner",
    pose: "idle",
    position: [-3.52, 0, 2.18],
    rotationY: 2.86,
    heightM: 1.66,
    phaseOffset: 2.9,
    materialOverride: { headTint: "#fbf2ea", bodyTint: "#eae2d4", headRoughness: 0.46 },
    castShadow: true,
  },
  {
    id: "apt-kitchen-resident",
    archetype: "resident-female",
    roleLabel: "Resident",
    pose: "idle",
    position: [-3.35, 0, -2.05],
    rotationY: -2.28,
    heightM: 1.66,
    phaseOffset: 4.1,
    materialOverride: { headTint: "#faf0e7", bodyTint: "#ebe3d6", headRoughness: 0.46 },
    castShadow: true,
  },
  {
    id: "apt-balcony-visitor",
    archetype: "visitor-male-shirt",
    roleLabel: "Guest",
    pose: "idle",
    position: [-1.45, 0, 6.72],
    rotationY: -1.18,
    heightM: 1.76,
    phaseOffset: 5.4,
    materialOverride: { headTint: "#f6ebe0", bodyTint: "#edf1f5", headRoughness: 0.47 },
    castShadow: true,
  },
];
