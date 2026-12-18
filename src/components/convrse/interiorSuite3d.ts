import * as THREE from "three";
import { getSurfaceTextureSet } from "@/components/three/proceduralTextures";
import {
  createDetailedVilla,
  createPhotorealisticDevelopment,
  createRealisticTreesGroup,
  mergeStaticMeshesByMaterial,
} from "./architecturalKit3d";
import { isMobileDevice } from "@/lib/performanceEngine";
import type { InteriorLightingMood } from "./realArchitecture3d";

export interface InteriorSuiteMoodLighting {
  livingColor: THREE.Color;
  livingIntensity: number;
  diningIntensity: number;
  kitchenIntensity: number;
  bedroomIntensity: number;
  windowColor: THREE.Color;
  windowIntensity: number;
  sunColor: THREE.Color;
  sunIntensity: number;
  exposure: number;
}

export interface InteriorSuiteHandles {
  group: THREE.Group;
  acLouvers: THREE.Mesh[];
  getMoodLighting: () => InteriorSuiteMoodLighting;
  setMood: (mood: InteriorLightingMood) => void;
  setDoorOpen: (open: boolean) => void;
  setBannerAccent: (accentColor: string) => void;
  updateBannerText: (floorNum: number, flatCode: string, unitType: string, metaLine: string) => void;
  dispose: () => void;
}

/**
 * Normalizes Poly Haven GLTF materials so furniture displays authentic PBR
 * calibrated surface response without chalky overexposure.
 */

function refinePolyHavenFurniture(root: THREE.Object3D, envIntensity = 0.9, castShadow = true) {
  root.traverse((obj) => {
    if (!(obj instanceof THREE.Mesh) || !obj.material) return;
    obj.castShadow = castShadow;
    obj.receiveShadow = true;
    const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
    mats.forEach((m) => {
      if (m instanceof THREE.MeshStandardMaterial) {
        m.envMapIntensity = envIntensity;
        m.needsUpdate = true;
      }
    });
  });
}

/**
 * Builds Scene 04: The Photorealistic Inside Floor Suite with calibrated PBR flooring,
 * stepped gypsum false ceiling, walnut skirting & hinged doors, floor-to-ceiling terrace glazing,
 * Poly Haven dining/living furnishings, steel/quartz modular kitchen, and skyline terrace view.
 */
