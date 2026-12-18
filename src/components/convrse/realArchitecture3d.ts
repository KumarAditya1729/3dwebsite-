"use client";

import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { HDRLoader } from "three/examples/jsm/loaders/HDRLoader.js";
import {
  getProceduralMaterialMaps,
  getSurfaceTextureSet,
} from "@/components/three/proceduralTextures";
import { downscaleTextureIfLarger } from "@/lib/architecturalMaterials";
import { isMobileDevice } from "@/lib/performanceEngine";
import { buildExperienceHumanRoster } from "@/data/humans";
import { preloadHumanArchetypes } from "@/lib/humanCharacterEngine";
import {
  createDetailedVilla,
  createNeighbourhoodEnvironment,
  createPhotorealisticDevelopment,
  createRealisticTreesGroup,
  createStructuralCutawayTower,
  mergeStaticMeshesByMaterial,
} from "./architecturalKit3d";
import { createHumanCrowd, type HumanCrowdController } from "./humanActors3d";
import { buildPhotorealisticInteriorSuite } from "./interiorSuite3d";
import {
  buildExecutiveMeetingRoom,
  type MeetingRoomHandles,
} from "./meetingRoom3d";
import {
  buildExperienceWorldNavigation,
  type ExperienceWorldNavigation,
} from "@/lib/worldColliders";

const gltfLoader = new GLTFLoader();
const hdrLoader = new HDRLoader();
const textureLoader = new THREE.TextureLoader();

const gltfCache = new Map<string, Promise<THREE.Group | null>>();
const rawHdrCache = new Map<string, Promise<THREE.DataTexture | null>>();
const rendererPmremCache = new WeakMap<THREE.WebGLRenderer, Map<string, Promise<THREE.Texture | null>>>();

let activeGltfLoads = 0;
const gltfLoadQueue: (() => void)[] = [];
function acquireGltfSlot(): Promise<void> {
  const limit = isMobileDevice() ? 2 : 5;
  if (activeGltfLoads < limit) {
    activeGltfLoads++;
    return Promise.resolve();
  }
  return new Promise((resolve) => {
    gltfLoadQueue.push(() => {
      activeGltfLoads++;
      resolve();
    });
  });
}
function releaseGltfSlot(): void {
  activeGltfLoads = Math.max(0, activeGltfLoads - 1);
  const next = gltfLoadQueue.shift();
  if (next) next();
}

export function loadModelSafe(url: string): Promise<THREE.Group | null> {
  const existing = gltfCache.get(url);
  if (existing) return existing;
  const promise = (async (): Promise<THREE.Group | null> => {
    await acquireGltfSlot();
    try {
      const gltf = await gltfLoader.loadAsync(url);
      const mobile = isMobileDevice();
      const colorCap = mobile ? 512 : 1024;
      const utilCap = mobile ? 256 : 512;

      gltf.scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.userData.sharedAsset = true;
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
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
              if (m.metalnessMap) downscaleTextureIfLarger(m.metalnessMap, utilCap);
              if (m.aoMap) downscaleTextureIfLarger(m.aoMap, utilCap);
            }
          }
        }
      });
      return gltf.scene;
    } catch {
      return null;
    } finally {
      releaseGltfSlot();
    }
  })();
  gltfCache.set(url, promise);
  return promise;
}

function loadRawHdr(url: string): Promise<THREE.DataTexture | null> {
  const existing = rawHdrCache.get(url);
  if (existing) return existing;
  const promise = hdrLoader.loadAsync(url).catch(() => null);
  rawHdrCache.set(url, promise);
  return promise;
}

export function loadHdrEnv(
  renderer: THREE.WebGLRenderer,
  url = "/hdr/modern_evening_street_1k.hdr",
): Promise<THREE.Texture | null> {
  let perRenderer = rendererPmremCache.get(renderer);
  if (!perRenderer) {
    perRenderer = new Map();
    rendererPmremCache.set(renderer, perRenderer);
  }
  const existing = perRenderer.get(url);
  if (existing) return existing;

  const promise = loadRawHdr(url).then((hdr) => {
    if (!hdr) return null;
    try {
      const pmrem = new THREE.PMREMGenerator(renderer);
      pmrem.compileEquirectangularShader();
      const envTex = pmrem.fromEquirectangular(hdr).texture;
      pmrem.dispose();
      return envTex;
    } catch {
      return null;
    }
  });
  perRenderer.set(url, promise);
  return promise;
}

function fitToHeight(obj: THREE.Object3D, targetHeight: number): THREE.Group {
  const wrapper = new THREE.Group();
  const clone = obj.clone(true);
  const mobile = isMobileDevice();
  const box = new THREE.Box3().setFromObject(clone);
  const size = new THREE.Vector3();
  const center = new THREE.Vector3();
  box.getSize(size);
  box.getCenter(center);

  const scale = size.y > 0.001 ? targetHeight / size.y : 1;
  clone.scale.setScalar(scale);
  clone.position.set(-center.x * scale, -box.min.y * scale, -center.z * scale);
  clone.traverse((child) => {
    if (child instanceof THREE.Mesh) {
      child.castShadow = !mobile;
      child.receiveShadow = true;
      child.userData.sharedAsset = true;
      if (child.material) {
        const mats = Array.isArray(child.material) ? child.material : [child.material];
        mats.forEach((m) => {
          if ("envMapIntensity" in m) {
            (m as THREE.MeshStandardMaterial).envMapIntensity = 0.88;
          }
        });
      }
    }
  });
  wrapper.add(clone);
  return wrapper;
}

function fitSinglePlantClump(obj: THREE.Object3D, targetHeight: number, index = 0): THREE.Group {
  const tallNodes: { node: THREE.Object3D; h: number }[] = [];
  const tmpBox = new THREE.Box3();
  const tmpSize = new THREE.Vector3();
  for (const child of obj.children) {
    tmpBox.setFromObject(child);
    tmpBox.getSize(tmpSize);
    if (tmpSize.y > 0.2 && tmpSize.x < 1.2 && tmpSize.z < 1.2) {
      tallNodes.push({ node: child, h: tmpSize.y });
    }
  }
  tallNodes.sort((a, b) => b.h - a.h);
  const picked = tallNodes[index % Math.max(1, tallNodes.length)]?.node ?? obj.children[1] ?? obj;
  const normalized = picked.clone(true);
  normalized.position.set(0, 0, 0);
  normalized.rotation.set(0, 0, 0);
  normalized.scale.set(1, 1, 1);
  return fitToHeight(normalized, targetHeight);
}

export interface MultiFloorTowerController {
  group: THREE.Group;
  setActiveFloor: (floorNum: number | null) => void;
  update: (dt: number) => void;
}

export type HomeShowcaseZoneId = "overview" | "living" | "dining" | "kitchen" | "bedroom";
export type InteriorLightingMood = "dusk" | "day" | "night";

