import * as THREE from "three";
import * as BufferGeometryUtils from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { getSurfaceTextureSet } from "@/components/three/proceduralTextures";
import { createInteriorParallaxGlassMaterial } from "@/lib/architecturalWindowShader";
import {
  getScannedPbrSet,
  loadSharedRepeatTexture,
} from "@/lib/architecturalMaterials";
import { isMobileDevice } from "@/lib/performanceEngine";
import type { MultiFloorTowerController } from "./realArchitecture3d";

/**
 * Merges static child meshes sharing identical material and shadow flags into single draw calls,
 * baking local transforms relative to `root` and disposing replaced temporary geometries.
 */
export function mergeStaticMeshesByMaterial(
  root: THREE.Object3D,
  disposeOriginalGeometries = true,
): void {
  root.updateMatrixWorld(true);
  const invRoot = root.matrixWorld.clone().invert();

  interface Bucket {
    material: THREE.Material;
    castShadow: boolean;
    receiveShadow: boolean;
    meshes: THREE.Mesh[];
    geometries: THREE.BufferGeometry[];
  }

  const buckets = new Map<string, Bucket>();
  const originalGeosToDispose = new Set<THREE.BufferGeometry>();
  const tempMatrix = new THREE.Matrix4();

  const walk = (obj: THREE.Object3D) => {
    if (obj !== root && obj.userData?.noMerge) return;
    if (obj instanceof THREE.Mesh) {
      if (
        !(obj as THREE.SkinnedMesh).isSkinnedMesh &&
        !(obj as THREE.InstancedMesh).isInstancedMesh &&
        !Array.isArray(obj.material) &&
        obj.material
      ) {
        const geo = obj.geometry;
        if (geo && geo.attributes.position && geo.attributes.normal && geo.attributes.uv) {
          const key = `${obj.material.uuid}|${obj.castShadow ? 1 : 0}|${obj.receiveShadow ? 1 : 0}`;
          let bucket = buckets.get(key);
          if (!bucket) {
            bucket = {
              material: obj.material,
              castShadow: obj.castShadow,
              receiveShadow: obj.receiveShadow,
              meshes: [],
              geometries: [],
            };
            buckets.set(key, bucket);
          }

          tempMatrix.multiplyMatrices(invRoot, obj.matrixWorld);
          const clonedGeo = geo.clone();
          clonedGeo.applyMatrix4(tempMatrix);
          for (const attrName of Object.keys(clonedGeo.attributes)) {
            if (attrName !== "position" && attrName !== "normal" && attrName !== "uv") {
              clonedGeo.deleteAttribute(attrName);
            }
          }
          bucket.meshes.push(obj);
          bucket.geometries.push(clonedGeo);
        }
      }
    }
    for (const child of obj.children) {
      walk(child);
    }
  };
  walk(root);

  for (const bucket of buckets.values()) {
    if (bucket.meshes.length < 2) {
      for (const g of bucket.geometries) g.dispose();
      continue;
    }

    // Ensure consistent indexed vs non-indexed state before merging
    const allIndexed = bucket.geometries.every((g) => g.index !== null);
    const normalized = allIndexed
      ? bucket.geometries
      : bucket.geometries.map((g) => (g.index ? g.toNonIndexed() : g));

    const mergedGeo = BufferGeometryUtils.mergeGeometries(normalized, false);
    if (!mergedGeo) {
      for (const g of normalized) g.dispose();
      for (const g of bucket.geometries) g.dispose();
      continue;
    }

    for (const m of bucket.meshes) {
      m.parent?.remove(m);
      if (disposeOriginalGeometries && m.geometry) {
        originalGeosToDispose.add(m.geometry);
      }
    }
    for (const g of normalized) g.dispose();
    for (const g of bucket.geometries) g.dispose();

    const mergedMesh = new THREE.Mesh(mergedGeo, bucket.material);
    mergedMesh.castShadow = bucket.castShadow;
    mergedMesh.receiveShadow = bucket.receiveShadow;
    mergedMesh.matrixAutoUpdate = false;
    mergedMesh.updateMatrix();
    root.add(mergedMesh);
  }

  for (const geo of originalGeosToDispose) {
    geo.dispose();
  }
}

export interface RealisticTreePlacement {
  x: number;
  y?: number;
  z: number;
  scale?: number;
  yaw?: number;
}

const realFacadeCache: {
  map?: THREE.CanvasTexture;
  roughnessMap?: THREE.CanvasTexture;
  bumpMap?: THREE.CanvasTexture;
} = {};

/**
 * Generates a realistic 1024x1024 architectural glazed window-bay texture set:
 * dark solar-reflective glass, crisp anodized mullions, recessed spandrel shadows,
 * soft roller blinds & sporadic warm inhabited interior bays (zero cartoon pale-blue slabs).
 */
