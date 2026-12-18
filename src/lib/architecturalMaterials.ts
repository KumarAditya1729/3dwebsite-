"use client";

import * as THREE from "three";
import { isMobileDevice } from "./performanceEngine";

/**
 * Centralized PBR Architectural Material Library for Incredoo Architects.
 * Backed by authentic CC0 1K scanned Poly Haven texture sets (`diff`, `nor_gl`, `rough`, `ao`)
 * stored in `/public/textures/pbr/` rather than synthetic flat colors or canvas strokes.
 */

export type WoodFinishId = "walnut" | "smokedWalnut" | "oak" | "parquetFloor" | "teak";
export type StoneFinishId =
  | "whiteMarble"
  | "marbleTile"
  | "travertine"
  | "granite"
  | "concrete"
  | "facadeTile"
  | "plaster"
  | "paver"
  | "asphalt";
export type GlassFinishId = "clear" | "tinted" | "frosted" | "shower" | "balcony";
export type MetalFinishId = "brushedAluminium" | "stainlessSteel" | "matteBlack" | "brass" | "chrome";
export type FabricFinishId = "upholstery" | "curtain" | "carpet" | "leather" | "bedding";

export interface MaterialCatalogEntry {
  id: string;
  category: "Wood" | "Marble & Stone" | "Glass" | "Metal" | "Fabric & Leather";
  title: string;
  textureSet?: string;
  repeat?: [number, number];
  note: string;
}