export function buildPhotorealisticInteriorSuite(
  zInterior: number,
  marbleMap: THREE.Texture,
  stoneMap: THREE.Texture,
  timberMap: THREE.Texture,
  concreteMap: THREE.Texture,
  textureLoader: THREE.TextureLoader,
  loadModelSafe: (url: string) => Promise<THREE.Group | null>,
  fitToHeight: (obj: THREE.Object3D, targetHeight: number) => THREE.Group,
  makePlaqueTexture: (eyebrow: string, title: string, sub: string) => THREE.CanvasTexture,
  sunKey: THREE.DirectionalLight,
  renderer: THREE.WebGLRenderer,
  applyEnvironmentMood: (mood: InteriorLightingMood) => void,
): InteriorSuiteHandles {
  const interiorGroup = new THREE.Group();
  interiorGroup.position.set(0, 0, zInterior);
  const mobile = isMobileDevice();
  const ownedTextures: THREE.Texture[] = [];
  const acLouvers: THREE.Mesh[] = [];

  const moodLighting: InteriorSuiteMoodLighting = {
    livingColor: new THREE.Color("#ffdfb8"),
    livingIntensity: 15.5,
    diningIntensity: 12.5,
    kitchenIntensity: 13.5,
    bedroomIntensity: 10.5,
    windowColor: new THREE.Color("#ffd19c"),
    windowIntensity: 16,
    sunColor: new THREE.Color("#fff5e6"),
    sunIntensity: 2.35,
    exposure: 1.0,
  };

  // ── Architectural Surface PBR Materials ──────────────────────────────────
  const oakPlanks = getSurfaceTextureSet("woodPlank", 5, 4);
  const kitchenTiles = getSurfaceTextureSet("kitchenTile", 4, 6);
  const backsplashTiles = getSurfaceTextureSet("kitchenTile", 6, 3);

  const floorOakMat = new THREE.MeshStandardMaterial({
    map: oakPlanks.map,
    bumpMap: oakPlanks.bumpMap,
    bumpScale: 0.018,
    color: "#9f7854",
    roughness: 0.44,
    metalness: 0.04,
  });

  const kitchenFloorMat = new THREE.MeshStandardMaterial({
    map: kitchenTiles.map,
    bumpMap: kitchenTiles.bumpMap,
    bumpScale: 0.012,
    color: "#cbc3b7",
    roughness: 0.34,
    metalness: 0.05,
  });

  const plasterWallMat = new THREE.MeshStandardMaterial({
    map: stoneMap,
    color: "#d4cdc2",
    roughness: 0.78,
    metalness: 0.02,
  });

  const marbleFeatureMat = new THREE.MeshStandardMaterial({
    map: marbleMap,
    color: "#dad3c8",
    roughness: 0.32,
    metalness: 0.04,
  });

  const darkStoneWallMat = new THREE.MeshStandardMaterial({
    map: backsplashTiles.map,
    bumpMap: backsplashTiles.bumpMap,
    bumpScale: 0.012,
    color: "#383e47",
    roughness: 0.46,
    metalness: 0.08,
  });

  const walnutTrimMat = new THREE.MeshStandardMaterial({
    map: timberMap,
    color: "#573c28",
    roughness: 0.42,
    metalness: 0.05,
  });

  const ceilingMat = new THREE.MeshStandardMaterial({
    color: "#d8d1c7",
    roughness: 0.72,
    metalness: 0.02,
  });

  const anodizedMetalMat = new THREE.MeshStandardMaterial({
    color: "#21252c",
    roughness: 0.3,
    metalness: 0.84,
  });

  const brassMat = new THREE.MeshStandardMaterial({
    color: "#c5a26d",
    roughness: 0.24,
    metalness: 0.88,
  });

  const ceilingCoveMat = new THREE.MeshBasicMaterial({ color: "#ffe0ad" });

  // ── Floor Slabs & Porcelain Transition Threshold ─────────────────────────
  const structuralFloor = new THREE.Mesh(
    new THREE.BoxGeometry(15.4, 0.14, 11.6),
    floorOakMat,
  );
  structuralFloor.position.y = 0.06;
  structuralFloor.receiveShadow = true;
  interiorGroup.add(structuralFloor);

  const kitchenTileFloor = new THREE.Mesh(
    new THREE.BoxGeometry(4.4, 0.024, 7.6),
    kitchenFloorMat,
  );
  kitchenTileFloor.position.set(5.2, 0.132, 0.8);
  kitchenTileFloor.receiveShadow = true;
  interiorGroup.add(kitchenTileFloor);

  // Brass threshold inlay bar separating Oak Lounge from Porcelain Kitchen
  const thresholdInlay = new THREE.Mesh(
    new THREE.BoxGeometry(0.035, 0.026, 7.6),
    brassMat,
  );
  thresholdInlay.position.set(3.0, 0.133, 0.8);
  interiorGroup.add(thresholdInlay);

  // ── Stepped Gypsum False Ceiling + Recessed Downlight Fixtures ────────────
  const mainCeiling = new THREE.Mesh(new THREE.BoxGeometry(15.4, 0.2, 11.6), ceilingMat);
  mainCeiling.position.y = 4.3;
  interiorGroup.add(mainCeiling);

  // Dropped perimeter gypsum coffer tray over Living/Dining + Kitchen
  const dropSoffitLiving = new THREE.Mesh(new THREE.BoxGeometry(8.8, 0.14, 6.2), ceilingMat);
  dropSoffitLiving.position.set(-1.2, 4.13, 0.9);
  dropSoffitLiving.receiveShadow = true;
  interiorGroup.add(dropSoffitLiving);

  [
    [-5.55, 4.14, 0.9, 0.05, 6.1],
    [3.15, 4.14, 0.9, 0.05, 6.1],
    [-1.2, 4.14, 3.95, 8.7, 0.05],
    [-1.2, 4.14, -2.15, 8.7, 0.05],
  ].forEach(([cx, cy, cz, w, d]) => {
    const cove = new THREE.Mesh(new THREE.BoxGeometry(w, 0.04, d), ceilingCoveMat);
    cove.position.set(cx, cy, cz);
    interiorGroup.add(cove);
  });

  // Recessed black architectural downlights in ceiling tray
  const downlightBodyGeo = new THREE.CylinderGeometry(0.07, 0.08, 0.04, 14);
  const downlightBulbGeo = new THREE.CircleGeometry(0.055, 14);
  [
    [-4.2, -0.5],
    [-1.8, -0.5],
    [1.6, 1.2],
    [5.2, -0.8],
    [5.2, 1.8],
    [1.4, -3.8],
  ].forEach(([dx, dz]) => {
    const housing = new THREE.Mesh(downlightBodyGeo, anodizedMetalMat);
    housing.position.set(dx, 4.05, dz);
    interiorGroup.add(housing);
    const bulb = new THREE.Mesh(downlightBulbGeo, ceilingCoveMat);
    bulb.rotation.x = Math.PI / 2;
    bulb.position.set(dx, 4.028, dz);
    interiorGroup.add(bulb);
  });

  // ── Walls, Skirting Baseboards & Walnut Framing ───────────────────────────
  const featureWall = new THREE.Mesh(new THREE.BoxGeometry(0.28, 4.15, 11.4), marbleFeatureMat);
  featureWall.position.set(-7.5, 2.08, 0);
  featureWall.castShadow = true;
  featureWall.receiveShadow = true;
  interiorGroup.add(featureWall);

  const kitchenWall = new THREE.Mesh(new THREE.BoxGeometry(0.28, 4.15, 11.4), darkStoneWallMat);
  kitchenWall.position.set(7.5, 2.08, 0);
  kitchenWall.receiveShadow = true;
  interiorGroup.add(kitchenWall);

  // Connecting South Entrance Foyer Architectural Glass Screens & Walnut Threshold Portal
  const southGlassMat = new THREE.MeshPhysicalMaterial({
    color: "#c7dce8",
    roughness: 0.06,
    metalness: 0.08,
    transparent: true,
    opacity: 0.16,
  });
  const foyerWallWest = new THREE.Mesh(new THREE.BoxGeometry(5.6, 3.85, 0.05), southGlassMat);
  foyerWallWest.position.set(-4.6, 2.04, 5.6);
  interiorGroup.add(foyerWallWest);

  const foyerWallEast = new THREE.Mesh(new THREE.BoxGeometry(6.6, 3.85, 0.05), southGlassMat);
  foyerWallEast.position.set(4.1, 2.04, 5.6);
  interiorGroup.add(foyerWallEast);

  const foyerLintel = new THREE.Mesh(new THREE.BoxGeometry(15.2, 0.24, 0.24), walnutTrimMat);
  foyerLintel.position.set(0.0, 4.06, 5.6);
  interiorGroup.add(foyerLintel);

  const foyerArchitraveL = new THREE.Mesh(new THREE.BoxGeometry(0.1, 2.68, 0.3), walnutTrimMat);
  foyerArchitraveL.position.set(-1.82, 1.44, 5.6);
  interiorGroup.add(foyerArchitraveL);
  const foyerArchitraveR = foyerArchitraveL.clone();
  foyerArchitraveR.position.x = 0.82;
  interiorGroup.add(foyerArchitraveR);
  const foyerThresholdBrass = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.025, 0.32), brassMat);
  foyerThresholdBrass.position.set(-0.5, 0.132, 5.6);
  interiorGroup.add(foyerThresholdBrass);

  // Partition walls separating Living/Dining from Master Bedroom Suite
  const partWallLeft = new THREE.Mesh(new THREE.BoxGeometry(5.8, 4.15, 0.24), plasterWallMat);
  partWallLeft.position.set(-3.45, 2.08, -2.0);
  partWallLeft.castShadow = true;
  partWallLeft.receiveShadow = true;
  interiorGroup.add(partWallLeft);

  const partWallRight = new THREE.Mesh(new THREE.BoxGeometry(5.8, 4.15, 0.24), plasterWallMat);
  partWallRight.position.set(4.15, 2.08, -2.0);
  partWallRight.castShadow = true;
  partWallRight.receiveShadow = true;
  interiorGroup.add(partWallRight);

  const doorLintel = new THREE.Mesh(new THREE.BoxGeometry(2.0, 1.5, 0.24), plasterWallMat);
  doorLintel.position.set(0.35, 3.4, -2.0);
  interiorGroup.add(doorLintel);

  // Solid 12cm walnut skirting baseboards along left, kitchen, and partition walls
  [
    { x: -7.35, z: 0, w: 0.03, d: 11.2 },
    { x: 7.35, z: 0, w: 0.03, d: 11.2 },
    { x: -3.45, z: -1.87, w: 5.75, d: 0.03 },
    { x: 4.15, z: -1.87, w: 5.75, d: 0.03 },
  ].forEach((sk) => {
    const skirt = new THREE.Mesh(new THREE.BoxGeometry(sk.w, 0.13, sk.d), walnutTrimMat);
    skirt.position.set(sk.x, 0.185, sk.z);
    interiorGroup.add(skirt);
  });

  // Extruded Walnut Door Architrave Frame + Hinged Solid Timber Door + Brass Handle
  const frameJambL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.52, 0.3), walnutTrimMat);
  frameJambL.position.set(-0.58, 1.38, -2.0);
  interiorGroup.add(frameJambL);
  const frameJambR = frameJambL.clone();
  frameJambR.position.x = 1.28;
  interiorGroup.add(frameJambR);
  const frameHead = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.09, 0.3), walnutTrimMat);
  frameHead.position.set(0.35, 2.62, -2.0);
  interiorGroup.add(frameHead);

  const doorPivot = new THREE.Group();
  doorPivot.userData.noMerge = true;
  doorPivot.position.set(-0.54, 0.12, -2.0);
  doorPivot.rotation.y = 0.72;
  const doorLeaf = new THREE.Mesh(new THREE.BoxGeometry(1.14, 2.44, 0.055), walnutTrimMat);
  doorLeaf.position.set(0.57, 1.22, 0);
  doorLeaf.castShadow = true;
  doorPivot.add(doorLeaf);
  const doorHandle = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.03, 0.12), brassMat);
  doorHandle.position.set(1.0, 1.05, 0);
  doorPivot.add(doorHandle);
  interiorGroup.add(doorPivot);

  // Rear Exterior Terrace Wall Mullions, Sliding Glass Doors & Draped Linen Curtains
  const glassPaneMat = new THREE.MeshPhysicalMaterial({
    color: "#a8c7d9",
    roughness: 0.05,
    metalness: 0.1,
    transparent: true,
    opacity: 0.3,
  });
  [-7.2, -3.6, 0.0, 3.6, 7.2].forEach((mx) => {
    const mullion = new THREE.Mesh(new THREE.BoxGeometry(0.1, 4.1, 0.16), anodizedMetalMat);
    mullion.position.set(mx, 2.1, -5.65);
    mullion.castShadow = true;
    interiorGroup.add(mullion);
  });
  const slidingGlassRear = new THREE.Mesh(
    new THREE.BoxGeometry(14.3, 3.9, 0.03),
    glassPaneMat,
  );
  slidingGlassRear.position.set(0, 2.1, -5.65);
  interiorGroup.add(slidingGlassRear);

  // Soft pleated linen sheer curtain panels framing the skyline windows (sine-wave cloth mesh)
  const curtainMat = new THREE.MeshPhysicalMaterial({
    color: "#ebe4d8",
    roughness: 0.9,
    sheen: 0.45,
    sheenColor: new THREE.Color("#f5eee3"),
    transparent: true,
    opacity: 0.86,
    side: THREE.DoubleSide,
  });
  const drapeGeo = new THREE.PlaneGeometry(0.62, 3.85, 18, 2);
  const drapePos = drapeGeo.attributes.position;
  for (let i = 0; i < drapePos.count; i++) {
    const px = drapePos.getX(i);
    drapePos.setZ(i, Math.sin((px + 0.31) * Math.PI * 12) * 0.045);
  }
  drapeGeo.computeVertexNormals();
  [-6.2, -0.55, 4.4, 6.8].forEach((cx) => {
    const panel = new THREE.Mesh(drapeGeo, curtainMat);
    panel.position.set(cx, 2.08, -5.44);
    panel.castShadow = true;
    interiorGroup.add(panel);
  });

  // External Tiled Sky-Deck Terrace with Glass Railing & Planters outside the rear windows
  const terraceDeck = new THREE.Mesh(new THREE.BoxGeometry(15.4, 0.14, 2.8), kitchenFloorMat);
  terraceDeck.position.set(0, 0.05, -7.1);
  terraceDeck.receiveShadow = true;
  interiorGroup.add(terraceDeck);
  const terraceGlassRail = new THREE.Mesh(new THREE.BoxGeometry(15.2, 1.05, 0.04), glassPaneMat);
  terraceGlassRail.position.set(0, 0.65, -8.45);
  interiorGroup.add(terraceGlassRail);
  const terraceHandrail = new THREE.Mesh(new THREE.BoxGeometry(15.2, 0.05, 0.07), anodizedMetalMat);
  terraceHandrail.position.set(0, 1.18, -8.45);
  interiorGroup.add(terraceHandrail);

  // ── Split AC Units (Living + Bedroom) with Satin Shell & Oscillating Louver ──
  const addSplitAc = (x: number, y: number, z: number, ry: number) => {
    const ac = new THREE.Group();
    ac.position.set(x, y, z);
    ac.rotation.y = ry;
    const body = new THREE.Mesh(
      new THREE.BoxGeometry(1.32, 0.34, 0.25),
      new THREE.MeshStandardMaterial({ color: "#cfd4dc", roughness: 0.36, metalness: 0.14 }),
    );
    body.castShadow = true;
    ac.add(body);
    const trim = new THREE.Mesh(
      new THREE.BoxGeometry(1.33, 0.03, 0.26),
      anodizedMetalMat,
    );
    trim.position.y = -0.14;
    ac.add(trim);
    const led = new THREE.Mesh(
      new THREE.BoxGeometry(0.1, 0.03, 0.02),
      new THREE.MeshBasicMaterial({ color: "#62d6ff" }),
    );
    led.position.set(0.45, -0.02, 0.128);
    ac.add(led);
    const louver = new THREE.Mesh(
      new THREE.BoxGeometry(1.16, 0.04, 0.05),
      new THREE.MeshStandardMaterial({ color: "#bcc3cd", roughness: 0.38 }),
    );
    louver.position.set(0, -0.155, 0.1);
    louver.userData.noMerge = true;
    ac.add(louver);
    acLouvers.push(louver);
    interiorGroup.add(ac);
  };
  addSplitAc(-7.22, 3.35, 0.5, Math.PI / 2);
  addSplitAc(1.6, 3.35, -5.28, 0);

  // ── Slim-Bezel 4K OLED TV Mounted on the Marble Feature Wall ──────────────
  const tvFrame = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1.4, 2.44), anodizedMetalMat);
  tvFrame.position.set(-7.32, 1.72, 0.5);
  tvFrame.castShadow = true;
  interiorGroup.add(tvFrame);

  const tvScreenTex = textureLoader.load("/images/concept/hero-pavilion.jpg");
  tvScreenTex.colorSpace = THREE.SRGBColorSpace;
  ownedTextures.push(tvScreenTex);
  const tvScreenPanel = new THREE.Mesh(
    new THREE.PlaneGeometry(2.34, 1.3),
    new THREE.MeshBasicMaterial({ map: tvScreenTex }),
  );
  tvScreenPanel.position.set(-7.29, 1.72, 0.5);
  tvScreenPanel.rotation.y = Math.PI / 2;
  interiorGroup.add(tvScreenPanel);

  // ── Dining Chandelier with Brushed Brass Stem & Soft Warm Frosted Glass Globes ──
  const chandelier = new THREE.Group();
  chandelier.position.set(1.6, 3.25, 2.4);
  const dropRodL = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.85, 8), anodizedMetalMat);
  dropRodL.position.set(-0.55, 0.42, 0);
  chandelier.add(dropRodL);
  const dropRodR = dropRodL.clone();
  dropRodR.position.x = 0.55;
  chandelier.add(dropRodR);
  const bar = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.045, 0.075), brassMat);
  chandelier.add(bar);
  const globeMat = new THREE.MeshStandardMaterial({
    color: "#f2dec0",
    emissive: "#ffb86b",
    emissiveIntensity: 0.72,
    roughness: 0.35,
  });
  [-0.6, 0, 0.6].forEach((ox) => {
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.14, 8), brassMat);
    stem.position.set(ox, -0.07, 0);
    chandelier.add(stem);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.095, 18, 14), globeMat);
    bulb.position.set(ox, -0.18, 0);
    chandelier.add(bulb);
  });
  interiorGroup.add(chandelier);

  // ── Woven Bouclé Area Rug under Living Seating ─────────────────────────────
  const rug = new THREE.Mesh(
    new THREE.BoxGeometry(3.5, 0.02, 4.1),
    new THREE.MeshStandardMaterial({ color: "#b6aa98", roughness: 0.92, metalness: 0.0 }),
  );
  rug.position.set(-3.45, 0.135, 0.7);
  rug.receiveShadow = true;
  interiorGroup.add(rug);

  // ── Load Real Poly Haven 1K Furniture & Calibrated Modular Kitchen ────────
  const placePolyHaven = (
    url: string,
    x: number,
    y: number,
    z: number,
    height: number,
    ry = 0,
    envIntensity = 0.85,
  ) => {
    loadModelSafe(url).then((gltf) => {
      if (!gltf) return;
      const item = fitToHeight(gltf, height);
      refinePolyHavenFurniture(item, envIntensity, !mobile);
      item.position.set(x, y, z);
      item.rotation.y = ry;
      interiorGroup.add(item);
    });
  };

  // Living Lounge (Primary Poly Haven leather sofa, armchair, coffee table, wooden TV cabinet & botanicals)
  placePolyHaven("/models/sofa_03/sofa_03_1k.gltf", -2.3, 0.125, 0.5, 0.84, -Math.PI / 2, 0.85);
  placePolyHaven("/models/modern_coffee_table_01/modern_coffee_table_01_1k.gltf", -3.9, 0.125, 0.5, 0.42, 0, 0.88);
  placePolyHaven("/models/ArmChair_01/ArmChair_01_1k.gltf", -3.6, 0.125, 2.4, 0.88, Math.PI * 0.85, 0.85);
  placePolyHaven("/models/modern_wooden_cabinet/modern_wooden_cabinet_1k.gltf", -6.92, 0.125, 0.5, 0.66, Math.PI / 2, 0.85);
  placePolyHaven("/models/potted_plant_04/potted_plant_04_1k.gltf", -6.45, 0.125, -1.15, 1.25, 0.4, 0.85);

  if (!mobile) {
    placePolyHaven("/models/throw_pillows_01/throw_pillows_01_1k.gltf", -2.35, 0.52, 0.52, 0.34, -Math.PI / 2, 0.85);
    placePolyHaven("/models/book_encyclopedia_set_01/book_encyclopedia_set_01_1k.gltf", -4.12, 0.55, 0.32, 0.14, 0.25, 0.88);
    placePolyHaven("/models/Ottoman_01/Ottoman_01_1k.gltf", -3.55, 0.125, -1.15, 0.44, 0.3, 0.85);
    placePolyHaven("/models/side_table_01/side_table_01_1k.gltf", -2.25, 0.125, 2.15, 0.56, 0, 0.85);
    placePolyHaven("/models/fern_02/fern_02_1k.gltf", -2.25, 0.69, 2.15, 0.18, 0.2, 0.85);
    placePolyHaven("/models/modern_ceiling_lamp_01/modern_ceiling_lamp_01_1k.gltf", -3.6, 3.3, 0.5, 0.72, 0, 0.9);
    placePolyHaven("/models/ceramic_vase_01/ceramic_vase_01_1k.gltf", -3.72, 0.55, 0.62, 0.3, 0, 0.9);
    placePolyHaven("/models/hanging_picture_frame_01/hanging_picture_frame_01_1k.gltf", -7.08, 1.82, -1.1, 0.78, Math.PI / 2, 0.9);
  } else {
    // Lightweight architectural pendant + framed artwork + coffee-table monograph on mobile (0 extra downloads)
    const livingPendant = new THREE.Mesh(
      new THREE.TorusGeometry(0.42, 0.025, 8, 24),
      brassMat,
    );
    livingPendant.rotation.x = Math.PI / 2;
    livingPendant.position.set(-3.6, 3.45, 0.5);
    interiorGroup.add(livingPendant);

    const artFrame = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.78, 1.05), anodizedMetalMat);
    artFrame.position.set(-7.32, 1.82, -1.1);
    interiorGroup.add(artFrame);
    const artCanvas = new THREE.Mesh(
      new THREE.PlaneGeometry(0.95, 0.68),
      new THREE.MeshBasicMaterial({ map: tvScreenTex }),
    );
    artCanvas.rotation.y = Math.PI / 2;
    artCanvas.position.set(-7.29, 1.82, -1.1);
    interiorGroup.add(artCanvas);

    const tableBook = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.06, 0.36), darkStoneWallMat);
    tableBook.position.set(-4.0, 0.57, 0.38);
    tableBook.rotation.y = 0.24;
    interiorGroup.add(tableBook);
  }

  // Sculpted Marble & Brushed Brass Architectural Floor Lamp
  const archFloorLamp = new THREE.Group();
  archFloorLamp.position.set(-6.45, 0.125, 2.4);
  const lampBase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.19, 0.05, 24),
    new THREE.MeshStandardMaterial({ map: marbleMap, color: "#ece6dc", roughness: 0.28 }),
  );
  lampBase.position.y = 0.025;
  lampBase.castShadow = true;
  const lampStem = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.02, 1.56, 12), brassMat);
  lampStem.position.y = 0.82;
  lampStem.castShadow = true;
  const lampShade = new THREE.Mesh(
    new THREE.CylinderGeometry(0.12, 0.22, 0.3, 24, 1, true),
    new THREE.MeshStandardMaterial({ color: "#eee7da", roughness: 0.84, side: THREE.DoubleSide }),
  );
  lampShade.position.y = 1.6;
  archFloorLamp.add(lampBase, lampStem, lampShade);
  interiorGroup.add(archFloorLamp);

  // Dining Suite — Real Poly Haven 1K Wooden Dining Table + 4 Upholstered Chairs + Brass Vase Centerpiece
  placePolyHaven("/models/dining_table/dining_table_1k.gltf", 1.6, 0.125, 2.4, 0.78, 0, 0.82);
  placePolyHaven("/models/dining_chair_02/dining_chair_02_1k.gltf", 0.58, 0.125, 2.4, 0.92, Math.PI / 2, 0.82);
  placePolyHaven("/models/dining_chair_02/dining_chair_02_1k.gltf", 2.62, 0.125, 2.4, 0.92, -Math.PI / 2, 0.82);
  placePolyHaven("/models/dining_chair_02/dining_chair_02_1k.gltf", 1.6, 0.125, 1.5, 0.92, 0, 0.82);
  placePolyHaven("/models/dining_chair_02/dining_chair_02_1k.gltf", 1.6, 0.125, 3.3, 0.92, Math.PI, 0.82);
  if (!mobile) {
    placePolyHaven("/models/brass_vase_02/brass_vase_02_1k.gltf", 1.6, 0.91, 2.4, 0.32, 0.4, 0.92);
  }

  // Bespoke Sculpted Modular Kitchen Run (Brushed Steel French-Door Fridge, Stone Countertop, Hob, Chimney, Undermount Sink & Walnut Wall Cabinets)
  const steelMat = new THREE.MeshStandardMaterial({ color: "#b6bcc2", roughness: 0.24, metalness: 0.85 });
  const darkGlassMat = new THREE.MeshPhysicalMaterial({ color: "#15191e", roughness: 0.08, clearcoat: 1.0 });
  const counterMarbleMat = new THREE.MeshStandardMaterial({ map: marbleMap, color: "#efeae2", roughness: 0.2 });

  const kFridge = new THREE.Group();
  kFridge.position.set(6.75, 0.135, -1.4);
  const fBody = new THREE.Mesh(new THREE.BoxGeometry(0.84, 2.08, 0.88), steelMat);
  fBody.position.y = 1.04;
  fBody.castShadow = true;
  const fDoorL = new THREE.Mesh(new THREE.BoxGeometry(0.04, 1.32, 0.42), steelMat);
  fDoorL.position.set(-0.43, 1.38, -0.22);
  const fDoorR = new THREE.Mesh(new THREE.BoxGeometry(0.04, 1.32, 0.42), steelMat);
  fDoorR.position.set(-0.43, 1.38, 0.22);
  const fDrawer = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.66, 0.86), steelMat);
  fDrawer.position.set(-0.43, 0.37, 0);
  kFridge.add(fBody, fDoorL, fDoorR, fDrawer);
  interiorGroup.add(kFridge);

  const kBaseRun = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.88, 3.25), walnutTrimMat);
  kBaseRun.position.set(6.76, 0.575, 0.72);
  kBaseRun.castShadow = true;
  kBaseRun.receiveShadow = true;
  const kCounter = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.05, 3.3), counterMarbleMat);
  kCounter.position.set(6.75, 1.04, 0.72);
  kCounter.castShadow = true;
  const kHob = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.015, 0.82), darkGlassMat);
  kHob.position.set(6.74, 1.07, 0.85);
  const kChimneyHood = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.1, 0.92), steelMat);
  kChimneyHood.position.set(6.78, 2.02, 0.85);
  const kChimneyFlue = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.88, 0.28), steelMat);
  kChimneyFlue.position.set(6.88, 2.51, 0.85);
  const kSinkBasin = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.02, 0.62), steelMat);
  kSinkBasin.position.set(6.74, 1.066, 1.92);
  const kUpperWallCab = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.82, 1.45), walnutTrimMat);
  kUpperWallCab.position.set(6.9, 2.26, -0.2);
  kUpperWallCab.castShadow = true;
  interiorGroup.add(kBaseRun, kCounter, kHob, kChimneyHood, kChimneyFlue, kSinkBasin, kUpperWallCab);
  if (!mobile) {
    placePolyHaven("/models/brass_pot_01/brass_pot_01_1k.gltf", 6.72, 1.08, 0.8, 0.18, 0, 0.92);
  }

  // Bespoke Quartz & Walnut Kitchen Island Bar + 2 Poly Haven Bar Chairs
  const islandBody = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.9, 2.35), walnutTrimMat);
  islandBody.position.set(4.5, 0.58, 0.8);
  islandBody.castShadow = true;
  islandBody.receiveShadow = true;
  interiorGroup.add(islandBody);

  const islandTop = new THREE.Mesh(
    new THREE.BoxGeometry(1.06, 0.055, 2.45),
    new THREE.MeshStandardMaterial({ map: marbleMap, color: "#cfc9be", roughness: 0.25 }),
  );
  islandTop.position.set(4.46, 1.055, 0.8);
  islandTop.castShadow = true;
  islandTop.receiveShadow = true;
  interiorGroup.add(islandTop);

  placePolyHaven("/models/bar_chair_round_01/bar_chair_round_01_1k.gltf", 3.68, 0.135, 0.25, 0.72, Math.PI / 2, 0.85);
  placePolyHaven("/models/bar_chair_round_01/bar_chair_round_01_1k.gltf", 3.68, 0.135, 1.35, 0.72, Math.PI / 2, 0.85);

  // Master Bedroom Suite (Sculpted Bouclé & Walnut Platform Bed, Warm Brass Sconces, Artwork & Built-In Wardrobe)
  const bedGroup = new THREE.Group();
  bedGroup.position.set(1.6, 0.125, -4.1);
  const bedBase = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.24, 2.15), walnutTrimMat);
  bedBase.position.y = 0.18;
  bedBase.castShadow = true;
  const bedHeadboard = new THREE.Mesh(
    new THREE.BoxGeometry(2.35, 1.12, 0.14),
    new THREE.MeshStandardMaterial({ color: "#cbc3b7", roughness: 0.88 }),
  );
  bedHeadboard.position.set(0, 0.58, -1.04);
  bedHeadboard.castShadow = true;
  const bedMattress = new THREE.Mesh(
    new THREE.BoxGeometry(1.88, 0.24, 2.02),
    new THREE.MeshStandardMaterial({ color: "#ece6dc", roughness: 0.85 }),
  );
  bedMattress.position.set(0, 0.39, 0);
  bedMattress.castShadow = true;
  const bedDuvet = new THREE.Mesh(
    new THREE.BoxGeometry(1.94, 0.16, 1.38),
    new THREE.MeshStandardMaterial({ color: "#dcd4c8", roughness: 0.88 }),
  );
  bedDuvet.position.set(0, 0.48, 0.3);
  bedGroup.add(bedBase, bedHeadboard, bedMattress, bedDuvet);
  interiorGroup.add(bedGroup);
  if (!mobile) {
    placePolyHaven("/models/throw_pillows_01/throw_pillows_01_1k.gltf", 1.6, 0.62, -4.72, 0.36, 0, 0.85);
    placePolyHaven("/models/hanging_picture_frame_02/hanging_picture_frame_02_1k.gltf", 1.6, 1.88, -5.3, 0.6, 0, 0.9);
  }

  // Built-in Wardrobe inside Bedroom
  const wardrobe = new THREE.Mesh(new THREE.BoxGeometry(2.1, 2.55, 0.65), walnutTrimMat);
  wardrobe.position.set(-1.6, 1.39, -5.18);
  wardrobe.castShadow = true;
  interiorGroup.add(wardrobe);
  [-1.95, -1.25].forEach((px) => {
    const pull = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.65, 0.04), brassMat);
    pull.position.set(px, 1.38, -4.84);
    interiorGroup.add(pull);
  });

  // ── Exterior Skyline Context Outside Terrace Glass ────────────────────────
  [
    { w: 3.2, d: 3.0, f: 42, x: -6.5, z: -16.5, ry: 0.18, tint: "#e8e0d4", style: "limestone" as const },
    { w: 3.8, d: 3.4, f: 50, x: 0.6, z: -18.5, ry: -0.08, tint: "#e5dcd0", style: "brick" as const },
    { w: 3.1, d: 3.0, f: 38, x: 7.2, z: -15.8, ry: -0.22, tint: "#ede6da", style: "limestone" as const },
  ].forEach((sky) => {
    const tower = createPhotorealisticDevelopment(
      sky.w,
      sky.d,
      sky.f,
      concreteMap,
      stoneMap,
      timberMap,
      sky.tint,
      sky.style,
    );
    tower.position.set(sky.x, 0, sky.z);
    tower.rotation.y = sky.ry;
    interiorGroup.add(tower);
  });

  const terraceVilla = createDetailedVilla(stoneMap, timberMap, concreteMap);
  terraceVilla.scale.setScalar(2.35);
  terraceVilla.position.set(-5.0, 0, -11.5);
  interiorGroup.add(terraceVilla);

  const terraceTrees = createRealisticTreesGroup(
    [
      { x: -1.8, y: 0, z: -9.8, scale: 1.65 },
      { x: 2.8, y: 0, z: -9.6, scale: 1.75 },
    ],
    timberMap,
  );
  interiorGroup.add(terraceTrees);

  const terraceApt = createPhotorealisticDevelopment(
    2.8,
    2.6,
    22,
    concreteMap,
    stoneMap,
    timberMap,
    "#ebdfd3",
    "brick",
  );
  terraceApt.position.set(5.4, 0, -12.0);
  terraceApt.rotation.y = -0.25;
  interiorGroup.add(terraceApt);

  // Flat Welcome Nameplate inside Living Suite
  const flatBannerTex = makePlaqueTexture(
    "FLOOR 09 · RESIDENCE",
    "FLAT 0902 · 4 BHK SKY DECK",
    "2,340 SQ.FT. · CORNER PARK & CITY VIEW",
  );
  ownedTextures.push(flatBannerTex);
  const flatWallPlaque = new THREE.Mesh(
    new THREE.PlaneGeometry(1.85, 0.46),
    new THREE.MeshBasicMaterial({ map: flatBannerTex }),
  );
  flatWallPlaque.position.set(-3.4, 2.35, -1.86);
  flatWallPlaque.userData.noMerge = true;
  interiorGroup.add(flatWallPlaque);

  if (mobile) {
    interiorGroup.traverse((o) => {
      if (o instanceof THREE.Mesh) o.castShadow = false;
    });
  }
  mergeStaticMeshesByMaterial(interiorGroup, true);

  return {
    group: interiorGroup,
    acLouvers,
    getMoodLighting() {
      return moodLighting;
    },
    setMood(mood: InteriorLightingMood) {
      applyEnvironmentMood(mood);
      if (mood === "day") {
        moodLighting.livingColor.set("#fff7ea");
        moodLighting.livingIntensity = 10.5;
        moodLighting.diningIntensity = 8.0;
        moodLighting.kitchenIntensity = 10.0;
        moodLighting.bedroomIntensity = 7.5;
        moodLighting.windowColor.set("#edf5ff");
        moodLighting.windowIntensity = 28;
        moodLighting.sunColor.set("#fff9ee");
        moodLighting.sunIntensity = 2.45;
        moodLighting.exposure = 1.02;
      } else if (mood === "night") {
        moodLighting.livingColor.set("#ffb96c");
        moodLighting.livingIntensity = 18.0;
        moodLighting.diningIntensity = 15.0;
        moodLighting.kitchenIntensity = 14.0;
        moodLighting.bedroomIntensity = 12.0;
        moodLighting.windowColor.set("#364d6b");
        moodLighting.windowIntensity = 6;
        moodLighting.sunColor.set("#6e88ab");
        moodLighting.sunIntensity = 0.65;
        moodLighting.exposure = 0.98;
      } else {
        // dusk golden hour
        moodLighting.livingColor.set("#ffdfb8");
        moodLighting.livingIntensity = 15.5;
        moodLighting.diningIntensity = 12.5;
        moodLighting.kitchenIntensity = 13.5;
        moodLighting.bedroomIntensity = 10.5;
        moodLighting.windowColor.set("#ffd19c");
        moodLighting.windowIntensity = 16;
        moodLighting.sunColor.set("#ffdcb4");
        moodLighting.sunIntensity = 1.75;
        moodLighting.exposure = 1.0;
      }
      sunKey.color.copy(moodLighting.sunColor);
      sunKey.intensity = moodLighting.sunIntensity;
      renderer.toneMappingExposure = moodLighting.exposure;
    },
    setDoorOpen(open: boolean) {
      doorPivot.rotation.y = open ? 0.72 : 0;
    },
    setBannerAccent(accentColor: string) {
      moodLighting.livingColor.set(accentColor);
    },
    updateBannerText(floorNum: number, flatCode: string, unitType: string, metaLine: string) {
      const c = flatBannerTex.image as HTMLCanvasElement;
      const ctx = c.getContext("2d");
      if (!ctx) return;
      ctx.fillStyle = "#0e131d";
      ctx.fillRect(0, 0, 1024, 256);
      ctx.strokeStyle = "#c8a46e";
      ctx.lineWidth = 6;
      ctx.strokeRect(10, 10, 1004, 236);
      ctx.textAlign = "center";
      ctx.fillStyle = "#62d6ff";
      ctx.font = "600 28px Manrope, Arial, sans-serif";
      ctx.fillText(`FLOOR ${String(floorNum).padStart(2, "0")}  ·  RESIDENCE`, 512, 72);
      ctx.fillStyle = "#f7f3eb";
      ctx.font = "700 52px Manrope, Arial, sans-serif";
      ctx.fillText(`FLAT ${flatCode} · ${unitType.toUpperCase()}`, 512, 148);
      ctx.fillStyle = "#d9c29c";
      ctx.font = "400 30px Manrope, Arial, sans-serif";
      ctx.fillText(metaLine.toUpperCase(), 512, 206);
      flatBannerTex.needsUpdate = true;
    },
    dispose() {
      ownedTextures.forEach((t) => t.dispose());
    },
  };
}
