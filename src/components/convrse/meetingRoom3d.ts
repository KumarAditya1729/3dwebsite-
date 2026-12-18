import * as THREE from "three";
import { getSurfaceTextureSet } from "@/components/three/proceduralTextures";
import type { HumanActorSpec } from "@/data/humans";
import {
  createHumanCharacter,
  preloadHumanArchetypes,
  type HumanCharacterInstance,
} from "@/lib/humanCharacterEngine";
import {
  createPhotorealisticDevelopment,
  createRealisticTreesGroup,
  mergeStaticMeshesByMaterial,
} from "./architecturalKit3d";
import { isMobileDevice } from "@/lib/performanceEngine";
import type { InteriorLightingMood } from "./realArchitecture3d";

export type MeetingRoomCameraId =
  | "overview"
  | "table"
  | "presentation"
  | "glazing"
  | "details";

export interface MeetingRoomCameraPreset {
  id: MeetingRoomCameraId;
  label: string;
  description: string;
  /** Offset relative to [0, 0, zMeeting] */
  camOffset: [number, number, number];
  targetOffset: [number, number, number];
}

export const MEETING_ROOM_CAMERAS: MeetingRoomCameraPreset[] = [
  {
    id: "overview",
    label: "Overview",
    description: "Wide executive boardroom establishing composition",
    camOffset: [4.25, 2.05, 4.45],
    targetOffset: [-0.35, 1.25, -0.85],
  },
  {
    id: "table",
    label: "Executive Table",
    description: "Walnut & Emperador marble table with integrated smart conferencing",
    camOffset: [2.15, 1.55, 2.45],
    targetOffset: [-0.15, 0.82, -0.25],
  },
  {
    id: "presentation",
    label: "Presentation Wall",
    description: "8K architectural display, video bar & walnut acoustic feature wall",
    camOffset: [0.25, 1.68, 2.1],
    targetOffset: [0.0, 1.72, -4.45],
  },
  {
    id: "glazing",
    label: "Glazing & Door",
    description: "Floor-to-ceiling skyline glazing, acoustic walls & walnut doorway",
    camOffset: [-3.35, 1.72, 3.05],
    targetOffset: [3.2, 1.38, -1.2],
  },
  {
    id: "details",
    label: "Material Study",
    description: "Walnut credenza, ceramic craft, bronze hardware & stone finishes",
    camOffset: [2.25, 1.42, 1.25],
    targetOffset: [5.55, 1.02, -0.65],
  },
];

export interface MeetingRoomSlide {
  index: number;
  title: string;
  subtitle: string;
  kicker: string;
  metrics: [string, string, string];
}

export const MEETING_ROOM_SLIDES: MeetingRoomSlide[] = [
  {
    index: 0,
    kicker: "INCREDOO ARCHITECTS · BOARDROOM PRESENTATION 01",
    title: "SKYLINE RESIDENCES — ARCHITECTURAL ELEVATION & TOWER MASSING",
    subtitle: "50-Storey Structural Core · Double-Height Travertine Podium · Cantilevered Sky Decks",
    metrics: ["14–50 FLOORS", "4 CORNERS PER PLATE", "GREEN BUILDING GOLD"],
  },
  {
    index: 1,
    kicker: "INCREDOO INTERIORS · MATERIAL & FLOOR PLATE STUDY 02",
    title: "4 BHK CORNER SKY DECK — SPATIAL FINISHES & MEP INTEGRATION",
    subtitle: "Wide-Plank European Oak · Calacatta Veined Marble · Acoustic Stepped Ceilings",
    metrics: ["2,340 SQ.FT.", "3.4M CLEAR HEIGHT", "LOW-IRON DOUBLE GLAZING"],
  },
  {
    index: 2,
    kicker: "INCREDOO XR STUDIO · LIVE TELEPRESENCE & DESIGN REVIEW 03",
    title: "ACTIVE CLIENT CONSULTATION — JABALPUR & GLOBAL STUDIO SYNC",
    subtitle: "Real-Time 3D Walkthrough · Interactive Sunlight Calibration · Smart Room Controls",
    metrics: ["8K DISPLAY WALL", "BEAMFORMING AUDIO", "DUSK · DAY · NIGHT"],
  },
];

export interface MeetingRoomHandles {
  group: THREE.Group;
  zMeeting: number;
  interactiveDisplayMesh: THREE.Mesh;
  interactiveTablePanelMesh: THREE.Mesh;
  getMoodLighting: () => {
    keyColor: THREE.Color;
    keyIntensity: number;
    credenzaIntensity: number;
    washIntensity: number;
    skyColor: THREE.Color;
    skyIntensity: number;
  };
  nextSlide: () => number;
  getSlideIndex: () => number;
  toggleConferenceActive: () => boolean;
  isConferenceActive: () => boolean;
  setMood: (mood: InteriorLightingMood) => void;
  update: (
    elapsedSec: number,
    dt: number,
    reducedMotion: boolean,
    cameraPos?: THREE.Vector3,
  ) => void;
  dispose: () => void;
}

/**
 * Builds an ergonomic multi-part leather & brushed-aluminum executive conference chair:
 * 5-star die-cast base + caster wheels at y=0, gas cylinder, cantilevered armrests,
 * contoured waterfall seat cushion at y=0.47m, and lumbar-curved high backrest.
 */