export const ARCHITECTURAL_MATERIAL_CATALOG: MaterialCatalogEntry[] = [
  { id: "walnut", category: "Wood", title: "American Walnut Veneer", textureSet: "american_walnut_veneer", repeat: [2, 2], note: "Scanned walnut veneer with natural grain pores and satin oil sheen" },
  { id: "smokedWalnut", category: "Wood", title: "Smoked Walnut Cabinetry", textureSet: "smoked_walnut_veneer", repeat: [2, 2], note: "Deep smoked architectural joinery & wardrobe doors" },
  { id: "oak", category: "Wood", title: "European Oak Veneer", textureSet: "oak_veneer_01", repeat: [2, 2], note: "Quarter-sawn oak furniture trim & doors" },
  { id: "parquetFloor", category: "Wood", title: "Wide-Plank European Oak Floor", textureSet: "laminate_floor_02", repeat: [4, 2.5], note: "Real residential wide-plank engineered oak flooring" },
  { id: "teak", category: "Wood", title: "Exterior Teak Louvers", textureSet: "american_walnut_veneer", repeat: [1, 6], note: "Architectural exterior louver screens" },
  { id: "whiteMarble", category: "Marble & Stone", title: "Natural Calacatta Gold Marble", note: "Monolithic veined natural Italian marble for islands, backsplashes & vanities" },
  { id: "marbleTile", category: "Marble & Stone", title: "Large-Format Porcelain Tile", textureSet: "large_floor_tiles_02", repeat: [3, 2], note: "Large-format matte stone slabs for bathroom wet zones & balconies" },
  { id: "granite", category: "Marble & Stone", title: "Honed Basalt & Slate Tile", textureSet: "large_floor_tiles_02", repeat: [3.5, 2], note: "Slip-resistant dark architectural stone floor tile" },
  { id: "concrete", category: "Marble & Stone", title: "Architectural Formwork Concrete", textureSet: "concrete_wall_007", repeat: [2, 2], note: "Real poured concrete piers, slabs & structural cores" },
  { id: "facadeTile", category: "Marble & Stone", title: "Clad Exterior Concrete Tile Facade", textureSet: "concrete_tile_facade", repeat: [3, 5], note: "Modular exterior cladding panels with expansion joints" },
  { id: "travertine", category: "Marble & Stone", title: "Honed Travertine Stone", textureSet: "marble_01", repeat: [2.5, 1.8], note: "Ashlar travertine stone podiums, parapets & exterior terraces" },
  { id: "plaster", category: "Marble & Stone", title: "Fine Architectural Lime Plaster", textureSet: "painted_plaster_wall", repeat: [3, 1.5], note: "Smooth hand-troweled matte interior walls" },
  { id: "paver", category: "Marble & Stone", title: "Promenade Concrete Pavers", textureSet: "concrete_pavers_02", repeat: [12, 2], note: "Pedestrian estate sidewalks and arrival plaza" },
  { id: "asphalt", category: "Marble & Stone", title: "Real Exterior Asphalt Boulevard", textureSet: "asphalt_02", repeat: [14, 2], note: "Aggregate residential drive with subtle surface variation" },
  { id: "clear", category: "Glass", title: "Low-Iron Architectural Glazing", note: "Clear physical glass with Fresnel reflection & thickness" },
  { id: "tinted", category: "Glass", title: "Solar-Control Bronze Curtain Glass", note: "Reflective tower envelope glazing" },
  { id: "frosted", category: "Glass", title: "Acid-Etched Frosted Privacy Glass", note: "Etched interior partitioning" },
  { id: "shower", category: "Glass", title: "10mm Tempered Shower Enclosure Glass", note: "Crystal clear shower screen" },
  { id: "balcony", category: "Glass", title: "Laminated Safety Balcony Balustrade", note: "Double-laminated glass guardrail" },
  { id: "brushedAluminium", category: "Metal", title: "Anodized Champagne Aluminium", note: "Window frames, sliding mullions & louvers" },
  { id: "stainlessSteel", category: "Metal", title: "Brushed 304 Stainless Steel", note: "Refrigerator, range hood, linear drain & sink" },
  { id: "matteBlack", category: "Metal", title: "Powder-Coated Matte Iron", note: "Downlight trims & architectural mullions" },
  { id: "brass", category: "Metal", title: "Brushed Architectural Brass", note: "Door hardware, cabinet pulls & tower crown" },
  { id: "chrome", category: "Metal", title: "Polished Fixture Chrome", note: "Mixer faucets, showerhead & shower hinges" },
  { id: "upholstery", category: "Fabric & Leather", title: "Natural Rough Linen Upholstery", textureSet: "rough_linen", repeat: [4, 4], note: "Headboard cushions & natural fabric wrap" },
  { id: "curtain", category: "Fabric & Leather", title: "Sheer Linen Curtain Drapery", textureSet: "rough_linen", repeat: [3, 4], note: "Pleated sheer floor-to-ceiling curtains" },
  { id: "carpet", category: "Fabric & Leather", title: "Herringbone Wool Area Rug", textureSet: "poly_wool_herringbone", repeat: [4, 3], note: "Woven residential rug" },
  { id: "leather", category: "Fabric & Leather", title: "Full-Grain Saddle Leather", note: "Aniline cognac accent upholstery" },
  { id: "bedding", category: "Fabric & Leather", title: "Cotton Percale Quilted Bedding", textureSet: "rough_linen", repeat: [4, 4], note: "Crisp layered duvet & pillows" },
];

interface LoadedPbrSet {
  map: THREE.Texture;
  normalMap: THREE.Texture;
  roughnessMap: THREE.Texture;
  aoMap?: THREE.Texture;
}

interface BaseTextureEntry {
  source: THREE.TextureSource<unknown>;
  loaded: boolean;
  waiters: THREE.Texture[];
}

const baseTextureCache = new Map<string, BaseTextureEntry>();
const pbrTextureCache = new Map<string, LoadedPbrSet>();
const sharedLoader = typeof window !== "undefined" ? new THREE.TextureLoader() : null;

export function resizeImageToCanvas(
  img: CanvasImageSource & { width?: number; height?: number; naturalWidth?: number; naturalHeight?: number },
  maxDim: number,
): HTMLCanvasElement | null {
  if (typeof document === "undefined" || maxDim <= 0) return null;
  const w = img.naturalWidth || img.width || 0;
  const h = img.naturalHeight || img.height || 0;
  if (!w || !h || (w <= maxDim && h <= maxDim)) return null;
  const scale = maxDim / Math.max(w, h);
  const nw = Math.max(16, Math.round(w * scale));
  const nh = Math.max(16, Math.round(h * scale));
  const canvas = document.createElement("canvas");
  canvas.width = nw;
  canvas.height = nh;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  ctx.drawImage(img, 0, 0, nw, nh);
  return canvas;
}

