"use client";

import * as THREE from "three";
import { getCalacattaMarbleTextures, loadSharedRepeatTexture } from "@/lib/architecturalMaterials";

export type ArchitecturalMaterialId =
  | "concrete"
  | "marble"
  | "timber"
  | "glass"
  | "stone"
  | "metal";

export interface MaterialSpec {
  id: ArchitecturalMaterialId;
  name: string;
  subtitle: string;
  finishNote: string;
  color: string;
  roughness: number;
  metalness: number;
  bumpScale: number;
  transmission?: number;
  opacity?: number;
}

export const MATERIAL_SPECS: Record<ArchitecturalMaterialId, MaterialSpec> = {
  concrete: {
    id: "concrete",
    name: "Concrete",
    subtitle: "Board-Formed Architectural Concrete",
    finishNote: "Scanned Poly Haven concrete wall with natural formwork texture",
    color: "#ece9e2",
    roughness: 0.86,
    metalness: 0.04,
    bumpScale: 0.025,
  },
  marble: {
    id: "marble",
    name: "Marble",
    subtitle: "Honed Natural Calacatta Marble",
    finishNote: "Scanned natural veined marble with satin mineral polish",
    color: "#ffffff",
    roughness: 0.24,
    metalness: 0.04,
    bumpScale: 0.01,
  },
  timber: {
    id: "timber",
    name: "Timber",
    subtitle: "American & European Walnut",
    finishNote: "Scanned hardwood grain soffit and acoustic wall cladding",
    color: "#efe6dc",
    roughness: 0.56,
    metalness: 0.04,
    bumpScale: 0.022,
  },
  glass: {
    id: "glass",
    name: "Glass",
    subtitle: "Low-Iron Architectural Glazing",
    finishNote: "High clarity curtain wall with subtle bronze-tinted reflection",
    color: "#d9e3e0",
    roughness: 0.08,
    metalness: 0.14,
    bumpScale: 0.002,
    opacity: 0.36,
  },
  stone: {
    id: "stone",
    name: "Stone",
    subtitle: "Venetian Plaster & Travertine Stone",
    finishNote: "Scanned architectural stone & fine lime plaster finish",
    color: "#f6f2ea",
    roughness: 0.74,
    metalness: 0.03,
    bumpScale: 0.024,
  },
  metal: {
    id: "metal",
    name: "Metal",
    subtitle: "Brushed Architectural Bronze",
    finishNote: "Anodized metallic mullion and hardware finish",
    color: "#9e7e57",
    roughness: 0.34,
    metalness: 0.85,
    bumpScale: 0.014,
  },
};

export type LightingPresetId = "morning" | "afternoon" | "golden" | "night";

export interface LightingPreset {
  id: LightingPresetId;
  label: string;
  timeLabel: string;
  sunPosition: [number, number, number];
  sunColor: string;
  sunIntensity: number;
  skyFillColor: string;
  groundBounceColor: string;
  hemiIntensity: number;
  ambientColor: string;
  ambientIntensity: number;
  skyTop: string;
  skyHorizon: string;
  coveIntensity: number;
  fogColor: string;
  exposure: number;
  starIntensity: number;
  mieStrength: number;
}