function createExecutiveConferenceChair(
  leatherMat: THREE.Material,
  aluminumMat: THREE.Material,
  walnutMat: THREE.Material,
): THREE.Group {
  const chair = new THREE.Group();

  // 5-star aluminum base + caster wheels grounded flush on y=0
  const wheelGeo = new THREE.CylinderGeometry(0.028, 0.028, 0.024, 12);
  const spokeGeo = new THREE.BoxGeometry(0.036, 0.024, 0.28);
  for (let i = 0; i < 5; i++) {
    const angle = (i / 5) * Math.PI * 2;
    const arm = new THREE.Mesh(spokeGeo, aluminumMat);
    arm.position.set(Math.sin(angle) * 0.14, 0.055, Math.cos(angle) * 0.14);
    arm.rotation.y = angle;
    arm.castShadow = true;
    chair.add(arm);

    const wheel = new THREE.Mesh(wheelGeo, leatherMat);
    wheel.rotation.z = Math.PI / 2;
    wheel.rotation.y = angle;
    wheel.position.set(Math.sin(angle) * 0.26, 0.028, Math.cos(angle) * 0.26);
    chair.add(wheel);
  }

  // Central hydraulic column & hub
  const column = new THREE.Mesh(
    new THREE.CylinderGeometry(0.032, 0.038, 0.36, 14),
    aluminumMat,
  );
  column.position.y = 0.24;
  column.castShadow = true;
  chair.add(column);

  // Under-seat aluminum tilt mechanism cradle
  const underBox = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.05, 0.32), aluminumMat);
  underBox.position.y = 0.42;
  chair.add(underBox);

  // Contoured leather seat cushion (top surface ~0.485m matching seated thighs)
  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.075, 0.5), leatherMat);
  seat.position.set(0, 0.455, 0.02);
  seat.castShadow = true;
  seat.receiveShadow = true;
  chair.add(seat);

  // Waterfall front thigh roll
  const frontRoll = new THREE.Mesh(
    new THREE.CylinderGeometry(0.038, 0.038, 0.52, 14),
    leatherMat,
  );
  frontRoll.rotation.z = Math.PI / 2;
  frontRoll.position.set(0, 0.45, 0.265);
  chair.add(frontRoll);

  // Contoured lumbar & upper backrest + walnut rear shell accent
  const lowerBack = new THREE.Mesh(new THREE.BoxGeometry(0.49, 0.36, 0.075), leatherMat);
  lowerBack.position.set(0, 0.67, -0.22);
  lowerBack.rotation.x = -0.1;
  lowerBack.castShadow = true;
  chair.add(lowerBack);

  const upperBack = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.32, 0.07), leatherMat);
  upperBack.position.set(0, 0.96, -0.255);
  upperBack.rotation.x = -0.06;
  upperBack.castShadow = true;
  chair.add(upperBack);

  const walnutShell = new THREE.Mesh(new THREE.BoxGeometry(0.47, 0.62, 0.02), walnutMat);
  walnutShell.position.set(0, 0.81, -0.275);
  walnutShell.rotation.x = -0.08;
  chair.add(walnutShell);

  // Brushed aluminum armrest uprights + padded leather arm pads
  [-0.275, 0.275].forEach((ax) => {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.22, 0.045), aluminumMat);
    post.position.set(ax, 0.55, 0.0);
    chair.add(post);

    const armPad = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.035, 0.32), leatherMat);
    armPad.position.set(ax, 0.665, 0.04);
    armPad.castShadow = true;
    chair.add(armPad);
  });

  if (isMobileDevice()) {
    chair.traverse((o) => {
      if (o instanceof THREE.Mesh) o.castShadow = false;
    });
  }
  mergeStaticMeshesByMaterial(chair, true);
  return chair;
}