function getRealWindowCurtainTextures(): {
  map: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  if (realFacadeCache.map && realFacadeCache.roughnessMap && realFacadeCache.bumpMap) {
    return {
      map: realFacadeCache.map,
      roughnessMap: realFacadeCache.roughnessMap,
      bumpMap: realFacadeCache.bumpMap,
    };
  }

  const mobile = isMobileDevice();
  const size = mobile ? 512 : 1024;
  const cCanvas = document.createElement("canvas");
  cCanvas.width = size;
  cCanvas.height = size;
  const cCtx = cCanvas.getContext("2d")!;

  const rCanvas = document.createElement("canvas");
  rCanvas.width = size;
  rCanvas.height = size;
  const rCtx = rCanvas.getContext("2d")!;

  const bCanvas = document.createElement("canvas");
  bCanvas.width = size;
  bCanvas.height = size;
  const bCtx = bCanvas.getContext("2d")!;

  // Dark anodized structural aluminum surround
  cCtx.fillStyle = "#1c2026";
  cCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = "#5c5c5c";
  rCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = "#d8d8d8";
  bCtx.fillRect(0, 0, size, size);

  const cols = 4;
  const rows = 4;
  const cellW = size / cols;
  const cellH = size / rows;
  const padX = mobile ? 7 : 14;
  const padTop = mobile ? 9 : 18;
  const padBot = mobile ? 13 : 26;

  let seed = 731;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const gx = col * cellW + padX;
      const gy = row * cellH + padTop;
      const gw = cellW - padX * 2;
      const gh = cellH - padTop - padBot;

      // Exterior concrete spandrel fascia band at floor level
      cCtx.fillStyle = "#2b3038";
      cCtx.fillRect(col * cellW, (row + 1) * cellH - padBot, cellW, padBot);
      rCtx.fillStyle = "#c8c8c8";
      rCtx.fillRect(col * cellW, (row + 1) * cellH - padBot, cellW, padBot);
      bCtx.fillStyle = "#ffffff";
      bCtx.fillRect(col * cellW, (row + 1) * cellH - padBot, cellW, padBot);

      // Glass reflection + dark interior room depth
      const roll = rand();
      const skyGrad = cCtx.createLinearGradient(gx, gy, gx, gy + gh);
      if (roll > 0.68) {
        // Warm illuminated interior residence (ceiling soffit + warm bounce + sheer drape)
        skyGrad.addColorStop(0, "#1c242e");
        skyGrad.addColorStop(0.28, "#3e3326");
        skyGrad.addColorStop(0.75, "#785c3a");
        skyGrad.addColorStop(1, "#2a241e");
      } else if (roll > 0.35) {
        // Reflected clear twilight/daylight sky over charcoal room
        skyGrad.addColorStop(0, "#243647");
        skyGrad.addColorStop(0.45, "#192633");
        skyGrad.addColorStop(1, "#0f161e");
      } else {
        // Deep neutral architectural shadow glazing
        skyGrad.addColorStop(0, "#141d26");
        skyGrad.addColorStop(0.6, "#10171f");
        skyGrad.addColorStop(1, "#0b0f14");
      }
      cCtx.fillStyle = skyGrad;
      cCtx.fillRect(gx, gy, gw, gh);

      // Interior partial roller shade or drapery shadow
      if (roll > 0.25 && roll < 0.8) {
        const shadeH = gh * (0.22 + rand() * 0.28);
        cCtx.fillStyle = "rgba(218, 212, 200, 0.14)";
        cCtx.fillRect(gx + 3, gy + 2, gw - 6, shadeH);
      }

      // Glossy low-roughness window glass vs matte frames
      rCtx.fillStyle = "#161616";
      rCtx.fillRect(gx, gy, gw, gh);
      bCtx.fillStyle = "#181818";
      bCtx.fillRect(gx, gy, gw, gh);

      // Vertical center transom mullion & operable casement stile
      cCtx.fillStyle = "#191d22";
      cCtx.fillRect(gx + gw * 0.5 - 3, gy, 6, gh);
      rCtx.fillStyle = "#6e6e6e";
      rCtx.fillRect(gx + gw * 0.5 - 3, gy, 6, gh);
      bCtx.fillStyle = "#b0b0b0";
      bCtx.fillRect(gx + gw * 0.5 - 3, gy, 6, gh);
    }
  }

  const map = new THREE.CanvasTexture(cCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.anisotropy = mobile ? 2 : 4;

  const roughnessMap = new THREE.CanvasTexture(rCanvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.anisotropy = mobile ? 2 : 4;

  const bumpMap = new THREE.CanvasTexture(bCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.anisotropy = mobile ? 2 : 4;

  realFacadeCache.map = map;
  realFacadeCache.roughnessMap = roughnessMap;
  realFacadeCache.bumpMap = bumpMap;
  return { map, roughnessMap, bumpMap };
}

function makeScaledTexture(
  src: THREE.Texture,
  rx: number,
  ry: number,
  srgb: boolean,
): THREE.Texture {
  const t = src.clone();
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rx, ry);
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.needsUpdate = true;
  return t;
}

/**
 * Builds realistic multi-branch architectural trees with tapered trunks textured in scanned bark,
 * branching limbs, and layered alpha-tested botanical foliage cards.
 */
export function createRealisticTreesGroup(
  placements: RealisticTreePlacement[],
  _unusedFallbackBark: THREE.Texture,
): THREE.Group {
  const group = new THREE.Group();
  group.name = "architectural-trees";
  const mobile = isMobileDevice();

  const leafSet = getSurfaceTextureSet("foliageLeaf", 1, 1);
  const barkTex =
    typeof window !== "undefined"
      ? loadSharedRepeatTexture("/models/jacaranda_tree/textures/jacaranda_tree_trunk_diff_1k.jpg", true, 1, 1, "color")
      : _unusedFallbackBark;

  const barkMat = new THREE.MeshStandardMaterial({
    map: barkTex,
    color: "#9a8a78",
    roughness: 0.92,
    metalness: 0.02,
  });

  const foliageMats = [
    new THREE.MeshStandardMaterial({
      map: leafSet.map,
      alphaTest: 0.38,
      side: THREE.DoubleSide,
      color: "#c2d2ad",
      roughness: 0.85,
      metalness: 0.02,
    }),
    new THREE.MeshStandardMaterial({
      map: leafSet.map,
      alphaTest: 0.38,
      side: THREE.DoubleSide,
      color: "#9cb282",
      roughness: 0.88,
      metalness: 0.02,
    }),
  ];

  const trunkGeo = new THREE.CylinderGeometry(0.055, 0.105, 1.05, mobile ? 6 : 8);
  const limbGeo = new THREE.CylinderGeometry(0.025, 0.048, 0.62, mobile ? 5 : 6);
  const cardGeo = new THREE.PlaneGeometry(0.88, 0.88);

  placements.forEach((p, idx) => {
    const tree = new THREE.Group();
    const s = p.scale ?? 1;
    tree.position.set(p.x, p.y ?? 0, p.z);
    tree.rotation.y = p.yaw ?? (idx * 1.37) % (Math.PI * 2);
    tree.scale.setScalar(s);

    const trunk = new THREE.Mesh(trunkGeo, barkMat);
    trunk.position.y = 0.52;
    tree.add(trunk);

    const matIdx = idx % foliageMats.length;
    for (let b = 0; b < 3; b++) {
      const ang = (b / 3) * Math.PI * 2 + 0.4;
      const limb = new THREE.Mesh(limbGeo, barkMat);
      limb.position.set(Math.cos(ang) * 0.16, 1.08, Math.sin(ang) * 0.16);
      limb.rotation.z = -Math.cos(ang) * 0.55;
      limb.rotation.x = Math.sin(ang) * 0.55;
      limb.castShadow = !mobile;
      tree.add(limb);

      for (let c = 0; c < 3; c++) {
        const card = new THREE.Mesh(cardGeo, foliageMats[(matIdx + c) % foliageMats.length]);
        card.position.set(
          Math.cos(ang) * (0.28 + c * 0.06),
          1.36 + (c % 2) * 0.18,
          Math.sin(ang) * (0.28 + c * 0.06),
        );
        card.rotation.set(
          (b + c) % 2 === 0 ? 0.32 : -0.28,
          ang + c * 1.05,
          0.18,
        );
        tree.add(card);
      }
    }

    for (let k = 0; k < 3; k++) {
      const topCard = new THREE.Mesh(cardGeo, foliageMats[matIdx]);
      topCard.position.set(0, 1.62 + k * 0.08, 0);
      topCard.rotation.set(0.25, (k * Math.PI) / 3, 0);
      topCard.scale.setScalar(1.05);
      tree.add(topCard);
    }

    group.add(tree);
  });

  mergeStaticMeshesByMaterial(group, false);
  trunkGeo.dispose();
  limbGeo.dispose();
  cardGeo.dispose();
  return group;
}

/**
 * Builds a genuine real-world high-rise / mid-rise apartment tower using Poly Haven scanned
 * concrete facade tiles, architectural brickwork podiums, dark charcoal reflective window bays,
 * recessed balconies with safety glass rails, and rooftop slate penthouses.
 */
export function createPhotorealisticDevelopment(
  width: number,
  depth: number,
  floors: number,
  _concreteMap: THREE.Texture,
  _stoneMap: THREE.Texture,
  _timberMap: THREE.Texture,
  podiumTint = "#ebe5db",
  style: "limestone" | "brick" = "limestone",
): THREE.Group {
  const dev = new THREE.Group();
  const floorH = 0.32;
  const totalH = floors * floorH;

  const facadeTiles = getScannedPbrSet("concrete_tile_facade", 2, Math.max(2, Math.round(floors * 0.45)), true);
  const plasterTiles = getScannedPbrSet("plastered_wall_02", 2, Math.max(2, Math.round(floors * 0.45)), true);
  const brickSet = getScannedPbrSet("brick_wall_003", 2.5, Math.max(1.5, Math.round(floors * 0.4)), false);
  const roofSet = getScannedPbrSet("grey_roof_01", 2, 2, false);
  const walnutSet = getScannedPbrSet("american_walnut_veneer", 2, 1, true);

  const primaryCladdingSet = style === "brick" ? brickSet : plasterTiles;

  const claddingMat = new THREE.MeshStandardMaterial({
    map: primaryCladdingSet.map,
    normalMap: primaryCladdingSet.normalMap,
    normalScale: new THREE.Vector2(0.65, 0.65),
    roughnessMap: primaryCladdingSet.roughnessMap,
    ...(primaryCladdingSet.aoMap ? { aoMap: primaryCladdingSet.aoMap, aoMapIntensity: 0.25 } : {}),
    color: style === "brick" ? "#f2e6dc" : podiumTint,
    roughness: 0.82,
    metalness: 0.04,
  });

  const concreteTrimMat = new THREE.MeshStandardMaterial({
    map: facadeTiles.map,
    normalMap: facadeTiles.normalMap,
    roughnessMap: facadeTiles.roughnessMap,
    color: "#efe9df",
    roughness: 0.76,
    metalness: 0.05,
  });

  const roofSlateMat = new THREE.MeshStandardMaterial({
    map: roofSet.map,
    normalMap: roofSet.normalMap,
    roughnessMap: roofSet.roughnessMap,
    color: "#c8cbd0",
    roughness: 0.82,
    metalness: 0.08,
  });

  const timberSoffitMat = new THREE.MeshStandardMaterial({
    map: walnutSet.map,
    normalMap: walnutSet.normalMap,
    roughness: 0.56,
  });

  const mullionMetalMat = new THREE.MeshStandardMaterial({
    color: "#1c2026",
    roughness: 0.32,
    metalness: 0.82,
  });

  const winRepeatX = Math.max(2, Math.round(width * 1.4));
  const winRepeatY = Math.max(2, Math.round(floors * 0.72));
  const curtainMat = createInteriorParallaxGlassMaterial({
    lighting: "golden",
    baysX: winRepeatX,
    baysY: winRepeatY,
    roomDepth: 0.72,
    seedOffset: width * 2.3 + floors * 0.7,
    glowMultiplier: 0.95,
  });

  const balconyGlassMat = new THREE.MeshPhysicalMaterial({
    color: "#22313e",
    roughness: 0.06,
    metalness: 0.22,
    clearcoat: 0.95,
    transparent: true,
    opacity: 0.45,
  });

  // Ground Podium Base with Recessed Glazed Entrance Lobby
  const podiumH = floorH * 1.75;
  const podiumPlinth = new THREE.Mesh(
    new THREE.BoxGeometry(width * 1.14, podiumH * 0.36, depth * 1.14),
    concreteTrimMat,
  );
  podiumPlinth.position.y = podiumH * 0.18;
  podiumPlinth.castShadow = true;
  podiumPlinth.receiveShadow = true;
  dev.add(podiumPlinth);

  const podiumLobbyGlass = new THREE.Mesh(
    new THREE.BoxGeometry(width * 1.02, podiumH * 0.64, depth * 1.02),
    curtainMat,
  );
  podiumLobbyGlass.position.y = podiumH * 0.68;
  dev.add(podiumLobbyGlass);

  const canopy = new THREE.Mesh(
    new THREE.BoxGeometry(width * 0.72, 0.055, depth * 0.38),
    mullionMetalMat,
  );
  canopy.position.set(0, podiumH * 0.82, depth * 0.66);
  canopy.castShadow = true;
  dev.add(canopy);

  const canopySoffit = new THREE.Mesh(
    new THREE.BoxGeometry(width * 0.68, 0.02, depth * 0.34),
    timberSoffitMat,
  );
  canopySoffit.position.set(0, podiumH * 0.79, depth * 0.66);
  dev.add(canopySoffit);

  // Enclosed Architectural Window Core (opaque photographic multi-bay curtain wall)
  const facadeCore = new THREE.Mesh(
    new THREE.BoxGeometry(width * 0.94, totalH - podiumH * 0.4, depth * 0.94),
    curtainMat,
  );
  facadeCore.position.y = podiumH * 0.4 + (totalH - podiumH * 0.4) / 2;
  facadeCore.castShadow = true;
  facadeCore.receiveShadow = true;
  dev.add(facadeCore);

  // Masonry / Stone Corner Piers & Vertical Pilasters (projecting past glazing for real relief depth)
  const halfW = width * 0.49;
  const halfD = depth * 0.49;
  [
    [-halfW, -halfD, true],
    [halfW, -halfD, true],
    [-halfW, halfD, true],
    [halfW, halfD, true],
    [-width * 0.18, halfD, false],
    [width * 0.18, halfD, false],
    [-width * 0.18, -halfD, false],
    [width * 0.18, -halfD, false],
  ].forEach(([cx, cz, isCorner]) => {
    const colW = isCorner ? 0.16 : 0.085;
    const pilaster = new THREE.Mesh(
      new THREE.BoxGeometry(colW, totalH, colW),
      isCorner ? claddingMat : concreteTrimMat,
    );
    pilaster.position.set(cx as number, totalH / 2, cz as number);
    dev.add(pilaster);
  });

  // Floor Slab Projections, Spandrel Masonry Bands & Recessed Balconies
  for (let i = 2; i < floors; i++) {
    const y = i * floorH;
    const hasBalcony = i % 2 === 0;
    const slabW = width * (hasBalcony ? 1.07 : 1.01);
    const slabD = depth * (hasBalcony ? 1.07 : 1.01);

    const slab = new THREE.Mesh(new THREE.BoxGeometry(slabW, 0.068, slabD), concreteTrimMat);
    slab.position.y = y;
    dev.add(slab);

    if (hasBalcony) {
      const soffit = new THREE.Mesh(new THREE.BoxGeometry(slabW * 0.96, 0.02, slabD * 0.96), timberSoffitMat);
      soffit.position.y = y - 0.035;
      dev.add(soffit);

      const railFront = new THREE.Mesh(
        new THREE.BoxGeometry(slabW * 0.86, 0.095, 0.016),
        balconyGlassMat,
      );
      railFront.position.set(0, y + 0.082, slabD / 2 - 0.015);
      dev.add(railFront);

      const capFront = new THREE.Mesh(
        new THREE.BoxGeometry(slabW * 0.87, 0.018, 0.026),
        mullionMetalMat,
      );
      capFront.position.set(0, y + 0.132, slabD / 2 - 0.015);
      dev.add(capFront);

      const railBack = railFront.clone();
      railBack.position.z = -slabD / 2 + 0.015;
      dev.add(railBack);
    }
  }

  // Rooftop Slate Penthouse Crown, Stone Coping Parapet & HVAC Louvered Screen
  const parapet = new THREE.Mesh(new THREE.BoxGeometry(width * 1.04, 0.14, depth * 1.04), concreteTrimMat);
  parapet.position.y = totalH + 0.07;
  parapet.castShadow = true;
  dev.add(parapet);

  const mechScreen = new THREE.Mesh(
    new THREE.BoxGeometry(width * 0.56, 0.3, depth * 0.56),
    roofSlateMat,
  );
  mechScreen.position.y = totalH + 0.28;
  mechScreen.castShadow = true;
  dev.add(mechScreen);

  const crownFascia = new THREE.Mesh(
    new THREE.BoxGeometry(width * 0.6, 0.045, depth * 0.6),
    mullionMetalMat,
  );
  crownFascia.position.y = totalH + 0.44;
  dev.add(crownFascia);

  if (isMobileDevice()) {
    dev.traverse((o) => {
      if (o instanceof THREE.Mesh) o.castShadow = false;
    });
  }
  mergeStaticMeshesByMaterial(dev, true);
  return dev;
}

/**
 * Builds a real-world contemporary architectural villa & residence using scanned limestone plaster,
 * weathered brick base piers, American walnut soffits, charcoal slate roof coping,
 * solar-reflective sliding glass walls, stone pool deck & landscape shrubs.
 */
export function createDetailedVilla(
  _stoneMap: THREE.Texture,
  _timberMap: THREE.Texture,
  _concreteMap: THREE.Texture,
): THREE.Group {
  const villa = new THREE.Group();

  const plasterSet = getScannedPbrSet("plastered_wall_02", 2, 1.5, true);
  const brickSet = getScannedPbrSet("brick_wall_003", 2, 1.5, false);
  const roofSet = getScannedPbrSet("grey_roof_01", 2, 2, false);
  const walnutSet = getScannedPbrSet("american_walnut_veneer", 2, 1, true);
  const facadeTex = getRealWindowCurtainTextures();

  const stucco = new THREE.MeshStandardMaterial({
    map: plasterSet.map,
    normalMap: plasterSet.normalMap,
    normalScale: new THREE.Vector2(0.5, 0.5),
    roughnessMap: plasterSet.roughnessMap,
    color: "#efe9de",
    roughness: 0.82,
  });

  const brickWall = new THREE.MeshStandardMaterial({
    map: brickSet.map,
    normalMap: brickSet.normalMap,
    normalScale: new THREE.Vector2(0.65, 0.65),
    roughnessMap: brickSet.roughnessMap,
    color: "#ebdfd5",
    roughness: 0.85,
  });

  const slateRoof = new THREE.MeshStandardMaterial({
    map: roofSet.map,
    normalMap: roofSet.normalMap,
    roughnessMap: roofSet.roughnessMap,
    color: "#bfc4ca",
    roughness: 0.78,
    metalness: 0.1,
  });

  const walnutSoffit = new THREE.MeshStandardMaterial({
    map: walnutSet.map,
    normalMap: walnutSet.normalMap,
    roughness: 0.52,
  });

  const bronzeMetal = new THREE.MeshStandardMaterial({
    color: "#1b1f24",
    roughness: 0.3,
    metalness: 0.84,
  });

  const realSliderGlass = new THREE.MeshStandardMaterial({
    map: makeScaledTexture(facadeTex.map, 1, 0.25, true),
    roughnessMap: makeScaledTexture(facadeTex.roughnessMap, 1, 0.25, false),
    bumpMap: makeScaledTexture(facadeTex.bumpMap, 1, 0.25, false),
    bumpScale: 0.025,
    roughness: 0.88,
    metalness: 0.36,
    envMapIntensity: 1.5,
  });

  const terraceGlass = new THREE.MeshPhysicalMaterial({
    color: "#1e2c38",
    roughness: 0.06,
    metalness: 0.2,
    clearcoat: 0.9,
    transparent: true,
    opacity: 0.44,
  });

  // Stone Terrace Plinth & Natural Dark Pebble-Lined Plunge Pool
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(2.65, 0.1, 2.05), stucco);
  plinth.position.y = 0.05;
  plinth.receiveShadow = true;
  plinth.castShadow = true;
  villa.add(plinth);

  const poolCoping = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.04, 0.78), slateRoof);
  poolCoping.position.set(0.58, 0.1, 0.52);
  villa.add(poolCoping);

  const poolWater = new THREE.Mesh(
    new THREE.BoxGeometry(1.1, 0.025, 0.66),
    new THREE.MeshPhysicalMaterial({
      color: "#195869",
      roughness: 0.05,
      metalness: 0.18,
      clearcoat: 1.0,
    }),
  );
  poolWater.position.set(0.58, 0.115, 0.52);
  villa.add(poolWater);

  // Ground-Floor Brickwork Wing + Glazed Living Pavilion
  const groundMass = new THREE.Mesh(new THREE.BoxGeometry(1.28, 0.5, 0.96), brickWall);
  groundMass.position.set(-0.5, 0.35, -0.3);
  groundMass.castShadow = true;
  groundMass.receiveShadow = true;
  villa.add(groundMass);

  const glassLiving = new THREE.Mesh(new THREE.BoxGeometry(1.04, 0.46, 0.8), realSliderGlass);
  glassLiving.position.set(0.46, 0.33, -0.26);
  glassLiving.castShadow = true;
  villa.add(glassLiving);

  // Cantilevered Floor Slab + Walnut Timber Soffit + Glass Terrace Guardrail
  const upperSlab = new THREE.Mesh(new THREE.BoxGeometry(2.26, 0.08, 1.26), stucco);
  upperSlab.position.set(0.02, 0.62, -0.15);
  upperSlab.castShadow = true;
  villa.add(upperSlab);

  const soffit = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.025, 1.2), walnutSoffit);
  soffit.position.set(0.02, 0.57, -0.15);
  villa.add(soffit);

  const terraceRail = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.12, 0.018), terraceGlass);
  terraceRail.position.set(0.55, 0.72, 0.44);
  villa.add(terraceRail);

  const upperMass = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.46, 0.86), stucco);
  upperMass.position.set(-0.24, 0.89, -0.22);
  upperMass.castShadow = true;
  villa.add(upperMass);

  const upperGlass = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.42, 0.82), realSliderGlass);
  upperGlass.position.set(0.5, 0.87, -0.18);
  upperGlass.castShadow = true;
  villa.add(upperGlass);

  // Architectural Pitched Slate / Copper Roof Canopy Overhang
  const roof = new THREE.Mesh(new THREE.BoxGeometry(2.34, 0.075, 1.36), slateRoof);
  roof.position.set(0.04, 1.15, -0.18);
  roof.castShadow = true;
  villa.add(roof);

  const fascia = new THREE.Mesh(new THREE.BoxGeometry(2.36, 0.025, 1.38), bronzeMetal);
  fascia.position.set(0.04, 1.12, -0.18);
  villa.add(fascia);

  const villaTrees = createRealisticTreesGroup(
    [
      { x: -1.06, y: 0.1, z: 0.62, scale: 0.34 },
      { x: 1.08, y: 0.1, z: -0.64, scale: 0.38 },
    ],
    _timberMap,
  );
  villa.add(villaTrees);

  if (isMobileDevice()) {
    villa.traverse((o) => {
      if (o instanceof THREE.Mesh) o.castShadow = false;
    });
  }
  mergeStaticMeshesByMaterial(villa, true);
  return villa;
}