export const LIGHTING_PRESETS: Record<LightingPresetId, LightingPreset> = {
  morning: {
    id: "morning",
    label: "Morning",
    timeLabel: "07:45 · Crisp East Light",
    sunPosition: [42, 22, 24],
    sunColor: "#fff3dc",
    sunIntensity: 3.0,
    skyFillColor: "#8cb4dc",
    groundBounceColor: "#6e6456",
    hemiIntensity: 0.48,
    ambientColor: "#8cb4dc",
    ambientIntensity: 0.16,
    skyTop: "#4a78a8",
    skyHorizon: "#f2e5d4",
    coveIntensity: 0.55,
    fogColor: "#efe3d3",
    exposure: 1.05,
    starIntensity: 0.0,
    mieStrength: 0.45,
  },
  afternoon: {
    id: "afternoon",
    label: "Afternoon",
    timeLabel: "13:30 · High Daylight",
    sunPosition: [18, 44, 24],
    sunColor: "#fffbf2",
    sunIntensity: 3.3,
    skyFillColor: "#9ac0e3",
    groundBounceColor: "#6b685f",
    hemiIntensity: 0.52,
    ambientColor: "#9ac0e3",
    ambientIntensity: 0.16,
    skyTop: "#3a6fa3",
    skyHorizon: "#dce8f2",
    coveIntensity: 0.25,
    fogColor: "#dce8f2",
    exposure: 1.02,
    starIntensity: 0.0,
    mieStrength: 0.28,
  },
  golden: {
    id: "golden",
    label: "Golden Hour",
    timeLabel: "17:50 · Warm Low Sun",
    sunPosition: [-40, 11, 24],
    sunColor: "#ffb26b",
    sunIntensity: 2.9,
    skyFillColor: "#647c9e",
    groundBounceColor: "#4a3a2f",
    hemiIntensity: 0.46,
    ambientColor: "#647c9e",
    ambientIntensity: 0.14,
    skyTop: "#1e2d45",
    skyHorizon: "#e69b5c",
    coveIntensity: 1.85,
    fogColor: "#d9925a",
    exposure: 1.08,
    starIntensity: 0.12,
    mieStrength: 0.72,
  },
  night: {
    id: "night",
    label: "Night",
    timeLabel: "21:15 · Architectural Cove Lighting",
    sunPosition: [-26, 30, -20],
    sunColor: "#88a8d8",
    sunIntensity: 0.75,
    skyFillColor: "#243550",
    groundBounceColor: "#14171d",
    hemiIntensity: 0.22,
    ambientColor: "#243550",
    ambientIntensity: 0.1,
    skyTop: "#070b14",
    skyHorizon: "#182235",
    coveIntensity: 4.2,
    fogColor: "#162033",
    exposure: 1.12,
    starIntensity: 1.0,
    mieStrength: 0.16,
  },
};

const textureCache = new Map<string, { map: THREE.Texture; bumpMap: THREE.Texture }>();

function loadScannedPair(
  setName: string,
  rx: number,
  ry: number,
): { map: THREE.Texture; bumpMap: THREE.Texture } {
  if (typeof window === "undefined") {
    return { map: new THREE.Texture(), bumpMap: new THREE.Texture() };
  }
  const map = loadSharedRepeatTexture(`/textures/pbr/${setName}/diff_1k.jpg`, true, rx, ry, "color");
  const bumpMap = loadSharedRepeatTexture(`/textures/pbr/${setName}/rough_1k.jpg`, false, rx, ry, "utility");
  return { map, bumpMap };
}

function seededNoise(x: number, y: number): number {
  const n = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
  return n - Math.floor(n);
}