function drawPresentationSlide(
  canvas: HTMLCanvasElement,
  slide: MeetingRoomSlide,
  conferenceActive: boolean,
  elevationImage: HTMLImageElement | null,
) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const W = canvas.width;
  const H = canvas.height;
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, "#0b1018");
  bg.addColorStop(0.55, "#111926");
  bg.addColorStop(1, "#090d14");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Subtle architectural header bar
  ctx.strokeStyle = "rgba(200, 164, 110, 0.55)";
  ctx.lineWidth = 4;
  ctx.strokeRect(28, 28, W - 56, H - 56);

  ctx.fillStyle = "#c8a46e";
  ctx.font = "600 28px Manrope, Arial, sans-serif";
  ctx.textAlign = "left";
  ctx.fillText(slide.kicker, 74, 96);

  // Conference status pill top-right
  ctx.fillStyle = conferenceActive ? "rgba(62, 184, 128, 0.2)" : "rgba(200, 164, 110, 0.16)";
  ctx.fillRect(W - 430, 56, 356, 52);
  ctx.strokeStyle = conferenceActive ? "#4ad991" : "#c8a46e";
  ctx.lineWidth = 2;
  ctx.strokeRect(W - 430, 56, 356, 52);
  ctx.fillStyle = conferenceActive ? "#8ef2be" : "#e9d4b0";
  ctx.font = "600 22px Manrope, Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(
    conferenceActive ? "● LIVE CONFERENCING ACTIVE" : "SLIDE DECK · CLICK SCREEN NEXT",
    W - 252,
    90,
  );

  // Architectural visual frame on left side of display
  const imgX = 74;
  const imgY = 148;
  const imgW = 940;
  const imgH = 660;
  ctx.fillStyle = "#161f2d";
  ctx.fillRect(imgX, imgY, imgW, imgH);
  if (elevationImage && elevationImage.complete && elevationImage.naturalWidth > 0) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(imgX, imgY, imgW, imgH);
    ctx.clip();
    const scale = Math.max(imgW / elevationImage.width, imgH / elevationImage.height);
    const dw = elevationImage.width * scale;
    const dh = elevationImage.height * scale;
    ctx.drawImage(
      elevationImage,
      imgX + (imgW - dw) * 0.5,
      imgY + (imgH - dh) * 0.5,
      dw,
      dh,
    );
    ctx.restore();
  }
  ctx.strokeStyle = "rgba(255,255,255,0.18)";
  ctx.lineWidth = 2;
  ctx.strokeRect(imgX, imgY, imgW, imgH);

  // Right-hand executive specification & metrics column
  const rx = 1070;
  ctx.textAlign = "left";
  ctx.fillStyle = "#f4efe6";
  ctx.font = "600 44px Manrope, Arial, sans-serif";
  const words = slide.title.split(" ");
  let line = "";
  let ly = 210;
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > 890) {
      ctx.fillText(line, rx, ly);
      ly += 56;
      line = w;
    } else {
      line = test;
    }
  }
  if (line) {
    ctx.fillText(line, rx, ly);
    ly += 56;
  }

  ctx.fillStyle = "#b8c7d8";
  ctx.font = "400 28px Manrope, Arial, sans-serif";
  ctx.fillText(slide.subtitle, rx, ly + 22);

  // Metric cards
  slide.metrics.forEach((metric, mIdx) => {
    const my = 470 + mIdx * 108;
    ctx.fillStyle = "rgba(255,255,255,0.04)";
    ctx.fillRect(rx, my, 870, 84);
    ctx.strokeStyle = "rgba(200, 164, 110, 0.32)";
    ctx.strokeRect(rx, my, 870, 84);
    ctx.fillStyle = "#e6cfa4";
    ctx.font = "600 30px Manrope, Arial, sans-serif";
    ctx.fillText(metric, rx + 32, my + 52);
  });
}

function drawTouchController(
  canvas: HTMLCanvasElement,
  mood: InteriorLightingMood,
  slideIdx: number,
  conferenceActive: boolean,
) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.fillStyle = "#0e131b";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.strokeStyle = "#c8a46e";
  ctx.lineWidth = 4;
  ctx.strokeRect(6, 6, canvas.width - 12, canvas.height - 12);

  ctx.fillStyle = "#c8a46e";
  ctx.font = "600 24px Manrope, Arial, sans-serif";
  ctx.fillText("BOARDROOM CONTROL", 26, 48);

  ctx.fillStyle = "#eef2f7";
  ctx.font = "500 28px Manrope, Arial, sans-serif";
  ctx.fillText(`LIGHTING: ${mood.toUpperCase()}`, 26, 108);
  ctx.fillText(`SLIDE: 0${slideIdx + 1} / 03`, 26, 152);

  ctx.fillStyle = conferenceActive ? "#4ad991" : "#c8a46e";
  ctx.font = "600 24px Manrope, Arial, sans-serif";
  ctx.fillText(conferenceActive ? "MIC ARRAY: LIVE" : "MIC ARRAY: STANDBY", 26, 208);
}

/**
 * Builds the dedicated Executive Meeting Room / Boardroom experience at [0, 0, zMeeting].
 * Includes walnut & Emperador marble conference table, 8 multi-part executive leather chairs,
 * 2 calmly seated business executives at real human scale, interactive 8K presentation wall,
 * touchscreen table controller, coffered acoustic ceiling, floor-to-ceiling skyline glazing,
 * walnut credenza sideboard, and properly constructed walnut architectural door.
 */