export function downscaleTextureIfLarger(tex: THREE.Texture, maxDim: number): void {
  const img = tex.image as
    | (CanvasImageSource & {
        width?: number;
        height?: number;
        naturalWidth?: number;
        naturalHeight?: number;
        close?: () => void;
      })
    | null
    | undefined;
  if (!img) return;
  const resized = resizeImageToCanvas(img, maxDim);
  if (resized) {
    if (typeof ImageBitmap !== "undefined" && img instanceof ImageBitmap) {
      img.close();
    }
    tex.image = resized;
    tex.needsUpdate = true;
  }
}

export function getTextureMaxSize(kind: "color" | "normal" | "utility"): number {
  const mobile = isMobileDevice();
  if (kind === "utility") return mobile ? 256 : 512;
  return mobile ? 512 : 1024;
}

export function loadSharedRepeatTexture(
  url: string,
  srgb: boolean,
  rx: number,
  ry: number,
  kind: "color" | "normal" | "utility" = srgb ? "color" : "normal",
): THREE.Texture {
  if (!sharedLoader) return new THREE.Texture();

  const mobile = isMobileDevice();
  const maxDim = getTextureMaxSize(kind);
  const cacheKey = `${url}:${maxDim}`;
  const anisotropy = mobile ? 2 : 4;

  let entry = baseTextureCache.get(cacheKey);
  if (!entry) {
    const entryObj: BaseTextureEntry = {
      source: new THREE.TextureSource(null),
      loaded: false,
      waiters: [],
    };
    entry = entryObj;
    baseTextureCache.set(cacheKey, entryObj);

    sharedLoader.load(url, (loadedTex) => {
      const img = loadedTex.image as
        | (CanvasImageSource & { width?: number; height?: number; naturalWidth?: number; naturalHeight?: number })
        | null;
      const resized = img ? resizeImageToCanvas(img, maxDim) : null;
      entryObj.source.data = resized ?? img;
      entryObj.source.needsUpdate = true;
      entryObj.loaded = true;
      for (const tex of entryObj.waiters) {
        tex.needsUpdate = true;
      }
      entryObj.waiters.length = 0;
    });
  }

  const tex = new THREE.Texture();
  tex.source = entry.source;
  tex.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(rx, ry);
  tex.anisotropy = anisotropy;

  if (entry.loaded) {
    tex.needsUpdate = true;
  } else {
    entry.waiters.push(tex);
  }
  return tex;
}

export function getScannedPbrSet(
  setName: string,
  repeatX = 2,
  repeatY = 2,
  includeAo = true,
): LoadedPbrSet {
  const mobile = isMobileDevice();
  const effectiveAo = includeAo && !mobile;
  const key = `${setName}:${repeatX}:${repeatY}:${effectiveAo ? 1 : 0}`;
  const cached = pbrTextureCache.get(key);
  if (cached) return cached;

  const base = `/textures/pbr/${setName}`;
  const bundle: LoadedPbrSet = {
    map: loadSharedRepeatTexture(`${base}/diff_1k.jpg`, true, repeatX, repeatY, "color"),
    normalMap: loadSharedRepeatTexture(`${base}/nor_gl_1k.jpg`, false, repeatX, repeatY, "normal"),
    roughnessMap: loadSharedRepeatTexture(`${base}/rough_1k.jpg`, false, repeatX, repeatY, "utility"),
    aoMap: effectiveAo
      ? loadSharedRepeatTexture(`${base}/ao_1k.jpg`, false, repeatX, repeatY, "utility")
      : undefined,
  };
  pbrTextureCache.set(key, bundle);
  return bundle;
}

export interface CalacattaMarbleBundle {
  map: THREE.Texture;
  normalMap: THREE.Texture;
  roughnessMap: THREE.Texture;
}

let calacattaCache: CalacattaMarbleBundle | null = null;

function marbleHash(ix: number, iy: number, period: number): number {
  const px = ((ix % period) + period) % period;
  const py = ((iy % period) + period) % period;
  const n = Math.sin(px * 127.1 + py * 311.7 + 42.3) * 43758.5453123;
  return n - Math.floor(n);
}