export interface HomeZonePreset {
  id: HomeShowcaseZoneId;
  label: string;
  spec: string;
  /** Offset relative to [0, 0, zInterior] */
  camOffset: [number, number, number];
  targetOffset: [number, number, number];
}

export const HOME_SHOWCASE_ZONES: HomeZonePreset[] = [
  {
    id: "overview",
    label: "Full Home",
    spec: "Open-plan residence · Living, Dining, Kitchen, Bedroom & Skyline Terrace",
    camOffset: [3.8, 2.25, 4.65],
    targetOffset: [-0.8, 1.35, -0.6],
  },
  {
    id: "living",
    label: "Living & TV + AC",
    spec: "Leather sofa, walnut TV cabinet, 4K OLED console, Split AC & marble wall",
    camOffset: [-0.3, 1.75, 2.9],
    targetOffset: [-6.4, 1.5, 0.45],
  },
  {
    id: "dining",
    label: "Dining & Lights",
    spec: "Solid-wood 6-seater dining table, upholstered chairs & brass globe pendant",
    camOffset: [-1.4, 1.85, 4.7],
    targetOffset: [1.6, 1.15, 2.35],
  },
  {
    id: "kitchen",
    label: "Kitchen & Fridge",
    spec: "Brushed steel refrigerator, quartz island bar, induction hob & chimney hood",
    camOffset: [1.9, 1.78, 3.6],
    targetOffset: [6.1, 1.25, 0.3],
  },
  {
    id: "bedroom",
    label: "Bedroom & Doors",
    spec: "Walnut architrave door, king suite, fluted wardrobe & skyline sliding glass",
    camOffset: [0.35, 1.8, -0.5],
    targetOffset: [1.3, 1.25, -4.1],
  },
];

export interface FlatOption {
  unitSuffix: string;
  type: string;
  areaSqFt: number;
  facing: string;
  accentColor: string;
}

export const TOWER_FLATS: FlatOption[] = [
  { unitSuffix: "01", type: "3 BHK Residence", areaSqFt: 1720, facing: "Park Facing · East", accentColor: "#ffdca8" },
  { unitSuffix: "02", type: "4 BHK Corner Sky Deck", areaSqFt: 2340, facing: "Corner Park & City", accentColor: "#ffe4c2" },
  { unitSuffix: "03", type: "3 BHK Courtyard", areaSqFt: 1810, facing: "Central Court · West", accentColor: "#ffd4a8" },
  { unitSuffix: "04", type: "4 BHK Signature Suite", areaSqFt: 2480, facing: "Skyline Panorama", accentColor: "#f3e2c7" },
];

export interface ExperienceWorldHandles {
  cutawayTower: MultiFloorTowerController;
  neighbourhoodGroup: THREE.Group;
  modelPlinthGroup: THREE.Group;
  humanCrowd: HumanCrowdController;
  navigation: ExperienceWorldNavigation;
  zInterior: number;
  zMeeting: number;
  meetingRoom: MeetingRoomHandles | null;
  setSuiteBedroomDoorOpen: (open: boolean) => void;
  setInteriorLightingMood: (mood: InteriorLightingMood) => void;
  setSelectedFlat: (floorNum: number, flatSuffix: string) => void;
  update: (
    elapsedSec: number,
    dt: number,
    reducedMotion: boolean,
    cameraPos?: THREE.Vector3,
  ) => void;
  dispose: () => void;
}