export function getProceduralMaterialMaps(
  id: ArchitecturalMaterialId,
): { map: THREE.Texture; bumpMap: THREE.Texture } {
  if (typeof document === "undefined") {
    throw new Error("getProceduralMaterialMaps requires a browser DOM context.");
  }

  const cached = textureCache.get(id);
  if (cached) return cached;

  if (id === "marble") {
    const calacatta = getCalacattaMarbleTextures();
    const pair = { map: calacatta.map, bumpMap: calacatta.roughnessMap };
    textureCache.set(id, pair);
    return pair;
  }

  const scannedMap: Partial<Record<ArchitecturalMaterialId, string>> = {
    timber: "american_walnut_veneer",
    stone: "painted_plaster_wall",
    concrete: "concrete_wall_007",
  };
  const setName = scannedMap[id];
  if (setName) {
    const pair = loadScannedPair(setName, 3, 2);
    textureCache.set(id, pair);
    return pair;
  }

  const size = 256;
  const colorCanvas = document.createElement("canvas");
  colorCanvas.width = size;
  colorCanvas.height = size;
  const ctx = colorCanvas.getContext("2d")!;

  const bumpCanvas = document.createElement("canvas");
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bctx = bumpCanvas.getContext("2d")!;

  const spec = MATERIAL_SPECS[id];
  ctx.fillStyle = spec.color;
  ctx.fillRect(0, 0, size, size);
  bctx.fillStyle = "#808080";
  bctx.fillRect(0, 0, size, size);

  if (id === "concrete") {
    // Soft architectural poured concrete mottling (no harsh scanlines)
    for (let i = 0; i < 65; i++) {
      const cx = seededNoise(i, 10) * size;
      const cy = seededNoise(i, 11) * size;
      const rad = 22 + seededNoise(i, 12) * 44;
      const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, rad);
      const tone = seededNoise(i, 13) > 0.5 ? "244,240,234" : "118,112,102";
      grad.addColorStop(0, `rgba(${tone},0.055)`);
      grad.addColorStop(1, `rgba(${tone},0)`);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, size, size);
    }
    for (let i = 0; i < 520; i++) {
      const x = seededNoise(i, 2) * size;
      const y = seededNoise(i, 3) * size;
      const r = 0.7 + seededNoise(i, 4) * 1.4;
      ctx.fillStyle = seededNoise(i, 5) > 0.5 ? "rgba(255,255,255,0.035)" : "rgba(45,42,36,0.04)";
      ctx.fillRect(x, y, r, r);
      bctx.fillStyle = seededNoise(i, 6) > 0.5 ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.05)";
      bctx.fillRect(x, y, r, r);
    }
  } else if (id === "stone") {
    // Smooth limewashed travertine plaster clouds (eliminates striped wall moiré)
    for (let i = 0; i < 72; i++) {
      const cx = seededNoise(i, 14) * size;
      const cy = seededNoise(i, 15) * size;
      const rad = 20 + seededNoise(i, 16) * 48;
      const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, rad);
      const tone = seededNoise(i, 17) > 0.45 ? "252,246,236" : "152,135,112";
      grad.addColorStop(0, `rgba(${tone},0.06)`);
      grad.addColorStop(1, `rgba(${tone},0)`);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, size, size);
    }
    for (let i = 0; i < 420; i++) {
      const x = seededNoise(i, 18) * size;
      const y = seededNoise(i, 19) * size;
      const r = 0.8 + seededNoise(i, 20) * 1.4;
      bctx.fillStyle = seededNoise(i, 21) > 0.5 ? "rgba(215,215,215,0.045)" : "rgba(85,85,85,0.045)";
      bctx.fillRect(x, y, r, r);
    }
  } else if (id === "timber") {
    // Linear oak wood grain
    for (let x = 0; x < size; x += 4) {
      const shade = seededNoise(x, 21);
      ctx.fillStyle = shade > 0.5 ? "rgba(48,30,16,0.16)" : "rgba(175,136,96,0.1)";
      ctx.fillRect(x, 0, 2, size);
      bctx.fillStyle = shade > 0.5 ? "rgba(60,60,60,0.25)" : "rgba(200,200,200,0.2)";
      bctx.fillRect(x, 0, 2, size);
    }
  } else if (id === "metal") {
    // Fine anisotropic brushed streaks
    for (let y = 0; y < size; y += 2) {
      const v = seededNoise(y, 44);
      ctx.fillStyle = v > 0.5 ? "rgba(255,238,210,0.08)" : "rgba(40,28,16,0.09)";
      ctx.fillRect(0, y, size, 1);
      bctx.fillStyle = v > 0.5 ? "rgba(160,160,160,0.18)" : "rgba(100,100,100,0.18)";
      bctx.fillRect(0, y, size, 1);
    }
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(2, 2);
  map.colorSpace = THREE.SRGBColorSpace;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(2, 2);

  const pair = { map, bumpMap };
  textureCache.set(id, pair);
  return pair;
}

export type ArchitecturalSurfaceKind =
  | "asphalt"
  | "paver"
  | "woodPlank"
  | "kitchenTile"
  | "lawn"
  | "foliageLeaf";

export interface SurfaceTextureSet {
  map: THREE.Texture;
  bumpMap: THREE.Texture;
}