function periodicNoise(u: number, v: number, period: number): number {
  const x = u * period;
  const y = v * period;
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const sx = fx * fx * (3 - 2 * fx);
  const sy = fy * fy * (3 - 2 * fy);
  const n00 = marbleHash(ix, iy, period);
  const n10 = marbleHash(ix + 1, iy, period);
  const n01 = marbleHash(ix, iy + 1, period);
  const n11 = marbleHash(ix + 1, iy + 1, period);
  const nx0 = n00 + (n10 - n00) * sx;
  const nx1 = n01 + (n11 - n01) * sx;
  return nx0 + (nx1 - nx0) * sy;
}

function periodicFbm(u: number, v: number): number {
  let sum = 0;
  let amp = 0.52;
  let freq = 4;
  for (let i = 0; i < 4; i++) {
    sum += amp * periodicNoise(u, v, freq);
    freq *= 2;
    amp *= 0.48;
  }
  return sum;
}

/**
 * Generates seamless 1024px (512px mobile) monolithic Calacatta Gold Italian marble maps
 * so islands, backsplashes, and bathroom counters render as continuous veined stone slabs
 * rather than ashlar masonry blocks.
 */
export function getCalacattaMarbleTextures(): CalacattaMarbleBundle {
  if (calacattaCache) return calacattaCache;
  if (typeof document === "undefined") {
    return {
      map: new THREE.Texture(),
      normalMap: new THREE.Texture(),
      roughnessMap: new THREE.Texture(),
    };
  }

  const size = isMobileDevice() ? 512 : 1024;
  const colorCanvas = document.createElement("canvas");
  colorCanvas.width = size;
  colorCanvas.height = size;
  const cCtx = colorCanvas.getContext("2d")!;

  const roughCanvas = document.createElement("canvas");
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext("2d")!;

  const normCanvas = document.createElement("canvas");
  normCanvas.width = size;
  normCanvas.height = size;
  const nCtx = normCanvas.getContext("2d")!;

  const cImg = cCtx.createImageData(size, size);
  const rImg = rCtx.createImageData(size, size);
  const nImg = nCtx.createImageData(size, size);

  const heightField = new Float32Array(size * size);

  for (let y = 0; y < size; y++) {
    const v = y / size;
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const idx = y * size + x;
      const p = idx * 4;

      const warpX = periodicFbm(u + 0.13, v + 0.37) * 0.45;
      const warpY = periodicFbm(u + 0.61, v + 0.19) * 0.45;
      const f1 = periodicFbm(u + warpX, v + warpY);
      const f2 = periodicFbm(u * 2 + warpY * 0.7, v * 2 - warpX * 0.7);

      // Primary and secondary mineral vein ridges
      const diagonal = Math.sin((u * 2.0 + v * 1.0 + f1 * 2.4) * Math.PI * 2);
      const primaryVein = Math.pow(1 - Math.min(1, Math.abs(diagonal)), 6.5);
      const fineBranch = Math.pow(
        1 - Math.min(1, Math.abs(Math.sin((u * 3.0 - v * 2.0 + f2 * 2.9) * Math.PI * 2))),
        9.0,
      );
      const goldTrace = Math.pow(Math.max(0, primaryVein * (0.4 + 0.6 * f2)), 1.4);
      const cloudSoft = (f1 - 0.48) * 14;

      const veinMix = Math.min(1, primaryVein * 0.75 + fineBranch * 0.48);

      // Warm ivory base (#f6f2eb) -> cool slate-grey vein (#8d939c) + warm gold oxide (#c4a36e)
      const r = Math.max(110, Math.min(255, 246 + cloudSoft - veinMix * 96 + goldTrace * 26));
      const g = Math.max(110, Math.min(255, 242 + cloudSoft - veinMix * 98 + goldTrace * 12));
      const b = Math.max(105, Math.min(255, 235 + cloudSoft - veinMix * 92 - goldTrace * 18));

      cImg.data[p] = r;
      cImg.data[p + 1] = g;
      cImg.data[p + 2] = b;
      cImg.data[p + 3] = 255;

      // Honed stone roughness: slightly duller along crystalline veins
      const roughVal = Math.round(52 + veinMix * 66 + Math.abs(f2 - 0.5) * 24);
      rImg.data[p] = roughVal;
      rImg.data[p + 1] = roughVal;
      rImg.data[p + 2] = roughVal;
      rImg.data[p + 3] = 255;

      heightField[idx] = 0.5 - veinMix * 0.25 + (f2 - 0.5) * 0.08;
    }
  }

  for (let y = 0; y < size; y++) {
    const ym = (y - 1 + size) % size;
    const yp = (y + 1) % size;
    for (let x = 0; x < size; x++) {
      const xm = (x - 1 + size) % size;
      const xp = (x + 1) % size;
      const idx = y * size + x;
      const p = idx * 4;
      const dx = (heightField[y * size + xp] - heightField[y * size + xm]) * 2.4;
      const dy = (heightField[yp * size + x] - heightField[ym * size + x]) * 2.4;
      const invLen = 1 / Math.sqrt(dx * dx + dy * dy + 1);
      nImg.data[p] = Math.round((-dx * invLen * 0.5 + 0.5) * 255);
      nImg.data[p + 1] = Math.round((-dy * invLen * 0.5 + 0.5) * 255);
      nImg.data[p + 2] = Math.round((invLen * 0.5 + 0.5) * 255);
      nImg.data[p + 3] = 255;
    }
  }

  cCtx.putImageData(cImg, 0, 0);
  rCtx.putImageData(rImg, 0, 0);
  nCtx.putImageData(nImg, 0, 0);

  const configureTex = (canvas: HTMLCanvasElement, srgb: boolean): THREE.CanvasTexture => {
    const t = new THREE.CanvasTexture(canvas);
    t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(1.35, 1.35);
    t.anisotropy = isMobileDevice() ? 2 : 4;
    t.needsUpdate = true;
    return t;
  };

  calacattaCache = {
    map: configureTex(colorCanvas, true),
    roughnessMap: configureTex(roughCanvas, false),
    normalMap: configureTex(normCanvas, false),
  };
  return calacattaCache;
}