function makePlaqueTexture(eyebrow: string, title: string, subtitle: string): THREE.CanvasTexture {
  const mobile = isMobileDevice();
  const c = document.createElement("canvas");
  c.width = mobile ? 512 : 1024;
  c.height = mobile ? 128 : 256;
  const ctx = c.getContext("2d");
  if (ctx) {
    if (mobile) ctx.scale(0.5, 0.5);
    ctx.fillStyle = "#10141c";
    ctx.fillRect(0, 0, 1024, 256);
    ctx.strokeStyle = "#c8a46e";
    ctx.lineWidth = 6;
    ctx.strokeRect(10, 10, 1004, 236);
    ctx.textAlign = "center";
    ctx.fillStyle = "#c8a46e";
    ctx.font = "600 28px Manrope, Arial, sans-serif";
    ctx.fillText(eyebrow, 512, 72);
    ctx.fillStyle = "#f4efe6";
    ctx.font = "700 54px Manrope, Arial, sans-serif";
    ctx.fillText(title, 512, 148);
    ctx.fillStyle = "#d3c6b2";
    ctx.font = "400 30px Manrope, Arial, sans-serif";
    ctx.fillText(subtitle, 512, 206);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Builds the photorealistic architectural world powering both the 6-stage Experience Centre
 * and the 9-chapter Scroll Walkthrough:
 * - Calibrated dual-HDRI atmosphere (Dusk evening street / PureSky Daylight) + PCFSoftShadowMap
 * - Enclosed travertine & timber-baffled Experience Gallery Hall (no sci-fi wireframe grid)
 * - Reception, Brand Wall, Architectural Screening AV Room, 14-Floor Structural Cutaway Model,
 *   full urban Neighbourhood streetscape, and Poly Haven / PBR furnished Home Interior Suite.
 */
export function buildRealExperienceWorld(
  scene: THREE.Scene,
  renderer: THREE.WebGLRenderer,
  variant: "intro" | "scroll",
): ExperienceWorldHandles {
  const mobile = isMobileDevice();
  let disposed = false;

  // Prioritize Reception humans before queuing background HDRI & heavy architecture assets
  preloadHumanArchetypes(
    buildExperienceHumanRoster(variant).filter((r) => r.id.startsWith("rec-")),
  );

  // Calibrated PBR tone mapping & mobile-friendly shadow mapping
  renderer.shadowMap.enabled = !mobile;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;

  scene.background = new THREE.Color("#161d29");
  scene.fog = new THREE.FogExp2("#161d29", 0.0045);

  const loadedEnvs: THREE.Texture[] = [];
  let galleryEnv: THREE.Texture | null = null;
  let duskEnv: THREE.Texture | null = null;
  let dayEnv: THREE.Texture | null = null;
  let dayEnvRequested = false;

  loadHdrEnv(renderer, "/hdr/glasshouse_interior_1k.hdr").then((env) => {
    if (disposed || !env) return;
    galleryEnv = env;
    loadedEnvs.push(env);
    scene.environment = env;
    scene.environmentIntensity = 1.05;
  });

  loadHdrEnv(renderer, "/hdr/modern_evening_street_1k.hdr").then((env) => {
    if (disposed || !env) return;
    duskEnv = env;
    loadedEnvs.push(env);
    if (!galleryEnv) {
      scene.environment = env;
      scene.environmentIntensity = 0.95;
    }
  });

  const ensureDayEnvLoaded = () => {
    if (dayEnvRequested) return;
    dayEnvRequested = true;
    loadHdrEnv(renderer, "/hdr/kloofendal_48d_partly_cloudy_puresky_1k.hdr").then((env) => {
      if (disposed || !env) return;
      dayEnv = env;
      loadedEnvs.push(env);
    });
  };
  if (!mobile) {
    ensureDayEnvLoaded();
  }

  // Balanced natural architectural daylight + warm lobby key fill
  const hemi = new THREE.HemisphereLight("#f2f6fc", "#54493f", 1.18);
  scene.add(hemi);

  const sunKey = new THREE.DirectionalLight("#fff6e8", 2.45);
  sunKey.position.set(18, 26, 26);
  sunKey.castShadow = !mobile;
  sunKey.shadow.mapSize.set(512, 512);
  sunKey.shadow.radius = 1;
  sunKey.shadow.camera.near = 2;
  sunKey.shadow.camera.far = 140;
  sunKey.shadow.camera.left = -45;
  sunKey.shadow.camera.right = 45;
  sunKey.shadow.camera.top = 45;
  sunKey.shadow.camera.bottom = -45;
  sunKey.shadow.bias = -0.0005;
  sunKey.shadow.normalBias = 0.025;
  scene.add(sunKey);

  if (!mobile) {
    const rimFill = new THREE.DirectionalLight("#dbe8f6", 0.95);
    rimFill.position.set(-18, 12, -20);
    scene.add(rimFill);
  }

  // Fixed-count roaming zone lighting rig (avoids 16-light fragment shaders & shader recompiles)
  const zoneLightA = new THREE.PointLight("#ffe2ba", 16, 20, 2);
  const zoneLightB = new THREE.PointLight("#ffe2b8", 18, 22, 2);
  const zoneLightC = new THREE.PointLight("#ffe6c4", 22, 28, 1.8);
  const zoneSpot = new THREE.SpotLight("#d9ebff", 0, 20, Math.PI / 3.0, 0.55, 2);
  scene.add(zoneLightA, zoneLightB, zoneLightC, zoneSpot, zoneSpot.target);

  // Subtle responsive atmospheric sky dome
  const skyUniforms = {
    uHorizon: { value: new THREE.Color("#4f647a") },
    uMid: { value: new THREE.Color("#293b4f") },
    uZenith: { value: new THREE.Color("#131c28") },
  };
  const skyGeo = new THREE.SphereGeometry(210, 32, 20);
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: skyUniforms,
    vertexShader: `
      varying vec3 vPos;
      void main() {
        vPos = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec3 uHorizon;
      uniform vec3 uMid;
      uniform vec3 uZenith;
      varying vec3 vPos;
      void main() {
        float h = clamp((vPos.y + 12.0) / 115.0, 0.0, 1.0);
        vec3 col = mix(uHorizon, uMid, smoothstep(0.0, 0.35, h));
        col = mix(col, uZenith, smoothstep(0.35, 1.0, h));
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  const skyDome = new THREE.Mesh(skyGeo, skyMat);
  scene.add(skyDome);

  // PBR texture sets shared cleanly across the world
  const stoneMaps = getProceduralMaterialMaps("stone");
  const concreteMaps = getProceduralMaterialMaps("concrete");
  const marbleMaps = getProceduralMaterialMaps("marble");
  const timberMaps = getProceduralMaterialMaps("timber");

  const galleryStone = getSurfaceTextureSet("paver", 24, 38);
  const galleryFloorMat = new THREE.MeshStandardMaterial({
    map: galleryStone.map,
    bumpMap: galleryStone.bumpMap,
    bumpScale: 0.014,
    color: "#3e4249",
    roughness: 0.62,
    metalness: 0.06,
  });

  // Grounded stone gallery floor slab (zero wireframe GridHelper!)
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(160, 230), galleryFloorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, 0, -45);
  floor.receiveShadow = true;
  scene.add(floor);

  const zReception = variant === "intro" ? 6 : 10;
  const zBrand = variant === "intro" ? -3.2 : -2;
  const zAv = variant === "intro" ? -20 : -38;
  const zModel = variant === "intro" ? -38.5 : -51;
  const zLocation = variant === "intro" ? -54.5 : -19;
  const zFacade = variant === "intro" ? -54.5 : -66;
  const zInterior = variant === "intro" ? -74 : -95;
  const zMeeting = -134;
  const locCenterX = variant === "intro" ? -6.8 : 0;

  // Group static gallery shell so static frames/slats merge cleanly and cull off-zone
  const galleryGroup = new THREE.Group();
  galleryGroup.name = "exhibition-gallery-hall";
  scene.add(galleryGroup);
  const galleryStaticGroup = new THREE.Group();
  galleryGroup.add(galleryStaticGroup);

  // Enclosed Architectural Exhibition Gallery Portal Frames, Timber Soffit Ribs & Side Plinths
  const steelMat = new THREE.MeshStandardMaterial({
    color: "#1b2028",
    roughness: 0.36,
    metalness: 0.72,
  });
  const galleryWallMat = new THREE.MeshStandardMaterial({
    map: stoneMaps.map,
    color: "#22262e",
    roughness: 0.84,
    metalness: 0.03,
  });
  const timberRibMat = new THREE.MeshStandardMaterial({
    map: timberMaps.map,
    color: "#6b4d34",
    roughness: 0.56,
  });
  const coveMat = new THREE.MeshBasicMaterial({ color: "#ffe1b5" });

  // Outer perimeter architectural exhibition walls closing the side horizons naturally (only up to interior terrace start)
  const hallEndZ = variant === "intro" ? -59 : -82;
  const hallStartZ = 18;
  const hallLen = hallStartZ - hallEndZ;
  const hallCenterZ = (hallStartZ + hallEndZ) / 2;

  const rightGalleryWall = new THREE.Mesh(
    new THREE.BoxGeometry(0.4, 6.2, hallLen),
    galleryWallMat,
  );
  rightGalleryWall.position.set(11.6, 3.1, hallCenterZ);
  rightGalleryWall.receiveShadow = true;
  galleryStaticGroup.add(rightGalleryWall);

  const leftGalleryWall = new THREE.Mesh(
    new THREE.BoxGeometry(0.4, 6.2, hallLen),
    galleryWallMat,
  );
  leftGalleryWall.position.set(-14.6, 3.1, hallCenterZ);
  leftGalleryWall.receiveShadow = true;
  galleryStaticGroup.add(leftGalleryWall);

  for (let z = 16; z >= -58; z -= 8.5) {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(17.6, 0.24, 0.32), steelMat);
    beam.position.set(-1.5, 6.0, z);
    beam.castShadow = !mobile;
    galleryStaticGroup.add(beam);

    const timberBaffle = new THREE.Mesh(new THREE.BoxGeometry(12.2, 0.12, 0.18), timberRibMat);
    timberBaffle.position.set(-1.5, 5.82, z);
    galleryStaticGroup.add(timberBaffle);

    const cove = new THREE.Mesh(new THREE.BoxGeometry(10.8, 0.03, 0.06), coveMat);
    cove.position.set(-1.5, 5.74, z);
    galleryStaticGroup.add(cove);

    const colL = new THREE.Mesh(new THREE.BoxGeometry(0.34, 6.0, 0.38), steelMat);
    colL.position.set(-10.2, 3.0, z);
    colL.castShadow = !mobile;
    galleryStaticGroup.add(colL);

    const colR = colL.clone();
    colR.position.x = 7.2;
    galleryStaticGroup.add(colR);
  }

  // ── 01 RECEPTION LOBBY (Travertine Wall, Marble Desk, Poly Haven Lounge Seating) ──
  zoneLightA.position.set(0, 4.4, zReception + 1.8);
  zoneLightB.position.set(variant === "intro" ? -2.2 : -2.6, 4.1, zBrand);
  zoneLightC.position.set(locCenterX, 8.2, zLocation);

  const recDesk = new THREE.Mesh(
    new THREE.BoxGeometry(4.8, 1.08, 1.25),
    new THREE.MeshStandardMaterial({
      map: marbleMaps.map,
      roughness: 0.28,
      metalness: 0.08,
      color: "#ded8cc",
    }),
  );
  recDesk.position.set(0, 0.54, zReception);
  recDesk.castShadow = !mobile;
  recDesk.receiveShadow = true;
  galleryStaticGroup.add(recDesk);

  // Brass desk reveal skirting
  const recDeskTrim = new THREE.Mesh(
    new THREE.BoxGeometry(4.82, 0.1, 1.27),
    new THREE.MeshStandardMaterial({ color: "#b6925e", roughness: 0.28, metalness: 0.85 }),
  );
  recDeskTrim.position.set(0, 0.05, zReception);
  galleryStaticGroup.add(recDeskTrim);

  const timberBackdrop = new THREE.Mesh(
    new THREE.BoxGeometry(9.6, 4.5, 0.26),
    new THREE.MeshStandardMaterial({
      map: timberMaps.map,
      roughness: 0.48,
      color: "#8f6845",
    }),
  );
  timberBackdrop.position.set(0, 2.25, zReception - 3.0);
  timberBackdrop.castShadow = !mobile;
  timberBackdrop.receiveShadow = true;
  galleryStaticGroup.add(timberBackdrop);

  // Backlit Incredoo Reception Signage
  const signCanvas = document.createElement("canvas");
  signCanvas.width = mobile ? 1024 : 2048;
  signCanvas.height = mobile ? 340 : 680;
  const sCtx = signCanvas.getContext("2d");
  if (sCtx) {
    if (mobile) sCtx.scale(0.5, 0.5);
    const bgGrad = sCtx.createLinearGradient(0, 0, 2048, 680);
    bgGrad.addColorStop(0, "#0b111c");
    bgGrad.addColorStop(0.5, "#111927");
    bgGrad.addColorStop(1, "#090e17");
    sCtx.fillStyle = bgGrad;
    sCtx.fillRect(0, 0, 2048, 680);
    sCtx.strokeStyle = "#c8a46e";
    sCtx.lineWidth = 10;
    sCtx.strokeRect(24, 24, 2000, 632);
    sCtx.textAlign = "center";
    sCtx.fillStyle = "#62d6ff";
    sCtx.font = "600 42px Manrope, Arial, sans-serif";
    sCtx.fillText("EXPERIENCE CENTRE  ·  JABALPUR  ·  INDIA", 1024, 150);
    sCtx.fillStyle = "#f4efe6";
    sCtx.font = "700 186px Manrope, Arial, sans-serif";
    sCtx.fillText("INCREDOO", 1024, 355);
    sCtx.fillStyle = "#e3c594";
    sCtx.font = "500 54px Manrope, Arial, sans-serif";
    sCtx.fillText("ARCHITECTS PRIVATE LIMITED", 1024, 445);
    sCtx.fillStyle = "rgba(227, 197, 148, 0.45)";
    sCtx.fillRect(480, 495, 1088, 3);
    sCtx.fillStyle = "#c8d9ea";
    sCtx.font = "400 38px Manrope, Arial, sans-serif";
    sCtx.fillText("360° ARCHITECTURE  ·  INTERIORS  ·  XR VISUALIZATION", 1024, 570);
  }
  const signTex = new THREE.CanvasTexture(signCanvas);
  signTex.colorSpace = THREE.SRGBColorSpace;
  signTex.anisotropy = mobile ? 2 : 4;

  const signBackplate = new THREE.Mesh(
    new THREE.BoxGeometry(5.6, 1.88, 0.08),
    new THREE.MeshStandardMaterial({ color: "#c8a46e", roughness: 0.25, metalness: 0.85 }),
  );
  signBackplate.position.set(0, 2.75, zReception - 2.86);
  galleryStaticGroup.add(signBackplate);

  const signFace = new THREE.Mesh(
    new THREE.PlaneGeometry(5.46, 1.76),
    new THREE.MeshBasicMaterial({ map: signTex }),
  );
  signFace.position.set(0, 2.75, zReception - 2.81);
  galleryGroup.add(signFace);

  loadModelSafe("/models/dining_chair_02/dining_chair_02_1k.gltf").then((gltf) => {
    if (disposed || !gltf) return;
    const recChair = fitToHeight(gltf, 0.98);
    recChair.position.set(0, 0, zReception - 1.05);
    galleryGroup.add(recChair);
  });

  // Poly Haven Armchair + Planter waiting area flanking Reception
  loadModelSafe("/models/ArmChair_01/ArmChair_01_1k.gltf").then((gltf) => {
    if (disposed || !gltf) return;
    const chair = fitToHeight(gltf, 0.88);
    chair.position.set(3.55, 0, zReception + 1.35);
    chair.rotation.y = -0.85;
    galleryGroup.add(chair);
  });
  loadModelSafe("/models/calathea_orbifolia_01/calathea_orbifolia_01_1k.gltf").then((gltf) => {
    if (disposed || !gltf) return;
    [
      [-2.95, zReception - 0.5, 0],
      [2.95, zReception - 0.5, 1],
    ].forEach(([px, pz, clumpIdx]) => {
      const planter = new THREE.Mesh(
        new THREE.CylinderGeometry(0.28, 0.22, 0.56, 16),
        new THREE.MeshStandardMaterial({ map: stoneMaps.map, color: "#cfc6b6", roughness: 0.65 }),
      );
      planter.position.set(px, 0.28, pz);
      planter.castShadow = !mobile;
      galleryGroup.add(planter);

      const foliage = fitSinglePlantClump(gltf, 0.58, clumpIdx);
      foliage.position.set(px, 0.52, pz);
      galleryGroup.add(foliage);
    });
  });

  const deskMonitor = new THREE.Mesh(
    new THREE.BoxGeometry(0.56, 0.34, 0.03),
    new THREE.MeshStandardMaterial({ color: "#12161e", roughness: 0.2, metalness: 0.8 }),
  );
  deskMonitor.position.set(0.55, 1.26, zReception - 0.15);
  deskMonitor.rotation.y = -0.22;
  galleryStaticGroup.add(deskMonitor);

  const deskStand = new THREE.Mesh(
    new THREE.BoxGeometry(0.08, 0.14, 0.06),
    new THREE.MeshStandardMaterial({ color: "#8b93a0", metalness: 0.8, roughness: 0.25 }),
  );
  deskStand.position.set(0.55, 1.12, zReception - 0.15);
  galleryStaticGroup.add(deskStand);

  // ── 02 LUXURY GALLERY BRAND WALL ──────────────────────────────────────────
  const brandWall = new THREE.Mesh(
    new THREE.BoxGeometry(0.36, 4.6, 9.8),
    new THREE.MeshStandardMaterial({ color: "#151922", roughness: 0.55, metalness: 0.18 }),
  );
  brandWall.position.set(-5.8, 2.3, zBrand);
  brandWall.castShadow = !mobile;
  brandWall.receiveShadow = true;
  galleryStaticGroup.add(brandWall);

  const slatMat = new THREE.MeshStandardMaterial({
    map: timberMaps.map,
    color: "#805a39",
    roughness: 0.48,
  });
  for (let i = 0; i < 8; i++) {
    const slatL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 4.3, 0.08), slatMat);
    slatL.position.set(-5.6, 2.3, zBrand - 4.65 + i * 0.14);
    galleryStaticGroup.add(slatL);
    const slatR = slatL.clone();
    slatR.position.z = zBrand + 3.65 + i * 0.14;
    galleryStaticGroup.add(slatR);
  }

  const galleryHeaderTex = makePlaqueTexture(
    "INCREDOO ARCHITECTS STUDIO",
    "SELECTED ARCHITECTURAL WORKS",
    "RESIDENTIAL  ·  HIGH-RISE  ·  HOSPITALITY",
  );
  const galleryHeader = new THREE.Mesh(
    new THREE.PlaneGeometry(4.2, 0.72),
    new THREE.MeshBasicMaterial({ map: galleryHeaderTex }),
  );
  galleryHeader.rotation.y = Math.PI / 2;
  galleryHeader.position.set(-5.6, 3.85, zBrand);
  galleryGroup.add(galleryHeader);

  const frameBrassMat = new THREE.MeshStandardMaterial({
    color: "#c8a46e",
    roughness: 0.24,
    metalness: 0.88,
  });
  const frameDarkMat = new THREE.MeshStandardMaterial({
    color: "#0b0e14",
    roughness: 0.4,
    metalness: 0.45,
  });
  const galleryLampMat = new THREE.MeshBasicMaterial({ color: "#ffe7bd" });

  const brandFrames = [
    {
      img: "/images/concept/hero-pavilion.jpg",
      dz: -2.45,
      eyebrow: "01 · PAVILION STUDY",
      title: "TRAVERTINE WATER COURT",
      sub: "JABALPUR · INDIA",
    },
    {
      img: "/images/projects/opalz-danube-properties.jpg",
      dz: 0.0,
      eyebrow: "02 · HIGH-RISE TOWER",
      title: "OPALZ BY DANUBE",
      sub: "DUBAI · UAE",
    },
    {
      img: "/images/projects/maharaja-mansion.jpg",
      dz: 2.45,
      eyebrow: "03 · LUXURY RESIDENCE",
      title: "MAHARAJA MANSION",
      sub: "NEEMRANA · RAJASTHAN",
    },
  ];
  const extraTextures: THREE.Texture[] = [galleryHeaderTex];

  brandFrames.forEach(({ img, dz, eyebrow, title, sub }) => {
    const outerFrame = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.56, 2.34), frameBrassMat);
    outerFrame.position.set(-5.6, 2.35, zBrand + dz);
    galleryStaticGroup.add(outerFrame);

    const innerMat = new THREE.Mesh(new THREE.BoxGeometry(0.09, 1.46, 2.24), frameDarkMat);
    innerMat.position.set(-5.59, 2.35, zBrand + dz);
    galleryStaticGroup.add(innerMat);

    const tex = textureLoader.load(img, (loaded) => {
      if (mobile) downscaleTextureIfLarger(loaded, 512);
    });
    tex.colorSpace = THREE.SRGBColorSpace;
    extraTextures.push(tex);
    const art = new THREE.Mesh(
      new THREE.PlaneGeometry(2.12, 1.34),
      new THREE.MeshBasicMaterial({ map: tex }),
    );
    art.rotation.y = Math.PI / 2;
    art.position.set(-5.53, 2.35, zBrand + dz);
    galleryGroup.add(art);

    const hood = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.05, 0.95), frameBrassMat);
    hood.position.set(-5.48, 3.24, zBrand + dz);
    galleryStaticGroup.add(hood);
    const bulbStrip = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.02, 0.88), galleryLampMat);
    bulbStrip.position.set(-5.48, 3.21, zBrand + dz);
    galleryStaticGroup.add(bulbStrip);

    const plaqueTex = makePlaqueTexture(eyebrow, title, sub);
    extraTextures.push(plaqueTex);
    const plaque = new THREE.Mesh(
      new THREE.PlaneGeometry(1.52, 0.36),
      new THREE.MeshBasicMaterial({ map: plaqueTex }),
    );
    plaque.rotation.y = Math.PI / 2;
    plaque.position.set(-5.58, 1.28, zBrand + dz);
    galleryGroup.add(plaque);
  });

  // ── 03 NEIGHBOURHOOD & LOCATION (Asphalt Roads, Sidewalks, Residential Blocks & Trees) ──
  const neighbourhoodGroup = createNeighbourhoodEnvironment(
    stoneMaps.map,
    timberMaps.map,
    concreteMaps.map,
    loadModelSafe,
    fitToHeight,
  );
  neighbourhoodGroup.position.set(locCenterX, 0, zLocation);
  scene.add(neighbourhoodGroup);

  // ── 04 ARCHITECTURAL BUILDING & AV SCREENING GALLERY ───────────────────────
  // Walnut acoustic cinema backing wall & bronze trim surrounding AV screen
  const avAcousticWall = new THREE.Mesh(
    new THREE.BoxGeometry(variant === "intro" ? 0.32 : 12.6, 5.2, variant === "intro" ? 10.6 : 0.32),
    galleryWallMat,
  );
  if (variant === "intro") {
    avAcousticWall.position.set(7.45, 2.6, zAv);
  } else {
    avAcousticWall.position.set(0, 2.6, zAv - 3.3);
  }
  avAcousticWall.receiveShadow = true;
  galleryStaticGroup.add(avAcousticWall);

  // Timber acoustic baffle louvers flanking the AV presentation wall
  for (let i = -4; i <= 4; i++) {
    if (Math.abs(i) < 3) continue;
    const rib = new THREE.Mesh(new THREE.BoxGeometry(0.12, 4.8, 0.14), timberRibMat);
    if (variant === "intro") {
      rib.position.set(7.24, 2.5, zAv + i * 1.15);
    } else {
      rib.position.set(i * 1.25, 2.5, zAv - 3.08);
    }
    galleryStaticGroup.add(rib);
  }

  const avTex = textureLoader.load("/images/projects/urban-habitat.jpg", (loaded) => {
    if (mobile) downscaleTextureIfLarger(loaded, 512);
  });
  avTex.colorSpace = THREE.SRGBColorSpace;
  extraTextures.push(avTex);
  const avScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(variant === "intro" ? 8.2 : 10.8, 4.35),
    new THREE.MeshBasicMaterial({ map: avTex }),
  );
  if (variant === "intro") {
    avScreen.position.set(7.24, 2.68, zAv);
    avScreen.rotation.y = -Math.PI / 2;
  } else {
    avScreen.position.set(0, 2.75, zAv - 3.1);
  }
  galleryGroup.add(avScreen);

  const avScreenFrame = new THREE.Mesh(
    new THREE.BoxGeometry(variant === "intro" ? 0.08 : 11.0, 4.5, variant === "intro" ? 8.4 : 0.08),
    frameBrassMat,
  );
  avScreenFrame.position.copy(avScreen.position);
  if (variant === "intro") avScreenFrame.position.x += 0.045;
  else avScreenFrame.position.z += -0.045;
  galleryStaticGroup.add(avScreenFrame);

  // Flanking Photorealistic Concrete Building Model Display & Landscaped Court inside AV Screening Hall
  const avCourtPlinth = new THREE.Mesh(
    new THREE.BoxGeometry(4.2, 0.16, 3.8),
    new THREE.MeshStandardMaterial({ map: stoneMaps.map, color: "#cfc6b6", roughness: 0.72 }),
  );
  avCourtPlinth.position.set(4.2, 0.08, zAv - 4.4);
  avCourtPlinth.receiveShadow = true;
  galleryStaticGroup.add(avCourtPlinth);

  const avTowerSample = createPhotorealisticDevelopment(
    1.55,
    1.45,
    12,
    concreteMaps.map,
    stoneMaps.map,
    timberMaps.map,
    "#dcd4c6",
  );
  avTowerSample.position.set(4.2, 0.16, zAv - 4.4);
  avTowerSample.rotation.y = -0.32;
  galleryGroup.add(avTowerSample);

  const avTrees = createRealisticTreesGroup(
    [
      { x: 4.2 - 1.35, y: 0.16, z: zAv - 3.25, scale: 0.68 },
      { x: 4.2 + 1.35, y: 0.16, z: zAv - 5.25, scale: 0.62 },
    ],
    timberMaps.map,
  );
  galleryGroup.add(avTrees);

  // Screening lounge sofa in AV Bay (Poly Haven sofa_03)
  loadModelSafe("/models/sofa_03/sofa_03_1k.gltf").then((gltf) => {
    if (disposed || !gltf) return;
    const loungeSofa = fitToHeight(gltf, 0.85);
    if (variant === "intro") {
      loungeSofa.position.set(1.6, 0, zAv + 1.4);
      loungeSofa.rotation.y = Math.PI / 2;
    } else {
      loungeSofa.position.set(-1.5, 0, zAv + 2.2);
      loungeSofa.rotation.y = Math.PI;
    }
    galleryGroup.add(loungeSofa);
  });

  // ── 05 SCALE MODEL & STRUCTURAL 14-FLOOR CUTAWAY TOWER ────────────────────
  const modelPlinthGroup = new THREE.Group();
  modelPlinthGroup.position.set(0, 0, zModel);
  galleryGroup.add(modelPlinthGroup);

  const plinth = new THREE.Mesh(
    new THREE.CylinderGeometry(4.55, 4.82, 0.88, mobile ? 36 : 64),
    new THREE.MeshStandardMaterial({
      map: stoneMaps.map,
      color: "#222730",
      roughness: 0.42,
      metalness: 0.3,
    }),
  );
  plinth.position.y = 0.44;
  plinth.castShadow = !mobile;
  plinth.receiveShadow = true;
  modelPlinthGroup.add(plinth);

  const plinthTrim = new THREE.Mesh(
    new THREE.TorusGeometry(4.57, 0.035, 10, mobile ? 40 : 80),
    frameBrassMat,
  );
  plinthTrim.rotation.x = Math.PI / 2;
  plinthTrim.position.y = 0.89;
  modelPlinthGroup.add(plinthTrim);

  // Structural 14-storey Cutaway Tower with continuous RC lift core & guide columns
  const cutawayTower = createStructuralCutawayTower(
    stoneMaps.map,
    concreteMaps.map,
    timberMaps.map,
  );
  cutawayTower.group.position.set(0, 0.9, 0);
  modelPlinthGroup.add(cutawayTower.group);

  // Surrounding real-world brick & limestone residential towers on model table
  [
    { w: 1.15, d: 1.15, f: 13, x: -2.75, z: -0.75, ry: 0.15, tint: "#ebe4d8", style: "limestone" as const },
    { w: 1.2, d: 1.2, f: 15, x: 2.75, z: -0.65, ry: -0.2, tint: "#ecdfd3", style: "brick" as const },
    { w: 1.05, d: 1.05, f: 11, x: -2.15, z: 2.05, ry: 0.4, tint: "#ecdfd3", style: "brick" as const },
    { w: 1.1, d: 1.05, f: 10, x: 2.15, z: 1.95, ry: -0.3, tint: "#ede7dc", style: "limestone" as const },
  ].forEach((b) => {
    const tower = createPhotorealisticDevelopment(
      b.w,
      b.d,
      b.f,
      concreteMaps.map,
      stoneMaps.map,
      timberMaps.map,
      b.tint,
      b.style,
    );
    tower.position.set(b.x, 0.88, b.z);
    tower.rotation.y = b.ry;
    modelPlinthGroup.add(tower);
  });

  const heroVilla = createDetailedVilla(stoneMaps.map, timberMaps.map, concreteMaps.map);
  heroVilla.scale.setScalar(0.92);
  heroVilla.position.set(0.0, 0.88, 2.85);
  modelPlinthGroup.add(heroVilla);

  // ── 06 PHYGITAL ASSEMBLED ARCHITECTURAL RESIDENCE (Scroll chapter) ─────────
  const facadeGroup = new THREE.Group();
  facadeGroup.position.set(0, 0, zFacade);
  galleryGroup.add(facadeGroup);

  if (variant === "scroll") {
    const assembledResidence = createPhotorealisticDevelopment(
      3.6,
      3.2,
      14,
      concreteMaps.map,
      stoneMaps.map,
      timberMaps.map,
      "#e8dfd4",
      "brick",
    );
    assembledResidence.position.set(-1.6, 0, -2.5);
    facadeGroup.add(assembledResidence);

    const sideResidence = createPhotorealisticDevelopment(
      3.2,
      3.0,
      11,
      concreteMaps.map,
      stoneMaps.map,
      timberMaps.map,
      "#ede7dd",
      "limestone",
    );
    sideResidence.position.set(2.8, 0, -3.2);
    sideResidence.rotation.y = -0.18;
    facadeGroup.add(sideResidence);
  }

  // ── 07-09 PHOTOREALISTIC INSIDE FLOOR SUITE ───────────────────────────────
  const applyEnvironmentMood = (mood: InteriorLightingMood) => {
    if (mood === "day") {
      ensureDayEnvLoaded();
      scene.background = new THREE.Color("#9ab6cf");
      scene.fog = new THREE.FogExp2("#b8cce0", 0.0022);
      skyUniforms.uHorizon.value.set("#dce8f3");
      skyUniforms.uMid.value.set("#8bb4db");
      skyUniforms.uZenith.value.set("#4474a8");
      hemi.color.set("#e9f2fc");
      hemi.groundColor.set("#5e5346");
      hemi.intensity = 0.85;
      if (dayEnv) {
        scene.environment = dayEnv;
        scene.environmentIntensity = 0.92;
      }
    } else if (mood === "night") {
      scene.background = new THREE.Color("#0b1019");
      scene.fog = new THREE.FogExp2("#0b1019", 0.0052);
      skyUniforms.uHorizon.value.set("#192233");
      skyUniforms.uMid.value.set("#0c121e");
      skyUniforms.uZenith.value.set("#05070d");
      hemi.color.set("#455873");
      hemi.groundColor.set("#1a1714");
      hemi.intensity = 0.32;
      if (duskEnv) {
        scene.environment = duskEnv;
        scene.environmentIntensity = 0.42;
      }
    } else {
      // dusk twilight golden hour
      scene.background = new THREE.Color("#161d29");
      scene.fog = new THREE.FogExp2("#161d29", 0.0042);
      skyUniforms.uHorizon.value.set("#2f3c52");
      skyUniforms.uMid.value.set("#141c2b");
      skyUniforms.uZenith.value.set("#090d16");
      hemi.color.set("#dbe5f0");
      hemi.groundColor.set("#3a322b");
      hemi.intensity = 0.65;
      if (duskEnv) {
        scene.environment = duskEnv;
        scene.environmentIntensity = 0.95;
      }
    }
  };

  const interiorSuite = buildPhotorealisticInteriorSuite(
    zInterior,
    marbleMaps.map,
    stoneMaps.map,
    timberMaps.map,
    concreteMaps.map,
    textureLoader,
    loadModelSafe,
    fitToHeight,
    makePlaqueTexture,
    sunKey,
    renderer,
    applyEnvironmentMood,
  );
  scene.add(interiorSuite.group);

  // Living Photorealistic Human Crowd across Reception, Gallery, Model, Neighbourhood & Suite
  const navigation = buildExperienceWorldNavigation(variant);
  const humanCrowd = createHumanCrowd(variant, navigation);
  scene.add(humanCrowd.group);

  // Connected Atrium Bridge linking Exhibition Gallery Spine -> Inside Floor Suite Foyer Portal
  const foyerBridgeStartZ = hallEndZ;
  const foyerBridgeEndZ = zInterior + 5.6;
  const foyerBridgeLen = Math.max(2, foyerBridgeStartZ - foyerBridgeEndZ);
  const foyerBridgeMidZ = (foyerBridgeStartZ + foyerBridgeEndZ) / 2;
  const atriumSlab = new THREE.Mesh(
    new THREE.BoxGeometry(4.4, 0.14, foyerBridgeLen),
    new THREE.MeshStandardMaterial({ map: stoneMaps.map, color: "#d7d0c4", roughness: 0.48 }),
  );
  atriumSlab.position.set(-0.5, 0.06, foyerBridgeMidZ);
  atriumSlab.receiveShadow = true;
  galleryStaticGroup.add(atriumSlab);

  const atriumSoffit = new THREE.Mesh(
    new THREE.BoxGeometry(4.8, 0.18, foyerBridgeLen),
    timberRibMat,
  );
  atriumSoffit.position.set(-0.5, 4.25, foyerBridgeMidZ);
  galleryStaticGroup.add(atriumSoffit);

  // Physical Executive Corridor connecting Inside Floor Suite -> Executive Meeting Room Doorway (scroll mode)
  if (variant === "scroll") {
    const corrStartZ = zInterior - 5.6;
    const corrEndZ = zMeeting + 2.84;
    const corrLen = Math.abs(corrStartZ - corrEndZ) + 1.8;
    const corrMidZ = (corrStartZ + corrEndZ) / 2;
    const corrFloor = new THREE.Mesh(
      new THREE.BoxGeometry(2.1, 0.14, corrLen),
      new THREE.MeshStandardMaterial({ map: marbleMaps.map, color: "#dad3c7", roughness: 0.35 }),
    );
    corrFloor.position.set(7.15, 0.04, corrMidZ);
    corrFloor.receiveShadow = true;
    galleryStaticGroup.add(corrFloor);

    const corrOuterWall = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 4.0, corrLen),
      timberRibMat,
    );
    corrOuterWall.position.set(8.2, 2.0, corrMidZ);
    galleryStaticGroup.add(corrOuterWall);

    const corrRoof = new THREE.Mesh(
      new THREE.BoxGeometry(2.2, 0.16, corrLen),
      galleryWallMat,
    );
    corrRoof.position.set(7.15, 4.05, corrMidZ);
    galleryStaticGroup.add(corrRoof);
  }

  mergeStaticMeshesByMaterial(galleryStaticGroup, true);

  // ── 10 DEDICATED EXECUTIVE MEETING ROOM / BOARDROOM (Scroll chapter 09) ──
  const meetingRoom =
    variant === "scroll"
      ? buildExecutiveMeetingRoom(
          zMeeting,
          stoneMaps.map,
          timberMaps.map,
          concreteMaps.map,
          marbleMaps.map,
          loadModelSafe,
          fitToHeight,
        )
      : null;
  if (meetingRoom) {
    scene.add(meetingRoom.group);
  }

  const updateZoneCullingAndLights = (cameraPos?: THREE.Vector3) => {
    const cz = cameraPos?.z ?? (variant === "intro" ? 14.2 : 17.5);

    // Distance-based visibility culling across distant zones
    const inMeeting = Boolean(meetingRoom && cz <= zInterior - 14);
    const inSuite = cz < (variant === "intro" ? -38 : -64) && cz > zMeeting + 14;
    galleryGroup.visible = cz > zInterior - 22;
    floor.visible = cz > zMeeting + 16;
    neighbourhoodGroup.visible = Math.abs(cz - zLocation) < 46;
    interiorSuite.group.visible = inSuite || cz < zModel + 12 && cz > zMeeting + 14;
    if (meetingRoom) {
      meetingRoom.group.visible = cz <= zInterior + 4;
    }

    // Relocate the fixed 3-point + 1-spot lighting rig to the active architectural bay
    if (inMeeting && meetingRoom) {
      const ml = meetingRoom.getMoodLighting();
      zoneLightA.color.copy(ml.keyColor);
      zoneLightA.intensity = ml.keyIntensity;
      zoneLightA.distance = 15;
      zoneLightA.position.set(0, 3.45, zMeeting - 0.2);

      zoneLightB.color.set("#ffd6a1");
      zoneLightB.intensity = ml.credenzaIntensity;
      zoneLightB.distance = 10;
      zoneLightB.position.set(4.5, 3.2, zMeeting - 0.5);

      zoneLightC.color.set("#e8f0f9");
      zoneLightC.intensity = ml.washIntensity;
      zoneLightC.distance = 11;
      zoneLightC.position.set(0, 3.3, zMeeting - 3.2);

      zoneSpot.color.copy(ml.skyColor);
      zoneSpot.intensity = ml.skyIntensity;
      zoneSpot.position.set(-7.6, 3.2, zMeeting + 0.4);
      zoneSpot.target.position.set(0.8, 0.75, zMeeting - 0.3);
      zoneSpot.target.updateMatrixWorld();
    } else if (cz <= (variant === "intro" ? -58 : -74)) {
      const il = interiorSuite.getMoodLighting();
      zoneLightA.color.copy(il.livingColor);
      zoneLightA.intensity = il.livingIntensity;
      zoneLightA.distance = 16;
      zoneLightA.position.set(-2.4, 3.65, zInterior + 1.0);

      zoneLightB.color.set("#fff0d8");
      zoneLightB.intensity = il.kitchenIntensity;
      zoneLightB.distance = 13;
      zoneLightB.position.set(5.2, 3.6, zInterior + 0.8);

      zoneLightC.color.set("#ffd6a3");
      zoneLightC.intensity = il.bedroomIntensity;
      zoneLightC.distance = 12;
      zoneLightC.position.set(1.4, 3.5, zInterior - 3.7);

      zoneSpot.color.copy(il.windowColor);
      zoneSpot.intensity = il.windowIntensity;
      zoneSpot.position.set(-1.5, 3.1, zInterior - 6.2);
      zoneSpot.target.position.set(-1.0, 0.6, zInterior + 1.8);
      zoneSpot.target.updateMatrixWorld();
    } else if (cz > -2) {
      // Portrait-calibrated Reception studio key & soft front fill
      zoneLightA.color.set("#ffefd8");
      zoneLightA.intensity = 24;
      zoneLightA.distance = 24;
      zoneLightA.position.set(2.4, 3.2, zReception + 4.8);

      zoneLightB.color.set("#eaf1fa");
      zoneLightB.intensity = 15;
      zoneLightB.distance = 22;
      zoneLightB.position.set(-4.4, 2.9, zReception + 3.2);

      zoneLightC.color.set("#ffe6c4");
      zoneLightC.intensity = 20;
      zoneLightC.distance = 26;
      zoneLightC.position.set(0, 6.2, zBrand);

      zoneSpot.intensity = 0;
    } else {
      zoneLightA.color.set("#ffe2ba");
      zoneLightA.intensity = 16;
      zoneLightA.distance = 20;
      zoneLightA.position.set(0, 4.4, zReception + 1.8);

      zoneLightB.color.set("#ffe2b8");
      zoneLightB.intensity = 18;
      zoneLightB.distance = 22;
      if (cz > -12) {
        zoneLightB.position.set(variant === "intro" ? -2.2 : -2.6, 4.1, zBrand);
      } else {
        zoneLightB.position.set(1.2, 4.3, zAv + 1.5);
      }

      zoneLightC.color.set("#ffe6c4");
      zoneLightC.intensity = 22;
      zoneLightC.distance = 28;
      if (Math.abs(cz - zLocation) < Math.abs(cz - zModel)) {
        zoneLightC.position.set(locCenterX, 8.2, zLocation);
      } else {
        zoneLightC.position.set(0, 7.6, zModel + 2.2);
      }

      zoneSpot.intensity = 0;
    }
  };
  // Position lights immediately for reception; leave zone groups visible until first update()
  // so renderer.compile(scene, camera) precompiles all materials without scroll-time stalls.
  updateZoneCullingAndLights();
  galleryGroup.visible = true;
  floor.visible = true;
  neighbourhoodGroup.visible = true;
  interiorSuite.group.visible = true;
  if (meetingRoom) meetingRoom.group.visible = true;

  return {
    cutawayTower,
    neighbourhoodGroup,
    modelPlinthGroup,
    humanCrowd,
    navigation,
    zInterior,
    zMeeting,
    meetingRoom,
    setSuiteBedroomDoorOpen(open: boolean) {
      interiorSuite.setDoorOpen(open);
      humanCrowd.setDoorOpen("suite-bedroom", open);
    },
    setSelectedFlat(floorNum: number, flatSuffix: string) {
      cutawayTower.setActiveFloor(floorNum);
      const flatMeta = TOWER_FLATS.find((f) => f.unitSuffix === flatSuffix) ?? TOWER_FLATS[0];
      const flatCode = `${String(floorNum).padStart(2, "0")}${flatMeta.unitSuffix}`;
      interiorSuite.setBannerAccent(flatMeta.accentColor);
      interiorSuite.updateBannerText(
        floorNum,
        flatCode,
        flatMeta.type,
        `${flatMeta.areaSqFt.toLocaleString()} SQ.FT. · ${flatMeta.facing}`,
      );
    },
    setInteriorLightingMood(mood: InteriorLightingMood) {
      interiorSuite.setMood(mood);
      meetingRoom?.setMood(mood);
    },
    update(
      elapsedSec: number,
      dt: number,
      reducedMotion: boolean,
      cameraPos?: THREE.Vector3,
    ) {
      updateZoneCullingAndLights(cameraPos);
      cutawayTower.update(dt);
      humanCrowd.update(elapsedSec, dt, reducedMotion, cameraPos);
      meetingRoom?.update(elapsedSec, dt, reducedMotion, cameraPos);
      if (!reducedMotion && interiorSuite.group.visible) {
        const louverAngle = Math.sin(elapsedSec * 0.9) * 0.28 + 0.35;
        for (const l of interiorSuite.acLouvers) {
          l.rotation.x = louverAngle;
        }
      }
    },
    dispose() {
      disposed = true;
      humanCrowd.dispose();
      interiorSuite.dispose();
      meetingRoom?.dispose();
      scene.traverse((obj) => {
        if (!(obj instanceof THREE.Mesh)) return;
        if (obj.userData?.sharedAsset) return;
        if ((obj as THREE.SkinnedMesh).isSkinnedMesh) return;
        obj.geometry?.dispose();
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        for (const m of mats) {
          m?.dispose();
        }
      });
      loadedEnvs.forEach((e) => e.dispose());
      signTex.dispose();
      extraTextures.forEach((t) => t.dispose());
      skyGeo.dispose();
      skyMat.dispose();
      galleryFloorMat.dispose();
    },
  };
}
