import * as THREE from "three";
import { LIGHTING_PRESETS, type LightingPresetId } from "@/components/three/proceduralTextures";

export interface InteriorParallaxUniforms {
  uTime: { value: number };
  uInteriorGlow: { value: number };
  uSkyTop: { value: THREE.Color };
  uSkyHorizon: { value: THREE.Color };
  uSunColor: { value: THREE.Color };
  uSunDir: { value: THREE.Vector3 };
  uBayCount: { value: THREE.Vector2 };
  uRoomDepth: { value: number };
  uSeedOffset: { value: number };
  uGlassTint: { value: THREE.Color };
  [uniform: string]: THREE.IUniform<unknown>;
}

const VERT = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vWorldPos;
  varying vec3 vWorldNormal;
  varying vec3 vLocalPos;
  varying vec3 vLocalNormal;

  void main() {
    vUv = uv;
    vLocalPos = position;
    mat4 worldMat = modelMatrix;
    #ifdef USE_INSTANCING
      worldMat = modelMatrix * instanceMatrix;
    #endif
    vLocalNormal = normalize(normal);
    vec4 wp = worldMat * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    vWorldNormal = normalize(mat3(worldMat) * normal);
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const FRAG = /* glsl */ `
  uniform float uTime;
  uniform float uInteriorGlow;
  uniform vec3 uSkyTop;
  uniform vec3 uSkyHorizon;
  uniform vec3 uSunColor;
  uniform vec3 uSunDir;
  uniform vec2 uBayCount;
  uniform float uRoomDepth;
  uniform float uSeedOffset;
  uniform vec3 uGlassTint;

  varying vec2 vUv;
  varying vec3 vWorldPos;
  varying vec3 vWorldNormal;
  varying vec3 vLocalPos;
  varying vec3 vLocalNormal;

  float hash21(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  float noise2(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    float a = hash21(i);
    float b = hash21(i + vec2(1.0, 0.0));
    float c = hash21(i + vec2(0.0, 1.0));
    float d = hash21(i + vec2(1.0, 1.0));
    return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
  }

  float fbmClouds(vec2 p) {
    float s = 0.0;
    float a = 0.5;
    for (int i = 0; i < 4; i++) {
      s += a * noise2(p);
      p = p * 2.05 + vec2(3.1, 1.7);
      a *= 0.48;
    }
    return s;
  }

  // Evaluates procedural reflected dusk/day sky + soft wispy clouds
  vec3 sampleReflectedSky(vec3 R) {
    float y = clamp(R.y, -0.2, 1.0);
    float h = pow(1.0 - max(y, 0.0), 2.2);
    vec3 sky = mix(uSkyTop, uSkyHorizon, h);

    if (y > 0.02) {
      vec2 cloudUv = R.xz / (y + 0.28) * 1.45 + vec2(0.15, 0.08);
      float c = fbmClouds(cloudUv);
      float mask = smoothstep(0.42, 0.8, c) * smoothstep(0.02, 0.24, y);
      vec3 cloudTone = mix(uSkyHorizon * 1.25, uSunColor * 1.15, 0.45);
      sky = mix(sky, cloudTone, mask * 0.52);
    }

    float sunDot = max(dot(R, normalize(uSunDir)), 0.0);
    sky += uSunColor * pow(sunDot, 22.0) * 0.48;

    // Ground/city bounce below horizon
    float gMask = smoothstep(0.04, -0.18, y);
    vec3 streetBounce = mix(uSkyHorizon * 0.35, vec3(0.28, 0.22, 0.16), 0.35);
    sky = mix(sky, streetBounce, gMask);
    return sky;
  }

  void main() {
    vec3 N = normalize(vWorldNormal);
    vec3 V = normalize(cameraPosition - vWorldPos);
    vec3 viewDir = -V;

    // Map each bay in tangent UV space [0..1]
    vec2 gridUv = vUv * uBayCount;
    vec2 roomIdx = floor(gridUv) + vec2(uSeedOffset, uSeedOffset * 1.7);
    vec2 cell = fract(gridUv);

    float rnd1 = hash21(roomIdx);
    float rnd2 = hash21(roomIdx + vec2(17.3, 9.1));
    float rnd3 = hash21(roomIdx + vec2(4.7, 31.4));

    // Construct orthonormal tangent frame on face for ray-box interior parallax
    vec3 upVec = abs(N.y) < 0.9 ? vec3(0.0, 1.0, 0.0) : vec3(0.0, 0.0, 1.0);
    vec3 T = normalize(cross(upVec, N));
    vec3 B = normalize(cross(N, T));

    vec3 ray = vec3(dot(viewDir, T), dot(viewDir, B), dot(viewDir, N));
    // Ensure ray points into the interior behind the front glass plane
    if (ray.z > -0.05) ray.z = -0.05;

    float depth = max(0.35, uRoomDepth);
    // Box cell spans [0..1] in X,Y and [-depth..0] in Z
    float tBack = -depth / ray.z;
    float tX = (ray.x > 0.0 ? (1.0 - cell.x) : -cell.x) / (abs(ray.x) > 0.0001 ? ray.x : 0.0001);
    float tY = (ray.y > 0.0 ? (1.0 - cell.y) : -cell.y) / (abs(ray.y) > 0.0001 ? ray.y : 0.0001);

    float tMin = min(tBack, min(tX, tY));
    vec3 hit = vec3(cell, 0.0) + ray * tMin;

    // Per-room occupancy & lighting temperature variation (2700K cozy -> unlit dim blue)
    float isLitRoom = step(0.14, rnd1);
    float roomLum = mix(0.18, 0.65 + 0.55 * rnd2, isLitRoom);
    vec3 warmTone = mix(vec3(1.0, 0.78, 0.52), vec3(1.0, 0.87, 0.68), rnd3);
    vec3 dimTone = vec3(0.24, 0.30, 0.40);
    vec3 lightColor = mix(dimTone, warmTone * roomLum, isLitRoom) * uInteriorGlow;

    vec3 interior = vec3(0.03, 0.04, 0.05);

    if (tMin == tBack) {
      // Back Wall + Artwork + Warm Downlight Cone + Curtain Drapery Edges
      vec2 wallUv = clamp(hit.xy, 0.0, 1.0);
      float downCone = pow(max(0.0, 1.0 - length((wallUv - vec2(0.5, 0.92)) * vec2(1.1, 0.75))), 1.7);
      float twinCone = pow(max(0.0, 1.0 - length((wallUv - vec2(0.25, 0.92)) * vec2(1.6, 0.8))), 2.0)
                     + pow(max(0.0, 1.0 - length((wallUv - vec2(0.75, 0.92)) * vec2(1.6, 0.8))), 2.0);
      vec3 plasterWall = mix(vec3(0.48, 0.44, 0.39), vec3(0.95, 0.89, 0.80), clamp(downCone * 0.65 + twinCone * 0.35, 0.0, 1.0));

      // Subtle framed artwork centered on back wall in alternate bays
      if (rnd2 > 0.35) {
        vec2 artMin = vec2(0.36, 0.44);
        vec2 artMax = vec2(0.64, 0.74);
        if (wallUv.x > artMin.x && wallUv.x < artMax.x && wallUv.y > artMin.y && wallUv.y < artMax.y) {
          float border = smoothstep(0.0, 0.02, min(min(wallUv.x - artMin.x, artMax.x - wallUv.x), min(wallUv.y - artMin.y, artMax.y - wallUv.y)));
          plasterWall = mix(vec3(0.18, 0.14, 0.10), vec3(0.62, 0.56, 0.48), border);
        }
      }

      // Warm furniture / credenza silhouette zone along bottom 28%
      float furnBand = smoothstep(0.30, 0.25, wallUv.y);
      float deskLamp = exp(-length((wallUv - vec2(0.24 + rnd3 * 0.5, 0.34)) * vec2(10.0, 14.0))) * 1.3;
      plasterWall = mix(plasterWall, vec3(0.22, 0.17, 0.13), furnBand * 0.68);
      plasterWall += vec3(1.0, 0.74, 0.44) * deskLamp * isLitRoom;

      interior = plasterWall * lightColor;
    } else if (tMin == tY) {
      if (ray.y > 0.0) {
        // Acoustic Stepped Ceiling with Recessed Warm Linear & Circular Downlights
        vec2 ceilUv = clamp(vec2(hit.x, -hit.z / depth), 0.0, 1.0);
        float d1 = length((ceilUv - vec2(0.28, 0.48)) * vec2(1.0, 1.2));
        float d2 = length((ceilUv - vec2(0.72, 0.48)) * vec2(1.0, 1.2));
        float downlight = smoothstep(0.11, 0.04, d1) + smoothstep(0.11, 0.04, d2);
        float linearCove = smoothstep(0.06, 0.02, abs(ceilUv.y - 0.15));
        vec3 ceilCol = vec3(0.55, 0.52, 0.48) * (lightColor * 0.75);
        ceilCol += warmTone * (downlight * 2.2 + linearCove * 0.9) * isLitRoom * uInteriorGlow;
        interior = ceilCol;
      } else {
        // Parquet / Travertine Interior Floor reflecting overhead glow
        vec2 flrUv = clamp(vec2(hit.x, -hit.z / depth), 0.0, 1.0);
        float centerBounce = exp(-length((flrUv - vec2(0.5, 0.5)) * 1.5));
        // Subtle furniture shadow block mid-room
        float chairShadow = smoothstep(0.28, 0.12, length((flrUv - vec2(0.45 + (rnd2 - 0.5) * 0.25, 0.45)) * vec2(1.6, 1.2)));
        vec3 oakFloor = mix(vec3(0.28, 0.22, 0.16), vec3(0.64, 0.50, 0.36), centerBounce * 0.75);
        oakFloor *= (1.0 - chairShadow * 0.48);
        interior = oakFloor * lightColor * 0.78;
      }
    } else {
      // Side Architectural Walls (Fluted Walnut vs Warm Plaster Piers)
      vec2 sideUv = clamp(vec2(-hit.z / depth, hit.y), 0.0, 1.0);
      float grad = mix(0.42, 0.95, pow(sideUv.y, 0.75));
      float slats = 0.88 + 0.12 * sin(sideUv.x * 38.0);
      vec3 sideTone = rnd3 > 0.5 ? vec3(0.58, 0.48, 0.38) * slats : vec3(0.76, 0.72, 0.66);
      interior = sideTone * grad * lightColor * 0.76;
    }

    // Subtle Sheer Pleated Side Drapery Framing Left/Right Edge of Glass Pane
    float curtainMask = smoothstep(0.16, 0.0, cell.x) + smoothstep(0.84, 1.0, cell.x);
    float pleat = 0.85 + 0.15 * sin(cell.x * 95.0);
    if (rnd2 > 0.28) {
      interior = mix(interior, vec3(0.75, 0.71, 0.65) * pleat * max(lightColor, vec3(0.16)), curtainMask * 0.48);
    }

    // Thin Architectural Mid-Pane Mullion Joint Hairlines
    float subMullion = smoothstep(0.025, 0.008, min(cell.x, 1.0 - cell.x))
                     + smoothstep(0.025, 0.008, min(cell.y, 1.0 - cell.y));

    // Low-iron / Solar Curtain Glass Tint + Physical Schlick Fresnel Reflection
    vec3 R = reflect(-V, N);
    vec3 reflectedSky = sampleReflectedSky(R);
    float ndotv = max(dot(N, V), 0.0);
    float fresnel = 0.06 + 0.88 * pow(1.0 - ndotv, 4.0);

    vec3 glassTransmission = mix(interior, interior * uGlassTint, 0.28);
    vec3 finalCol = mix(glassTransmission, reflectedSky, clamp(fresnel * 0.78, 0.08, 0.92));

    // Dark anodized framing hairline around individual glass lites
    finalCol = mix(finalCol, vec3(0.035, 0.042, 0.052), clamp(subMullion, 0.0, 1.0));

    gl_FragColor = vec4(finalCol, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

export function createInteriorParallaxGlassMaterial(options: {
  lighting?: LightingPresetId;
  baysX?: number;
  baysY?: number;
  roomDepth?: number;
  seedOffset?: number;
  glowMultiplier?: number;
  glassTint?: string;
} = {}): THREE.ShaderMaterial {
  const lighting = options.lighting ?? "afternoon";
  const preset = LIGHTING_PRESETS[lighting];
  const baseGlow = lighting === "night" ? 1.5 : lighting === "golden" ? 1.08 : 0.34;
  const sunDir = new THREE.Vector3(...preset.sunPosition).normalize();

  const uniforms: InteriorParallaxUniforms = {
    uTime: { value: 0 },
    uInteriorGlow: { value: baseGlow * (options.glowMultiplier ?? 1.0) },
    uSkyTop: { value: new THREE.Color(preset.skyTop) },
    uSkyHorizon: { value: new THREE.Color(preset.skyHorizon) },
    uSunColor: { value: new THREE.Color(preset.sunColor) },
    uSunDir: { value: sunDir },
    uBayCount: { value: new THREE.Vector2(options.baysX ?? 4, options.baysY ?? 1) },
    uRoomDepth: { value: options.roomDepth ?? 0.65 },
    uSeedOffset: { value: options.seedOffset ?? 1.0 },
    uGlassTint: { value: new THREE.Color(options.glassTint ?? "#b9cedc") },
  };

  return new THREE.ShaderMaterial({
    uniforms,
    vertexShader: VERT,
    fragmentShader: FRAG,
  });
}

export function updateInteriorParallaxMaterial(
  mat: THREE.ShaderMaterial,
  lighting: LightingPresetId,
  glowMultiplier = 1.0,
): void {
  const preset = LIGHTING_PRESETS[lighting];
  const u = mat.uniforms as InteriorParallaxUniforms;
  if (!u || !u.uInteriorGlow) return;
  const baseGlow = lighting === "night" ? 1.5 : lighting === "golden" ? 1.08 : 0.34;
  u.uInteriorGlow.value = baseGlow * glowMultiplier;
  u.uSkyTop.value.set(preset.skyTop);
  u.uSkyHorizon.value.set(preset.skyHorizon);
  u.uSunColor.value.set(preset.sunColor);
  u.uSunDir.value.set(...preset.sunPosition).normalize();
}