export interface ArchitecturalMaterialPalette {
  wood: Record<WoodFinishId, THREE.MeshStandardMaterial>;
  stone: Record<StoneFinishId, THREE.MeshStandardMaterial>;
  glass: Record<GlassFinishId, THREE.MeshPhysicalMaterial>;
  metal: Record<MetalFinishId, THREE.MeshStandardMaterial>;
  fabric: Record<FabricFinishId, THREE.MeshPhysicalMaterial>;
  dispose: () => void;
}

function makeScannedStandard(
  setName: string,
  repeat: [number, number],
  opts: {
    tint?: string;
    roughness?: number;
    metalness?: number;
    normalScale?: number;
    aoIntensity?: number;
    envIntensity?: number;
  } = {},
): THREE.MeshStandardMaterial {
  const maps = getScannedPbrSet(setName, repeat[0], repeat[1]);
  const ns = opts.normalScale ?? 0.65;
  return new THREE.MeshStandardMaterial({
    map: maps.map,
    normalMap: maps.normalMap,
    normalScale: new THREE.Vector2(ns, ns),
    roughnessMap: maps.roughnessMap,
    aoMap: maps.aoMap,
    aoMapIntensity: opts.aoIntensity ?? 0.24,
    color: opts.tint ?? "#ffffff",
    roughness: opts.roughness ?? 0.95,
    metalness: opts.metalness ?? 0.03,
    envMapIntensity: opts.envIntensity ?? 1.0,
  });
}

/**
 * Instantiates the full photo-scanned PBR architectural material palette sharing
 * cached Poly Haven 1K diffuse, normal, roughness, and ambient occlusion maps.
 */