const surfaceCache = new Map<string, SurfaceTextureSet>();

/**
 * Provides scanned Poly Haven 1K PBR sets for exterior roads, pavers, oak parquet flooring,
 * marble floor tile, plus procedural fallback maps for lawn and alpha foliage cards.
 */
export function getSurfaceTextureSet(
  kind: ArchitecturalSurfaceKind,
  repeatX = 4,
  repeatY = 4,
): SurfaceTextureSet {
  if (typeof document === "undefined") {
    throw new Error("getSurfaceTextureSet requires a browser DOM context.");
  }
  const cacheKey = `${kind}:${repeatX}:${repeatY}`;
  const cached = surfaceCache.get(cacheKey);
  if (cached) return cached;

  const scannedSurface: Partial<Record<ArchitecturalSurfaceKind, string>> = {
    asphalt: "asphalt_02",
    paver: "concrete_pavers_02",
    woodPlank: "laminate_floor_02",
    kitchenTile: "large_floor_tiles_02",
  };
  const setName = scannedSurface[kind];
  if (setName) {
    const pair = loadScannedPair(setName, repeatX, repeatY);
    surfaceCache.set(cacheKey, pair);
    return pair;
  }

  const size = 512;
  const colorCanvas = document.createElement("canvas");
  colorCanvas.width = size;
  colorCanvas.height = size;
  const ctx = colorCanvas.getContext("2d")!;

  const bumpCanvas = document.createElement("canvas");
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bctx = bumpCanvas.getContext("2d")!;
  bctx.fillStyle = "#808080";
  bctx.fillRect(0, 0, size, size);

  if (kind === "asphalt") {
    ctx.fillStyle = "#2b2e33";
    ctx.fillRect(0, 0, size, size);
    for (let i = 0; i < 4200; i++) {
      const x = seededNoise(i, 101) * size;
      const y = seededNoise(i, 102) * size;
      const r = 1 + seededNoise(i, 103) * 1.8;
      const v = Math.floor(34 + seededNoise(i, 104) * 30);
      ctx.fillStyle = `rgb(${v},${v + 2},${v + 5})`;
      ctx.fillRect(x, y, r, r);
      const bv = Math.floor(95 + seededNoise(i, 105) * 75);
      bctx.fillStyle = `rgb(${bv},${bv},${bv})`;
      bctx.fillRect(x, y, r, r);
    }
  } else if (kind === "paver") {
    ctx.fillStyle = "#afa79b";
    ctx.fillRect(0, 0, size, size);
    const rows = 8;
    const cols = 4;
    const pw = size / cols;
    const ph = size / rows;
    for (let row = 0; row < rows; row++) {
      const offset = row % 2 === 0 ? 0 : pw * 0.5;
      for (let col = -1; col <= cols; col++) {
        const x = col * pw + offset;
        const y = row * ph;
        const tone = Math.floor(178 + (seededNoise(row * 17 + col, 201) - 0.5) * 24);
        ctx.fillStyle = `rgb(${tone + 6},${tone},${tone - 9})`;
        ctx.fillRect(x + 2, y + 2, pw - 4, ph - 4);
        bctx.fillStyle = `rgb(${tone},${tone},${tone})`;
        bctx.fillRect(x + 2, y + 2, pw - 4, ph - 4);
      }
    }
  } else if (kind === "woodPlank") {
    ctx.fillStyle = "#6e4e34";
    ctx.fillRect(0, 0, size, size);
    const planks = 8;
    const ph = size / planks;
    for (let row = 0; row < planks; row++) {
      const y = row * ph;
      const shift = Math.floor(seededNoise(row, 301) * size);
      for (let seg = -1; seg <= 1; seg++) {
        const x = seg * size + shift;
        const warmth = Math.floor((seededNoise(row * 7 + seg, 302) - 0.5) * 22);
        const r = Math.min(220, Math.max(70, 128 + warmth));
        const g = Math.min(200, Math.max(50, 91 + Math.floor(warmth * 0.75)));
        const b = Math.min(180, Math.max(35, 61 + Math.floor(warmth * 0.5)));
        ctx.fillStyle = `rgb(${r},${g},${b})`;
        ctx.fillRect(x + 2, y + 2, size - 4, ph - 3);
        // Wood grain streaks
        for (let line = 0; line < 14; line++) {
          const ly = y + 3 + (line / 14) * (ph - 6);
          ctx.fillStyle =
            seededNoise(row * 30 + line, 303) > 0.5
              ? "rgba(42,26,14,0.14)"
              : "rgba(182,144,104,0.09)";
          ctx.fillRect(x + 2, ly, size - 4, 1.5);
        }
        bctx.fillStyle = "#989898";
        bctx.fillRect(x + 2, y + 2, size - 4, ph - 3);
      }
    }
  } else if (kind === "kitchenTile") {
    ctx.fillStyle = "#b8b2a7";
    ctx.fillRect(0, 0, size, size);
    const step = 128;
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 4; col++) {
        const x = col * step;
        const y = row * step;
        const v = Math.floor(204 + (seededNoise(row * 11 + col, 401) - 0.5) * 10);
        ctx.fillStyle = `rgb(${v},${v - 4},${v - 10})`;
        ctx.fillRect(x + 2, y + 2, step - 4, step - 4);
        bctx.fillStyle = "#9e9e9e";
        bctx.fillRect(x + 2, y + 2, step - 4, step - 4);
      }
    }
  } else if (kind === "lawn") {
    ctx.fillStyle = "#415935";
    ctx.fillRect(0, 0, size, size);
    for (let i = 0; i < 40; i++) {
      const cx = seededNoise(i, 501) * size;
      const cy = seededNoise(i, 502) * size;
      const rad = 36 + seededNoise(i, 503) * 68;
      const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, rad);
      const tone = seededNoise(i, 504) > 0.5 ? "82,108,62" : "45,67,38";
      grad.addColorStop(0, `rgba(${tone},0.22)`);
      grad.addColorStop(1, `rgba(${tone},0)`);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, size, size);
    }
    for (let i = 0; i < 2400; i++) {
      const x = seededNoise(i, 505) * size;
      const y = seededNoise(i, 506) * size;
      ctx.fillStyle =
        seededNoise(i, 507) > 0.5 ? "rgba(105,134,76,0.2)" : "rgba(32,48,25,0.24)";
      ctx.fillRect(x, y, 2, 4);
      bctx.fillStyle = seededNoise(i, 508) > 0.5 ? "#949494" : "#6c6c6c";
      bctx.fillRect(x, y, 2, 4);
    }
  } else if (kind === "foliageLeaf") {
    ctx.clearRect(0, 0, size, size);
    // Organic botanical leaf cluster silhouette for alpha-tested tree canopies
    for (let i = 0; i < 72; i++) {
      const angle = seededNoise(i, 601) * Math.PI * 2;
      const dist = Math.sqrt(seededNoise(i, 602)) * (size * 0.34);
      const lx = size * 0.5 + Math.cos(angle) * dist;
      const ly = size * 0.5 + Math.sin(angle) * dist;
      const rx = 20 + seededNoise(i, 603) * 26;
      const ry = 12 + seededNoise(i, 604) * 16;
      const rot = seededNoise(i, 605) * Math.PI;
      const g = Math.floor(84 + seededNoise(i, 606) * 44);
      const r = Math.floor(44 + seededNoise(i, 607) * 28);
      const b = Math.floor(32 + seededNoise(i, 608) * 18);
      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(rot);
      ctx.fillStyle = `rgb(${r},${g},${b})`;
      ctx.beginPath();
      ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.wrapS = kind === "foliageLeaf" ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping;
  map.wrapT = kind === "foliageLeaf" ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping;
  map.repeat.set(repeatX, repeatY);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = map.wrapS;
  bumpMap.wrapT = map.wrapT;
  bumpMap.repeat.set(repeatX, repeatY);

  const pair = { map, bumpMap };
  surfaceCache.set(cacheKey, pair);
  return pair;
}