/**
 * Interactive 5-storey Structural Cutaway Tower:
 * Uses real scanned concrete slabs, oak parquet apartment floorplates, dark solar glazing,
 * brickwork core walls, and clean selected-floor hairline accent rather than bright toy blocks.
 */
export function createStructuralCutawayTower(
  _stoneMap: THREE.Texture,
  _concreteMap: THREE.Texture,
  _timberMap: THREE.Texture,
): MultiFloorTowerController {
  const group = new THREE.Group();
  const totalFloors = 5;
  const floorHeight = 0.72;
  const baseTotalH = totalFloors * floorHeight;
  const floorGroups: THREE.Group[] = [];
  const floorOffsets = new Float32Array(totalFloors);
  const floorGlowMats: THREE.MeshBasicMaterial[] = [];
  let activeFloor: number | null = 3;

  const facadeTiles = getScannedPbrSet("concrete_tile_facade", 2, 1.5, true);
  const brickSet = getScannedPbrSet("brick_wall_003", 1.5, 2, false);
  const parquetSet = getScannedPbrSet("laminate_floor_02", 3, 2, true);
  const roofSet = getScannedPbrSet("grey_roof_01", 2, 2, false);

  const concreteMat = new THREE.MeshStandardMaterial({
    map: facadeTiles.map,
    normalMap: facadeTiles.normalMap,
    roughnessMap: facadeTiles.roughnessMap,
    color: "#ddd6ca",
    roughness: 0.8,
    metalness: 0.05,
  });
  const podiumStoneMat = new THREE.MeshStandardMaterial({
    map: brickSet.map,
    normalMap: brickSet.normalMap,
    roughnessMap: brickSet.roughnessMap,
    color: "#ebd8cc",
    roughness: 0.84,
  });
  const coreConcreteMat = new THREE.MeshStandardMaterial({
    map: facadeTiles.map,
    color: "#575550",
    roughness: 0.86,
    metalness: 0.06,
  });
  const aluminumMat = new THREE.MeshStandardMaterial({
    color: "#1e232b",
    roughness: 0.3,
    metalness: 0.84,
  });
  const oakFloorMat = new THREE.MeshStandardMaterial({
    map: parquetSet.map,
    normalMap: parquetSet.normalMap,
    roughnessMap: parquetSet.roughnessMap,
    color: "#e6dbc9",
    roughness: 0.65,
  });
  const wallMat = new THREE.MeshStandardMaterial({
    color: "#ebe5dc",
    roughness: 0.78,
  });
  const furnMat = new THREE.MeshStandardMaterial({
    color: "#52463d",
    roughness: 0.6,
    metalness: 0.08,
  });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: "#1e2f3d",
    roughness: 0.06,
    metalness: 0.25,
    clearcoat: 0.92,
    transparent: true,
    opacity: 0.34,
  });

  // Continuous central reinforced-concrete lift shaft & stairwell core
  const continuousCore = new THREE.Mesh(
    new THREE.BoxGeometry(0.66, baseTotalH + 0.92, 0.58),
    coreConcreteMat,
  );
  continuousCore.position.set(0, (baseTotalH + 0.92) / 2, -0.14);
  continuousCore.castShadow = true;
  continuousCore.receiveShadow = true;
  group.add(continuousCore);

  // 4 Structural corner columns connecting every slab visually
  [
    [-1.16, -0.92],
    [1.16, -0.92],
    [-1.16, 0.92],
    [1.16, 0.92],
  ].forEach(([cx, cz]) => {
    const columnTrack = new THREE.Mesh(
      new THREE.BoxGeometry(0.095, baseTotalH + 0.78, 0.095),
      concreteMat,
    );
    columnTrack.position.set(cx, (baseTotalH + 0.78) / 2, cz);
    columnTrack.castShadow = true;
    group.add(columnTrack);
  });

  // Brickwork Arrival Podium
  const podiumStep = new THREE.Mesh(new THREE.BoxGeometry(3.05, 0.14, 2.55), podiumStoneMat);
  podiumStep.position.y = 0.07;
  podiumStep.receiveShadow = true;
  group.add(podiumStep);

  for (let i = 0; i < totalFloors; i++) {
    const fg = new THREE.Group();
    const y = i * floorHeight;
    fg.position.y = y;

    const isPodium = i < 2;
    const slabW = isPodium ? 2.82 : 2.58;
    const slabD = isPodium ? 2.36 : 2.14;

    const slab = new THREE.Mesh(new THREE.BoxGeometry(slabW, 0.068, slabD), concreteMat);
    slab.position.y = 0.034;
    slab.castShadow = true;
    slab.receiveShadow = true;
    fg.add(slab);

    const fascia = new THREE.Mesh(new THREE.BoxGeometry(slabW + 0.02, 0.024, slabD + 0.02), aluminumMat);
    fascia.position.y = 0.014;
    fg.add(fascia);

    const oak = new THREE.Mesh(new THREE.BoxGeometry(2.18, 0.018, 1.78), oakFloorMat);
    oak.position.y = 0.074;
    fg.add(oak);

    const balconyRail = new THREE.Mesh(new THREE.BoxGeometry(slabW, 0.11, 0.02), glassMat);
    balconyRail.position.set(0, 0.12, slabD / 2 - 0.015);
    fg.add(balconyRail);

    const spineWall = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.27, 1.7), wallMat);
    spineWall.position.set(0.06, 0.21, 0);
    fg.add(spineWall);

    const crossWall = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.27, 0.055), wallMat);
    crossWall.position.set(0, 0.21, 0.18);
    fg.add(crossWall);

    const sofa = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.11, 0.24), furnMat);
    sofa.position.set(-0.56, 0.135, 0.52);
    fg.add(sofa);

    const dining = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.09, 0.24), furnMat);
    dining.position.set(0.56, 0.13, 0.5);
    fg.add(dining);

    const bed = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.1, 0.52), furnMat);
    bed.position.set(-0.58, 0.13, -0.48);
    fg.add(bed);

    // Thin edge selection ring (subtle gold on selected floor, transparent otherwise)
    const glowMat = new THREE.MeshBasicMaterial({
      color: i + 1 === activeFloor ? "#e0b376" : "#d8d0c4",
      transparent: true,
      opacity: i + 1 === activeFloor ? 0.52 : 0.0,
    });
    floorGlowMats.push(glowMat);
    const glowRim = new THREE.Mesh(new THREE.BoxGeometry(slabW + 0.03, 0.025, slabD + 0.03), glowMat);
    glowRim.position.y = 0.055;
    glowRim.userData.noMerge = true;
    fg.add(glowRim);

    const glassFront = new THREE.Mesh(new THREE.BoxGeometry(2.24, 0.31, 0.022), glassMat);
    glassFront.position.set(0, 0.225, 0.88);
    fg.add(glassFront);

    const glassBack = glassFront.clone();
    glassBack.position.z = -0.88;
    fg.add(glassBack);

    const glassLeft = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.31, 1.76), glassMat);
    glassLeft.position.set(-1.12, 0.225, 0);
    fg.add(glassLeft);

    const glassRight = glassLeft.clone();
    glassRight.position.x = 1.12;
    fg.add(glassRight);

    mergeStaticMeshesByMaterial(fg, true);
    floorGroups.push(fg);
    group.add(fg);
  }

  const slateCrown = new THREE.MeshStandardMaterial({
    map: roofSet.map,
    normalMap: roofSet.normalMap,
    color: "#bfc4ca",
    roughness: 0.8,
  });
  const crown = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.15, 2.26), concreteMat);
  crown.position.y = baseTotalH + 0.24;
  crown.castShadow = true;
  group.add(crown);

  const bulkhead = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.36, 1.16), slateCrown);
  bulkhead.position.y = baseTotalH + 0.48;
  bulkhead.castShadow = true;
  group.add(bulkhead);

  return {
    group,
    setActiveFloor(f: number | null) {
      activeFloor = f;
      floorGlowMats.forEach((m, idx) => {
        const isSel = f === idx + 1;
        m.color.set(isSel ? "#e0b376" : "#d8d0c4");
        m.opacity = isSel ? 0.55 : 0.0;
      });
    },
    update(dt: number) {
      const k = 1 - Math.exp(-8 * dt);
      for (let i = 0; i < totalFloors; i++) {
        let target = 0;
        if (activeFloor !== null) {
          if (i + 1 > activeFloor) target = 0.72;
          else if (i + 1 === activeFloor) target = 0.18;
        }
        floorOffsets[i] += (target - floorOffsets[i]) * k;
        floorGroups[i].position.y = i * floorHeight + floorOffsets[i];
      }
      crown.position.y = baseTotalH + 0.24 + (activeFloor !== null ? 0.72 : 0);
      bulkhead.position.y = baseTotalH + 0.48 + (activeFloor !== null ? 0.72 : 0);
    },
  };
}