export function createArchitecturalMaterialPalette(): ArchitecturalMaterialPalette {
  const wood: Record<WoodFinishId, THREE.MeshStandardMaterial> = {
    walnut: makeScannedStandard("american_walnut_veneer", [2, 2], {
      tint: "#efeae4",
      roughness: 0.72,
      normalScale: 0.55,
    }),
    smokedWalnut: makeScannedStandard("smoked_walnut_veneer", [2, 2], {
      tint: "#eae4dd",
      roughness: 0.68,
      normalScale: 0.55,
    }),
    oak: makeScannedStandard("oak_veneer_01", [2, 2], {
      tint: "#f7f3ed",
      roughness: 0.78,
      normalScale: 0.5,
    }),
    parquetFloor: makeScannedStandard("laminate_floor_02", [4, 2.5], {
      tint: "#f5f0e9",
      roughness: 0.62,
      normalScale: 0.35,
      aoIntensity: 0.18,
      envIntensity: 1.0,
    }),
    teak: makeScannedStandard("american_walnut_veneer", [1, 6], {
      tint: "#e6ccb2",
      roughness: 0.82,
      normalScale: 0.6,
    }),
  };

  const calacatta = getCalacattaMarbleTextures();

  const stone: Record<StoneFinishId, THREE.MeshStandardMaterial> = {
    whiteMarble: new THREE.MeshStandardMaterial({
      map: calacatta.map,
      normalMap: calacatta.normalMap,
      normalScale: new THREE.Vector2(0.18, 0.18),
      roughnessMap: calacatta.roughnessMap,
      color: "#ffffff",
      roughness: 0.9,
      metalness: 0.02,
      envMapIntensity: 1.24,
    }),
    marbleTile: makeScannedStandard("large_floor_tiles_02", [3, 2], {
      tint: "#f4f1eb",
      roughness: 0.42,
      normalScale: 0.28,
      aoIntensity: 0.18,
      envIntensity: 1.04,
    }),
    granite: makeScannedStandard("large_floor_tiles_02", [3.5, 2], {
      tint: "#696e75",
      roughness: 0.46,
      normalScale: 0.32,
      aoIntensity: 0.22,
      envIntensity: 0.96,
    }),
    concrete: makeScannedStandard("concrete_wall_007", [2, 2], {
      tint: "#eae6de",
      roughness: 0.88,
      normalScale: 0.48,
      aoIntensity: 0.24,
    }),
    facadeTile: makeScannedStandard("concrete_tile_facade", [3, 5], {
      tint: "#f2eee6",
      roughness: 0.84,
      normalScale: 0.55,
      aoIntensity: 0.24,
    }),
    travertine: makeScannedStandard("marble_01", [2.5, 1.8], {
      tint: "#ece2d3",
      roughness: 0.44,
      normalScale: 0.28,
      aoIntensity: 0.18,
      envIntensity: 1.02,
    }),
    plaster: makeScannedStandard("painted_plaster_wall", [3, 1.5], {
      tint: "#f5f1ea",
      roughness: 0.86,
      normalScale: 0.32,
      aoIntensity: 0.16,
    }),
    paver: makeScannedStandard("concrete_pavers_02", [14, 2], {
      tint: "#ece5d9",
      roughness: 0.88,
      normalScale: 0.7,
    }),
    asphalt: makeScannedStandard("asphalt_02", [14, 2], {
      tint: "#c8cbd0",
      roughness: 0.92,
      normalScale: 0.8,
    }),
  };

  const glass: Record<GlassFinishId, THREE.MeshPhysicalMaterial> = {
    clear: new THREE.MeshPhysicalMaterial({
      color: "#d9e9ee",
      roughness: 0.04,
      metalness: 0.08,
      ior: 1.52,
      reflectivity: 0.85,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      transparent: true,
      opacity: 0.24,
      envMapIntensity: 1.4,
    }),
    tinted: new THREE.MeshPhysicalMaterial({
      color: "#7c94a3",
      roughness: 0.05,
      metalness: 0.22,
      ior: 1.52,
      reflectivity: 0.95,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
      transparent: true,
      opacity: 0.4,
      envMapIntensity: 1.55,
    }),
    frosted: new THREE.MeshPhysicalMaterial({
      color: "#dde6e6",
      roughness: 0.44,
      metalness: 0.05,
      clearcoat: 0.3,
      transparent: true,
      opacity: 0.62,
    }),
    shower: new THREE.MeshPhysicalMaterial({
      color: "#d2e8e6",
      roughness: 0.04,
      metalness: 0.08,
      ior: 1.52,
      clearcoat: 1.0,
      transparent: true,
      opacity: 0.28,
      envMapIntensity: 1.35,
    }),
    balcony: new THREE.MeshPhysicalMaterial({
      color: "#bdd6de",
      roughness: 0.06,
      metalness: 0.16,
      ior: 1.52,
      clearcoat: 0.95,
      transparent: true,
      opacity: 0.38,
      envMapIntensity: 1.35,
    }),
  };

  const metal: Record<MetalFinishId, THREE.MeshStandardMaterial> = {
    brushedAluminium: new THREE.MeshStandardMaterial({
      color: "#6e7680",
      roughness: 0.28,
      metalness: 0.86,
      envMapIntensity: 1.2,
    }),
    stainlessSteel: new THREE.MeshStandardMaterial({
      color: "#cfd5dc",
      roughness: 0.22,
      metalness: 0.92,
      envMapIntensity: 1.35,
    }),
    matteBlack: new THREE.MeshStandardMaterial({
      color: "#1c2026",
      roughness: 0.4,
      metalness: 0.68,
      envMapIntensity: 0.9,
    }),
    brass: new THREE.MeshStandardMaterial({
      color: "#c4a06d",
      roughness: 0.24,
      metalness: 0.9,
      envMapIntensity: 1.3,
    }),
    chrome: new THREE.MeshStandardMaterial({
      color: "#f2f5f8",
      roughness: 0.025,
      metalness: 0.99,
      envMapIntensity: 1.65,
    }),
  };

  const linenMaps = getScannedPbrSet("rough_linen", 4, 4);
  const velvetMaps = getScannedPbrSet("velour_velvet", 3.5, 3.5);
  const rugMaps = getScannedPbrSet("poly_wool_herringbone", 4, 3);

  const fabric: Record<FabricFinishId, THREE.MeshPhysicalMaterial> = {
    upholstery: new THREE.MeshPhysicalMaterial({
      normalMap: velvetMaps.normalMap,
      normalScale: new THREE.Vector2(0.4, 0.4),
      roughnessMap: velvetMaps.roughnessMap,
      aoMap: velvetMaps.aoMap,
      aoMapIntensity: 0.2,
      color: "#dfd5c6",
      roughness: 0.88,
      metalness: 0,
      sheen: 0.65,
      sheenRoughness: 0.65,
      sheenColor: new THREE.Color("#f7efe4"),
    }),
    curtain: new THREE.MeshPhysicalMaterial({
      normalMap: linenMaps.normalMap,
      normalScale: new THREE.Vector2(0.32, 0.32),
      color: "#efe6d8",
      roughness: 0.9,
      metalness: 0,
      sheen: 0.4,
      transparent: true,
      opacity: 0.88,
    }),
    carpet: new THREE.MeshPhysicalMaterial({
      map: rugMaps.map,
      normalMap: rugMaps.normalMap,
      normalScale: new THREE.Vector2(0.45, 0.45),
      roughnessMap: rugMaps.roughnessMap,
      aoMap: rugMaps.aoMap,
      aoMapIntensity: 0.25,
      color: "#eee8de",
      roughness: 0.94,
      metalness: 0,
      sheen: 0.35,
    }),
    leather: new THREE.MeshPhysicalMaterial({
      color: "#5e4332",
      roughness: 0.44,
      metalness: 0.04,
      clearcoat: 0.16,
      envMapIntensity: 1.0,
    }),
    bedding: new THREE.MeshPhysicalMaterial({
      normalMap: linenMaps.normalMap,
      normalScale: new THREE.Vector2(0.28, 0.28),
      color: "#f4efe6",
      roughness: 0.86,
      metalness: 0,
      sheen: 0.45,
    }),
  };

  return {
    wood,
    stone,
    glass,
    metal,
    fabric,
    dispose() {
      Object.values(wood).forEach((m) => m.dispose());
      Object.values(stone).forEach((m) => m.dispose());
      Object.values(glass).forEach((m) => m.dispose());
      Object.values(metal).forEach((m) => m.dispose());
      Object.values(fabric).forEach((m) => m.dispose());
    },
  };
}