export function buildExecutiveMeetingRoom(
  zMeeting: number,
  stoneMap: THREE.Texture,
  timberMap: THREE.Texture,
  concreteMap: THREE.Texture,
  marbleMap: THREE.Texture,
  loadModelSafe: (url: string) => Promise<THREE.Group | null>,
  fitToHeight: (obj: THREE.Object3D, h: number) => THREE.Group,
): MeetingRoomHandles {
  const group = new THREE.Group();
  group.name = "executive-meeting-room";
  group.position.set(0, 0, zMeeting);

  const mobile = isMobileDevice();
  const ownedTextures: THREE.Texture[] = [];
  const boardroomActors: HumanCharacterInstance[] = [];

  // Local lighting state (applied onto shared scene lights when camera is in Boardroom, or fallback local lights)
  const moodLightState = {
    keyColor: new THREE.Color("#ffdfb8"),
    keyIntensity: 16,
    credenzaIntensity: 9,
    washIntensity: 10,
    skyColor: new THREE.Color("#ffd19c"),
    skyIntensity: 18,
  };

  // ── PBR Materials ──────────────────────────────────────────────────────────
  const oakPlanks = getSurfaceTextureSet("woodPlank", 4, 4);
  const floorOakMat = new THREE.MeshStandardMaterial({
    map: oakPlanks.map,
    bumpMap: oakPlanks.bumpMap,
    bumpScale: 0.016,
    color: "#886446",
    roughness: 0.44,
    metalness: 0.04,
  });

  const slatePerimeterMat = new THREE.MeshStandardMaterial({
    map: stoneMap,
    color: "#363b42",
    roughness: 0.48,
    metalness: 0.06,
  });

  const walnutMat = new THREE.MeshStandardMaterial({
    map: timberMap,
    color: "#60422b",
    roughness: 0.4,
    metalness: 0.05,
  });

  const emperadorMarbleMat = new THREE.MeshStandardMaterial({
    map: marbleMap,
    color: "#2c2826",
    roughness: 0.24,
    metalness: 0.06,
  });

  const acousticFeltMat = new THREE.MeshStandardMaterial({
    color: "#262b33",
    roughness: 0.92,
    metalness: 0.02,
  });

  const warmPlasterMat = new THREE.MeshStandardMaterial({
    map: stoneMap,
    color: "#cfc8bc",
    roughness: 0.76,
    metalness: 0.02,
  });

  const bronzeMetalMat = new THREE.MeshStandardMaterial({
    color: "#8f7148",
    roughness: 0.28,
    metalness: 0.86,
  });

  const anodizedAlumMat = new THREE.MeshStandardMaterial({
    color: "#222730",
    roughness: 0.3,
    metalness: 0.82,
  });

  const leatherEspressoMat = new THREE.MeshStandardMaterial({
    color: "#2a2320",
    roughness: 0.42,
    metalness: 0.05,
  });

  const glassCurtainMat = new THREE.MeshPhysicalMaterial({
    color: "#98bad0",
    roughness: 0.05,
    metalness: 0.1,
    reflectivity: 0.88,
    transparent: true,
    opacity: 0.3,
  });

  const linearCoveMat = new THREE.MeshBasicMaterial({ color: "#ffe1b0" });

  // ── Architectural Floor, Border & Conference Rug ───────────────────────────
  const outerSlateSlab = new THREE.Mesh(
    new THREE.BoxGeometry(12.6, 0.14, 9.8),
    slatePerimeterMat,
  );
  outerSlateSlab.position.y = -0.07;
  outerSlateSlab.receiveShadow = true;
  group.add(outerSlateSlab);

  const timberFloorField = new THREE.Mesh(
    new THREE.BoxGeometry(10.8, 0.02, 8.2),
    floorOakMat,
  );
  timberFloorField.position.y = 0.005;
  timberFloorField.receiveShadow = true;
  group.add(timberFloorField);

  const conferenceRug = new THREE.Mesh(
    new THREE.BoxGeometry(4.4, 0.018, 6.2),
    new THREE.MeshStandardMaterial({ color: "#2d3138", roughness: 0.94, metalness: 0.0 }),
  );
  conferenceRug.position.set(0, 0.016, -0.2);
  conferenceRug.receiveShadow = true;
  group.add(conferenceRug);

  // ── Walls, Fluted Acoustic Slats, Doorway & Exterior Glazing ───────────────
  // Front Presentation Feature Wall (z = -4.75)
  const frontWall = new THREE.Mesh(new THREE.BoxGeometry(12.4, 4.1, 0.3), warmPlasterMat);
  frontWall.position.set(0, 2.05, -4.75);
  frontWall.receiveShadow = true;
  group.add(frontWall);

  const presentationBacking = new THREE.Mesh(
    new THREE.BoxGeometry(6.8, 3.85, 0.08),
    acousticFeltMat,
  );
  presentationBacking.position.set(0, 1.95, -4.58);
  group.add(presentationBacking);

  // Fluted walnut architectural wings flanking the 8K presentation display
  for (let i = 0; i < 12; i++) {
    const slatL = new THREE.Mesh(new THREE.BoxGeometry(0.06, 3.85, 0.07), walnutMat);
    slatL.position.set(-5.6 + i * 0.16, 1.95, -4.56);
    slatL.castShadow = true;
    group.add(slatL);

    const slatR = slatL.clone();
    slatR.position.x = 3.84 + i * 0.16;
    group.add(slatR);
  }

  // Rear Entrance Wall (behind establishing camera z = +4.95, framing door/perimeter)
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(12.4, 4.1, 0.28), warmPlasterMat);
  backWall.position.set(0, 2.05, 4.95);
  group.add(backWall);

  // Right Acoustic & Credenza Wall (x = +6.05) with architectural Walnut Doorway
  const rightWallMain = new THREE.Mesh(new THREE.BoxGeometry(0.28, 4.1, 6.8), warmPlasterMat);
  rightWallMain.position.set(6.05, 2.05, -1.25);
  rightWallMain.receiveShadow = true;
  group.add(rightWallMain);

  const rightWallEnd = new THREE.Mesh(new THREE.BoxGeometry(0.28, 4.1, 1.45), warmPlasterMat);
  rightWallEnd.position.set(6.05, 2.05, 4.25);
  group.add(rightWallEnd);

  const rightDoorLintel = new THREE.Mesh(new THREE.BoxGeometry(0.28, 1.5, 1.4), warmPlasterMat);
  rightDoorLintel.position.set(6.05, 3.35, 2.84);
  group.add(rightDoorLintel);

  // Acoustic fabric wall ribs along Right Credenza Backdrop
  for (let i = 0; i < 16; i++) {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(0.05, 3.85, 0.08), walnutMat);
    slat.position.set(5.89, 1.95, -3.55 + i * 0.34);
    slat.castShadow = true;
    group.add(slat);
  }

  // Properly Constructed Executive Walnut Entrance Door + Jamb Frame + Lever Handle (at x=5.95, z=2.84)
  const doorFrameJambA = new THREE.Mesh(new THREE.BoxGeometry(0.34, 2.58, 0.08), walnutMat);
  doorFrameJambA.position.set(6.02, 1.29, 2.18);
  group.add(doorFrameJambA);
  const doorFrameJambB = doorFrameJambA.clone();
  doorFrameJambB.position.z = 3.5;
  group.add(doorFrameJambB);
  const doorFrameTop = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.09, 1.4), walnutMat);
  doorFrameTop.position.set(6.02, 2.56, 2.84);
  group.add(doorFrameTop);

  const executiveDoorLeaf = new THREE.Mesh(new THREE.BoxGeometry(0.06, 2.48, 1.22), walnutMat);
  executiveDoorLeaf.position.set(5.96, 1.25, 2.84);
  executiveDoorLeaf.castShadow = true;
  group.add(executiveDoorLeaf);

  const doorKickplate = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.16, 1.22), bronzeMetalMat);
  doorKickplate.position.set(5.96, 0.09, 2.84);
  group.add(doorKickplate);

  const doorHandle = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.028, 0.15), bronzeMetalMat);
  doorHandle.position.set(5.89, 1.04, 2.34);
  group.add(doorHandle);

  // Skirting Baseboards along solid walls
  [
    { x: 0, z: -4.56, w: 12.0, d: 0.04 },
    { x: 5.89, z: -1.2, w: 0.04, d: 6.7 },
  ].forEach((sk) => {
    const skirt = new THREE.Mesh(new THREE.BoxGeometry(sk.w, 0.12, sk.d), walnutMat);
    skirt.position.set(sk.x, 0.06, sk.z);
    group.add(skirt);
  });

  // Left Floor-to-Ceiling Architectural Bronze-Mullioned Glass Curtain Wall (x = -5.95)
  [-4.4, -2.0, 0.4, 2.8, 4.6].forEach((mz) => {
    const mullion = new THREE.Mesh(new THREE.BoxGeometry(0.14, 4.05, 0.11), anodizedAlumMat);
    mullion.position.set(-5.95, 2.02, mz);
    mullion.castShadow = true;
    group.add(mullion);
  });
  const curtainGlassWall = new THREE.Mesh(
    new THREE.BoxGeometry(0.035, 3.92, 9.1),
    glassCurtainMat,
  );
  curtainGlassWall.position.set(-5.95, 2.0, 0.1);
  group.add(curtainGlassWall);

  // Exterior Concrete/Glass Towers & Multi-Branch Trees visible outside Left Window
  const extTower1 = createPhotorealisticDevelopment(
    2.6,
    2.4,
    28,
    concreteMap,
    stoneMap,
    timberMap,
    "#dcd4c7",
  );
  extTower1.position.set(-14.5, -2.2, -3.5);
  extTower1.rotation.y = 0.25;
  group.add(extTower1);

  const extTower2 = createPhotorealisticDevelopment(
    2.4,
    2.2,
    22,
    concreteMap,
    stoneMap,
    timberMap,
    "#d4ccbe",
  );
  extTower2.position.set(-13.8, -2.2, 4.5);
  extTower2.rotation.y = -0.18;
  group.add(extTower2);

  const exteriorTrees = createRealisticTreesGroup(
    [
      { x: -8.6, y: -0.2, z: -2.0, scale: 1.5 },
      { x: -8.8, y: -0.2, z: 2.2, scale: 1.65 },
    ],
    timberMap,
  );
  group.add(exteriorTrees);

  // ── Coffered Acoustic Ceiling, Linear Pendant & Flush Ceiling Speakers ─────
  const upperCeiling = new THREE.Mesh(
    new THREE.BoxGeometry(12.6, 0.18, 9.8),
    new THREE.MeshStandardMaterial({ color: "#ccc5ba", roughness: 0.72 }),
  );
  upperCeiling.position.y = 4.05;
  group.add(upperCeiling);

  // Perimeter dropped gypsum coffer ring leaving recessed central lighting cove
  [
    { x: -4.85, z: 0.1, w: 2.4, d: 9.6 },
    { x: 4.85, z: 0.1, w: 2.4, d: 9.6 },
    { x: 0, z: -3.75, w: 7.4, d: 2.0 },
    { x: 0, z: 3.95, w: 7.4, d: 2.0 },
  ].forEach((cf) => {
    const soffit = new THREE.Mesh(new THREE.BoxGeometry(cf.w, 0.18, cf.d), warmPlasterMat);
    soffit.position.set(cf.x, 3.88, cf.z);
    group.add(soffit);
  });

  // Warm recessed cove glow lines inside coffer reveal
  [
    { x: -3.62, z: 0.1, w: 0.04, d: 5.7 },
    { x: 3.62, z: 0.1, w: 0.04, d: 5.7 },
    { x: 0, z: -2.72, w: 7.25, d: 0.04 },
    { x: 0, z: 2.92, w: 7.25, d: 0.04 },
  ].forEach((cv) => {
    const cove = new THREE.Mesh(new THREE.BoxGeometry(cv.w, 0.03, cv.d), linearCoveMat);
    cove.position.set(cv.x, 3.92, cv.z);
    group.add(cove);
  });

  // Suspended Minimalist Bronze Architectural Linear Chandelier over Table
  const pendantBar = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.055, 3.6), bronzeMetalMat);
  pendantBar.position.set(0, 3.12, -0.2);
  pendantBar.castShadow = true;
  group.add(pendantBar);

  const pendantDiffuser = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.015, 3.48), linearCoveMat);
  pendantDiffuser.position.set(0, 3.09, -0.2);
  group.add(pendantDiffuser);

  [-1.35, 1.35].forEach((rz) => {
    const rod = new THREE.Mesh(
      new THREE.CylinderGeometry(0.01, 0.01, 0.92, 8),
      anodizedAlumMat,
    );
    rod.position.set(0, 3.58, -0.2 + rz);
    group.add(rod);
  });

  // 4 Flush Ceiling Acoustic Speakers & Dark Downlight Bezels
  const speakerRingGeo = new THREE.CylinderGeometry(0.16, 0.16, 0.02, 20);
  const speakerGrilleGeo = new THREE.CylinderGeometry(0.135, 0.135, 0.024, 20);
  [
    [-2.4, -2.1],
    [2.4, -2.1],
    [-2.4, 1.8],
    [2.4, 1.8],
  ].forEach(([sx, sz]) => {
    const rim = new THREE.Mesh(speakerRingGeo, anodizedAlumMat);
    rim.position.set(sx, 3.95, sz);
    group.add(rim);
    const grille = new THREE.Mesh(speakerGrilleGeo, acousticFeltMat);
    grille.position.set(sx, 3.946, sz);
    group.add(grille);
  });

  // ── Executive Walnut & Emperador Marble Conference Table (4.6m × 1.68m × 0.76m) ──
  const tableGroup = new THREE.Group();
  tableGroup.position.set(0, 0, -0.25);

  const tableTopWalnut = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.055, 4.6), walnutMat);
  tableTopWalnut.position.y = 0.745;
  tableTopWalnut.castShadow = true;
  tableTopWalnut.receiveShadow = true;
  tableGroup.add(tableTopWalnut);

  // Flush Emperador marble center technology spine inlay
  const marbleSpine = new THREE.Mesh(
    new THREE.BoxGeometry(0.56, 0.06, 4.1),
    emperadorMarbleMat,
  );
  marbleSpine.position.y = 0.747;
  marbleSpine.receiveShadow = true;
  tableGroup.add(marbleSpine);

  // Chamfered bronze under-bevel apron rail
  const apron = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.04, 4.36), bronzeMetalMat);
  apron.position.y = 0.705;
  tableGroup.add(apron);

  // Dual Sculptural Fluted Pedestal Piers with concealed floor cable raceways
  [-1.32, 1.32].forEach((pz) => {
    const pierCore = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 0.69, 20), anodizedAlumMat);
    pierCore.position.set(0, 0.355, pz);
    pierCore.castShadow = true;
    pierCore.receiveShadow = true;
    tableGroup.add(pierCore);

    const pierRing = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.38, 0.03, 20), bronzeMetalMat);
    pierRing.position.set(0, 0.025, pz);
    tableGroup.add(pierRing);
  });

  // Integrated Smart Tech along Center Spine: 3 Brushed Power Boxes, 2 Wireless Chargers, 2 Conference Mics
  [-1.35, 0.0, 1.35].forEach((gz) => {
    const grommet = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.014, 0.14), anodizedAlumMat);
    grommet.position.set(0, 0.78, gz);
    tableGroup.add(grommet);
  });

  [-0.7, 0.7].forEach((mz) => {
    // Boundary conference microphone puck + emerald active LED
    const micBase = new THREE.Mesh(
      new THREE.CylinderGeometry(0.065, 0.075, 0.018, 18),
      anodizedAlumMat,
    );
    micBase.position.set(0, 0.785, mz);
    tableGroup.add(micBase);

    const micLed = new THREE.Mesh(
      new THREE.CylinderGeometry(0.012, 0.012, 0.02, 12),
      new THREE.MeshBasicMaterial({ color: "#4ad991" }),
    );
    micLed.position.set(0, 0.788, mz);
    tableGroup.add(micLed);

    // Wireless charging pad beside edge
    const charger = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.008, 0.16), leatherEspressoMat);
    charger.position.set(0.56, 0.778, mz * 1.1);
    tableGroup.add(charger);
  });

  // Angled Touchscreen Room Control Panel near head of table
  const touchStand = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.09, 0.14), anodizedAlumMat);
  touchStand.position.set(0.45, 0.81, 1.55);
  touchStand.rotation.set(-0.45, -0.35, 0);
  tableGroup.add(touchStand);

  const touchCanvas = document.createElement("canvas");
  touchCanvas.width = mobile ? 256 : 512;
  touchCanvas.height = mobile ? 140 : 280;
  if (mobile) {
    const tCtx = touchCanvas.getContext("2d");
    tCtx?.scale(0.5, 0.5);
  }
  drawTouchController(touchCanvas, "dusk", 0, true);
  const touchTex = new THREE.CanvasTexture(touchCanvas);
  touchTex.colorSpace = THREE.SRGBColorSpace;
  ownedTextures.push(touchTex);

  const touchScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.21, 0.12),
    new THREE.MeshBasicMaterial({ map: touchTex }),
  );
  touchScreen.position.set(0.43, 0.84, 1.58);
  touchScreen.rotation.set(-0.85, -0.35, 0);
  touchScreen.name = "meeting-table-touchpanel";
  touchScreen.userData.noMerge = true;
  tableGroup.add(touchScreen);

  // Executive Leather Desk Blotters + Ceramic Water Carafe & Glass Tumblers
  [-1.05, 0.05, 1.15].forEach((bz) => {
    const padL = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.006, 0.48), leatherEspressoMat);
    padL.position.set(-0.62, 0.775, bz);
    tableGroup.add(padL);

    const padR = padL.clone();
    padR.position.x = 0.62;
    tableGroup.add(padR);
  });

  group.add(tableGroup);

  // ── 8 Ergonomic Executive Leather Conference Chairs Around the Table ───────
  // 3 along Left side (-X), 3 along Right side (+X), 1 at Head (-Z), 1 at Foot (+Z)
  const chairPositions: { x: number; z: number; ry: number }[] = [
    { x: -1.16, z: -1.35, ry: Math.PI / 2 },
    { x: -1.16, z: -0.25, ry: Math.PI / 2 },
    { x: -1.16, z: 0.85, ry: Math.PI / 2 },
    { x: 1.16, z: -1.35, ry: -Math.PI / 2 },
    { x: 1.16, z: -0.25, ry: -Math.PI / 2 },
    { x: 1.16, z: 0.85, ry: -Math.PI / 2 },
    { x: 0.0, z: -2.92, ry: 0 },
    { x: 0.0, z: 2.42, ry: Math.PI },
  ];
  chairPositions.forEach((cp) => {
    const chair = createExecutiveConferenceChair(
      leatherEspressoMat,
      anodizedAlumMat,
      walnutMat,
    );
    chair.position.set(cp.x, 0.02, cp.z);
    chair.rotation.y = cp.ry;
    group.add(chair);
  });

  // ── Two Photorealistic Calm Seated Professionals on Far Left / Far Right ──
  // Carefully seated on chairs 1 & 4 (away from foreground opening camera!) at true 1.68m / 1.78m scale
  const actorSpecs: HumanActorSpec[] = [
    {
      id: "boardroom-exec-female",
      archetype: "executive-female",
      roleLabel: "Senior Director",
      pose: "sit",
      position: [-1.14, 0.02, -1.35],
      rotationY: Math.PI / 2,
      heightM: 1.68,
      seatedYOffset: 0.02,
      phaseOffset: 0.5,
      materialOverride: { headTint: "#ebd0b9" },
      castShadow: true,
    },
    {
      id: "boardroom-exec-male",
      archetype: "architect-male-indian",
      roleLabel: "Principal Architect",
      pose: "sit",
      position: [1.14, 0.02, -1.35],
      rotationY: -Math.PI / 2,
      heightM: 1.78,
      seatedYOffset: 0.02,
      phaseOffset: 2.1,
      castShadow: true,
    },
  ];
  preloadHumanArchetypes(actorSpecs);
  for (const spec of actorSpecs) {
    const inst = createHumanCharacter(spec);
    inst.root.userData.noMerge = true;
    boardroomActors.push(inst);
    group.add(inst.root);
  }

  // ── 8K Wall-Mounted Presentation Display + Integrated Video Conferencing Bar ─
  const screenBezel = new THREE.Mesh(
    new THREE.BoxGeometry(4.28, 2.26, 0.07),
    anodizedAlumMat,
  );
  screenBezel.position.set(0, 1.98, -4.52);
  screenBezel.castShadow = !mobile;
  group.add(screenBezel);

  const presCanvas = document.createElement("canvas");
  presCanvas.width = mobile ? 1024 : 2048;
  presCanvas.height = mobile ? 512 : 1024;
  if (mobile) {
    const pCtx = presCanvas.getContext("2d");
    pCtx?.scale(0.5, 0.5);
  }
  let activeSlideIdx = 0;
  let conferenceActive = true;

  const presTex = new THREE.CanvasTexture(presCanvas);
  presTex.colorSpace = THREE.SRGBColorSpace;
  presTex.anisotropy = mobile ? 2 : 4;
  ownedTextures.push(presTex);

  const elevationImg = new Image();
  elevationImg.crossOrigin = "anonymous";
  elevationImg.src = "/images/projects/opalz-danube-properties.jpg";
  elevationImg.onload = () => {
    const pCtx = presCanvas.getContext("2d");
    if (pCtx && mobile) {
      pCtx.setTransform(0.5, 0, 0, 0.5, 0, 0);
    }
    drawPresentationSlide(presCanvas, MEETING_ROOM_SLIDES[activeSlideIdx], conferenceActive, elevationImg);
    presTex.needsUpdate = true;
  };
  drawPresentationSlide(presCanvas, MEETING_ROOM_SLIDES[activeSlideIdx], conferenceActive, elevationImg);

  const presentationScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(4.14, 2.12),
    new THREE.MeshBasicMaterial({ map: presTex }),
  );
  presentationScreen.position.set(0, 1.98, -4.48);
  presentationScreen.name = "meeting-presentation-display";
  presentationScreen.userData.noMerge = true;
  group.add(presentationScreen);

  // Integrated 4K Telepresence Camera & Beamforming Soundbar mounted below screen
  const camBar = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.1, 0.11), anodizedAlumMat);
  camBar.position.set(0, 0.78, -4.48);
  group.add(camBar);

  const camLens = new THREE.Mesh(
    new THREE.CylinderGeometry(0.026, 0.026, 0.04, 14),
    new THREE.MeshStandardMaterial({ color: "#10141c", metalness: 0.9, roughness: 0.1 }),
  );
  camLens.rotation.x = Math.PI / 2;
  camLens.position.set(0, 0.78, -4.42);
  group.add(camLens);

  // ── Executive Credenza Sideboard along Right Wall + Architectural Decor ────
  const credenzaBody = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.84, 3.6), walnutMat);
  credenzaBody.position.set(5.58, 0.44, -0.8);
  credenzaBody.castShadow = true;
  credenzaBody.receiveShadow = true;
  group.add(credenzaBody);

  const credenzaTop = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.045, 3.64), emperadorMarbleMat);
  credenzaTop.position.set(5.57, 0.875, -0.8);
  credenzaTop.castShadow = true;
  group.add(credenzaTop);

  // Material sample swatches tray on credenza
  const swatchTray = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.025, 0.56), bronzeMetalMat);
  swatchTray.position.set(5.55, 0.91, -0.2);
  group.add(swatchTray);

  // Poly Haven 1K Ceramic Vase & Foliage Planter decorating Boardroom Credenza & Window Corner
  if (!mobile) {
    loadModelSafe("/models/ceramic_vase_01/ceramic_vase_01_1k.gltf").then((gltf) => {
      if (!gltf) return;
      const vase = fitToHeight(gltf, 0.34);
      vase.position.set(5.56, 0.9, -1.65);
      group.add(vase);
    });
  }

  loadModelSafe("/models/calathea_orbifolia_01/calathea_orbifolia_01_1k.gltf").then((gltf) => {
    if (!gltf) return;
    const planter = new THREE.Mesh(
      new THREE.CylinderGeometry(0.28, 0.22, 0.52, 16),
      new THREE.MeshStandardMaterial({ map: stoneMap, color: "#41444a", roughness: 0.7 }),
    );
    planter.position.set(-5.15, 0.27, -3.75);
    planter.castShadow = !mobile;
    group.add(planter);

    const pickedClump = (gltf.children.find((c) => c.name.includes("01_b")) ?? gltf.children[0] ?? gltf).clone(true);
    pickedClump.position.set(0, 0, 0);
    pickedClump.rotation.set(0, 0, 0);
    pickedClump.scale.set(1, 1, 1);
    const plant = fitToHeight(pickedClump, 0.6);
    plant.position.set(-5.15, 0.5, -3.75);
    group.add(plant);
  });

  if (mobile) {
    group.traverse((o) => {
      if (o instanceof THREE.Mesh) o.castShadow = false;
    });
  }
  mergeStaticMeshesByMaterial(group, true);

  let currentMood: InteriorLightingMood = "dusk";

  const redrawSlides = () => {
    const pCtx = presCanvas.getContext("2d");
    if (pCtx && mobile) {
      pCtx.setTransform(0.5, 0, 0, 0.5, 0, 0);
    }
    drawPresentationSlide(presCanvas, MEETING_ROOM_SLIDES[activeSlideIdx], conferenceActive, elevationImg);
    presTex.needsUpdate = true;

    const tCtx = touchCanvas.getContext("2d");
    if (tCtx && mobile) {
      tCtx.setTransform(0.5, 0, 0, 0.5, 0, 0);
    }
    drawTouchController(touchCanvas, currentMood, activeSlideIdx, conferenceActive);
    touchTex.needsUpdate = true;
  };

  return {
    group,
    zMeeting,
    interactiveDisplayMesh: presentationScreen,
    interactiveTablePanelMesh: touchScreen,
    getMoodLighting() {
      return moodLightState;
    },
    nextSlide() {
      activeSlideIdx = (activeSlideIdx + 1) % MEETING_ROOM_SLIDES.length;
      redrawSlides();
      return activeSlideIdx;
    },
    getSlideIndex() {
      return activeSlideIdx;
    },
    toggleConferenceActive() {
      conferenceActive = !conferenceActive;
      redrawSlides();
      return conferenceActive;
    },
    isConferenceActive() {
      return conferenceActive;
    },
    setMood(mood: InteriorLightingMood) {
      currentMood = mood;
      if (mood === "day") {
        moodLightState.keyColor.set("#fff7eb");
        moodLightState.keyIntensity = 10.5;
        moodLightState.credenzaIntensity = 6.0;
        moodLightState.washIntensity = 8.0;
        moodLightState.skyColor.set("#eef6ff");
        moodLightState.skyIntensity = 32;
      } else if (mood === "night") {
        moodLightState.keyColor.set("#ffbf78");
        moodLightState.keyIntensity = 18.0;
        moodLightState.credenzaIntensity = 11.5;
        moodLightState.washIntensity = 12.0;
        moodLightState.skyColor.set("#364d6d");
        moodLightState.skyIntensity = 6.5;
      } else {
        // Dusk golden hour
        moodLightState.keyColor.set("#ffdfb8");
        moodLightState.keyIntensity = 16.0;
        moodLightState.credenzaIntensity = 9.0;
        moodLightState.washIntensity = 10.0;
        moodLightState.skyColor.set("#ffd19c");
        moodLightState.skyIntensity = 18.0;
      }
      redrawSlides();
    },
    update(elapsedSec, dt, reducedMotion, cameraPos) {
      for (const actor of boardroomActors) {
        actor.update(elapsedSec, dt, reducedMotion, cameraPos);
      }
    },
    dispose() {
      for (const actor of boardroomActors) {
        actor.dispose();
        group.remove(actor.root);
      }
      ownedTextures.forEach((t) => t.dispose());
    },
  };
}