/**
 * Transforms Scene 03 / Location into a realistic urban residential estate with scanned Poly Haven
 * asphalt roads, brick pavers, natural meadow grass, real brick & limestone mid-rise apartments,
 * contemporary villas, landscaped courtyard trees & street lamps — zero cartoon suburban houses.
 */
export function createNeighbourhoodEnvironment(
  stoneMap: THREE.Texture,
  timberMap: THREE.Texture,
  concreteMap: THREE.Texture,
  loadModelSafe: (url: string) => Promise<THREE.Group | null>,
  fitToHeight: (obj: THREE.Object3D, h: number) => THREE.Group,
): THREE.Group {
  const nb = new THREE.Group();
  nb.name = "neighbourhood-masterplan";

  const asphaltSet = getScannedPbrSet("asphalt_02", 8, 8, true);
  const paverSet = getScannedPbrSet("concrete_pavers_02", 8, 8, true);
  const lawnSet = getScannedPbrSet("grass_path_2", 7, 7, false);

  const asphaltMat = new THREE.MeshStandardMaterial({
    map: asphaltSet.map,
    normalMap: asphaltSet.normalMap,
    normalScale: new THREE.Vector2(0.7, 0.7),
    roughnessMap: asphaltSet.roughnessMap,
    color: "#c4c8cd",
    roughness: 0.9,
    metalness: 0.03,
  });
  const sidewalkMat = new THREE.MeshStandardMaterial({
    map: paverSet.map,
    normalMap: paverSet.normalMap,
    normalScale: new THREE.Vector2(0.55, 0.55),
    roughnessMap: paverSet.roughnessMap,
    color: "#e6dfd4",
    roughness: 0.82,
  });
  const curbMat = new THREE.MeshStandardMaterial({
    map: concreteMap,
    color: "#c5beb3",
    roughness: 0.84,
  });
  const lawnMat = new THREE.MeshStandardMaterial({
    map: lawnSet.map,
    normalMap: lawnSet.normalMap,
    normalScale: new THREE.Vector2(0.5, 0.5),
    roughnessMap: lawnSet.roughnessMap,
    color: "#d9e0ce",
    roughness: 0.92,
  });
  const boundaryMat = new THREE.MeshStandardMaterial({
    map: stoneMap,
    color: "#d5cbb8",
    roughness: 0.78,
  });
  const stripeMat = new THREE.MeshStandardMaterial({
    color: "#e5dfd4",
    roughness: 0.75,
  });

  // Ground estate platform base
  const basePlinth = new THREE.Mesh(new THREE.BoxGeometry(19.2, 0.24, 15.8), curbMat);
  basePlinth.position.y = 0.12;
  basePlinth.receiveShadow = true;
  nb.add(basePlinth);

  // Real scanned meadow turf & stone courtyard plaza
  const estateLawn = new THREE.Mesh(new THREE.BoxGeometry(15.2, 0.05, 12.2), lawnMat);
  estateLawn.position.y = 0.265;
  estateLawn.receiveShadow = true;
  nb.add(estateLawn);

  const centralPlaza = new THREE.Mesh(new THREE.BoxGeometry(8.6, 0.06, 7.6), sidewalkMat);
  centralPlaza.position.y = 0.27;
  centralPlaza.receiveShadow = true;
  nb.add(centralPlaza);

  // Scanned two-lane asphalt perimeter boulevard
  const roadSouth = new THREE.Mesh(new THREE.BoxGeometry(19.0, 0.03, 1.85), asphaltMat);
  roadSouth.position.set(0, 0.255, 6.45);
  roadSouth.receiveShadow = true;
  nb.add(roadSouth);

  const roadNorth = roadSouth.clone();
  roadNorth.position.z = -6.45;
  nb.add(roadNorth);

  const roadEast = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.03, 14.8), asphaltMat);
  roadEast.position.set(8.2, 0.255, 0);
  roadEast.receiveShadow = true;
  nb.add(roadEast);

  const roadWest = roadEast.clone();
  roadWest.position.x = -8.2;
  nb.add(roadWest);

  for (let lx = -7.2; lx <= 7.2; lx += 1.2) {
    const dashS = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.01, 0.08), stripeMat);
    dashS.position.set(lx, 0.275, 6.45);
    nb.add(dashS);

    const dashN = dashS.clone();
    dashN.position.z = -6.45;
    nb.add(dashN);
  }
  for (let pz = -3.0; pz <= 3.0; pz += 1.5) {
    const bayLine = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.01, 0.05), stripeMat);
    bayLine.position.set(6.95, 0.276, pz);
    nb.add(bayLine);
  }

  [
    { x: -3.8, z: 5.35, w: 6.2, d: 0.14 },
    { x: 3.8, z: 5.35, w: 6.2, d: 0.14 },
    { x: 0, z: -5.35, w: 13.8, d: 0.14 },
  ].forEach((bw) => {
    const wall = new THREE.Mesh(new THREE.BoxGeometry(bw.w, 0.36, bw.d), boundaryMat);
    wall.position.set(bw.x, 0.45, bw.z);
    wall.castShadow = true;
    wall.receiveShadow = true;
    nb.add(wall);
  });

  // Real-World Brick & Limestone Mid-Rise Residential Towers (mixing cladding & brickwork)
  [
    { w: 1.52, d: 1.38, f: 11, x: -3.0, z: -2.4, ry: 0.08, tint: "#e8e2d8", style: "limestone" as const },
    { w: 1.58, d: 1.32, f: 13, x: 3.0, z: -2.4, ry: -0.1, tint: "#ebdfd5", style: "brick" as const },
    { w: 1.4, d: 1.28, f: 9, x: -3.4, z: 1.9, ry: 0.15, tint: "#ebdfd5", style: "brick" as const },
    { w: 1.42, d: 1.28, f: 10, x: 3.4, z: 1.9, ry: -0.15, tint: "#ece7dd", style: "limestone" as const },
  ].forEach((t) => {
    const bldg = createPhotorealisticDevelopment(
      t.w,
      t.d,
      t.f,
      concreteMap,
      stoneMap,
      timberMap,
      t.tint,
      t.style,
    );
    bldg.position.set(t.x, 0.28, t.z);
    bldg.rotation.y = t.ry;
    nb.add(bldg);
  });

  // Contemporary Brick/Stucco Courtyard Villas (zero cartoonish pitched plastic roofs!)
  [
    { x: -0.2, z: -2.9, ry: 0, scale: 0.85 },
    { x: -0.1, z: 2.95, ry: Math.PI, scale: 0.88 },
    { x: -5.4, z: -0.35, ry: Math.PI / 2, scale: 0.84 },
    { x: 5.4, z: -0.35, ry: -Math.PI / 2, scale: 0.84 },
    // Outer park corner brick residences replacing Kenney suburban toy houses:
    { x: -6.0, z: -3.7, ry: 0.25, scale: 0.78 },
    { x: 5.9, z: -3.7, ry: -0.25, scale: 0.78 },
    { x: 5.9, z: 3.8, ry: Math.PI - 0.2, scale: 0.78 },
    { x: -6.0, z: 3.8, ry: Math.PI + 0.2, scale: 0.78 },
  ].forEach((v) => {
    const villa = createDetailedVilla(stoneMap, timberMap, concreteMap);
    villa.scale.setScalar(v.scale);
    villa.position.set(v.x, 0.28, v.z);
    villa.rotation.y = v.ry;
    nb.add(villa);
  });

  // Realistic multi-branch avenue & park trees
  const boulevardTrees = createRealisticTreesGroup(
    [
      { x: -5.5, y: 0.28, z: 4.85, scale: 0.52 },
      { x: -2.2, y: 0.28, z: 4.85, scale: 0.58 },
      { x: 2.2, y: 0.28, z: 4.85, scale: 0.55 },
      { x: 5.5, y: 0.28, z: 4.85, scale: 0.5 },
      { x: -5.5, y: 0.28, z: -4.85, scale: 0.54 },
      { x: -1.8, y: 0.28, z: -4.85, scale: 0.56 },
      { x: 1.8, y: 0.28, z: -4.85, scale: 0.56 },
      { x: 5.5, y: 0.28, z: -4.85, scale: 0.52 },
      { x: -6.7, y: 0.28, z: -1.8, scale: 0.48 },
      { x: -6.7, y: 0.28, z: 1.8, scale: 0.48 },
      { x: 6.7, y: 0.28, z: -1.8, scale: 0.48 },
      { x: 6.7, y: 0.28, z: 1.8, scale: 0.48 },
      { x: 0, y: 0.28, z: 0.2, scale: 0.62 },
    ],
    timberMap,
  );
  nb.add(boulevardTrees);

  // Boulevard Street Lamps along roads (Poly Haven CC0 street_lamp_01 on desktop; lightweight bronze poles on mobile)
  const lampPositions = [
    { x: -4.0, z: 5.2, ry: 0 },
    { x: 4.0, z: 5.2, ry: 0 },
    { x: -4.0, z: -5.2, ry: Math.PI },
    { x: 4.0, z: -5.2, ry: Math.PI },
  ];
  if (isMobileDevice()) {
    const poleMat = new THREE.MeshStandardMaterial({ color: "#20242c", roughness: 0.4, metalness: 0.8 });
    const bulbMat = new THREE.MeshBasicMaterial({ color: "#ffe5bd" });
    lampPositions.forEach((lp) => {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.04, 1.25, 6), poleMat);
      pole.position.set(lp.x, 0.28 + 0.625, lp.z);
      nb.add(pole);
      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 6), bulbMat);
      cap.position.set(lp.x, 0.28 + 1.28, lp.z);
      nb.add(cap);
    });
  } else {
    loadModelSafe("/models/street_lamp_01/street_lamp_01_1k.gltf").then((gltf) => {
      if (!gltf) return;
      lampPositions.forEach((lp) => {
        const lamp = fitToHeight(gltf, 1.35);
        lamp.position.set(lp.x, 0.28, lp.z);
        lamp.rotation.y = lp.ry;
        nb.add(lamp);
      });
    });
  }

  mergeStaticMeshesByMaterial(nb, true);
  return nb;
}
