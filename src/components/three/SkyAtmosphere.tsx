"use client";

import { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { LIGHTING_PRESETS, LightingPresetId } from "./proceduralTextures";

const SKY_VERTEX_SHADER = /* glsl */ `
  varying vec3 vWorldDir;
  void main() {
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vWorldDir = normalize(position);
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

const SKY_FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uSkyTop;
  uniform vec3 uSkyHorizon;
  uniform vec3 uGroundColor;
  uniform vec3 uSunDir;
  uniform vec3 uSunColor;
  uniform float uStarIntensity;
  uniform float uMieStrength;
  varying vec3 vWorldDir;

  float hash31(vec3 p) {
    p = fract(p * vec3(443.8975, 397.2973, 491.1871));
    p += dot(p, p.yxz + 19.19);
    return fract((p.x + p.y) * p.z);
  }

  float hash21(vec2 p) {
    p = fract(p * vec2(234.34, 435.345));
    p += dot(p, p + 34.23);
    return fract(p.x * p.y);
  }

  float noise2(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash21(i), hash21(i + vec2(1.0, 0.0)), u.x),
      mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  float cloudFbm(vec2 p) {
    float val = 0.0;
    float amp = 0.5;
    mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
    for (int i = 0; i < 5; i++) {
      val += amp * noise2(p);
      p = rot * p * 2.06 + vec2(1.9, 3.3);
      amp *= 0.48;
    }
    return val;
  }

  void main() {
    vec3 dir = normalize(vWorldDir);
    float y = dir.y;

    // Rayleigh-inspired smooth zenith-to-horizon gradient
    float horizonFactor = pow(1.0 - clamp(max(y, 0.0), 0.0, 1.0), 2.35);
    vec3 sky = mix(uSkyTop, uSkyHorizon, horizonFactor);

    // Subtle below-horizon earth bounce blend so low-angle reflections stay grounded
    float groundMask = smoothstep(0.02, -0.22, y);
    sky = mix(sky, uGroundColor, groundMask);

    // Authoritative sun vector alignment: Mie forward scattering + aureole + soft disc
    float sunDot = max(dot(dir, normalize(uSunDir)), 0.0);
    float aboveHorizon = smoothstep(-0.08, 0.08, y);

    float wideHalo = pow(sunDot, 5.0) * (0.28 * uMieStrength);
    float mieAureole = pow(sunDot, 36.0) * (0.55 * uMieStrength);
    float solarDisc = smoothstep(0.99935, 0.99982, sunDot) * 1.9;

    // Warm horizon band glow in sun azimuth direction
    float horizonGlow = pow(sunDot, 3.0) * pow(1.0 - abs(y), 5.0) * 0.25 * uMieStrength;

    sky += uSunColor * (wideHalo + mieAureole + solarDisc + horizonGlow) * aboveHorizon;

    // Architectural FBM Cloud Layer (photographic dusk pink/slate or soft sunlit cumulus)
    if (y > 0.015) {
      vec2 proj = dir.xz / (y + 0.22);
      float c = cloudFbm(proj * 1.15 + vec2(0.4, -0.25));
      float detail = cloudFbm(proj * 3.1 + vec2(c * 0.8));
      float density = smoothstep(0.44, 0.84, mix(c, detail, 0.32));
      float elevFade = smoothstep(0.015, 0.14, y) * (1.0 - smoothstep(0.75, 0.98, y));
      float nightWeight = smoothstep(0.2, 0.9, uStarIntensity);
      vec3 cloudBase = mix(uSkyTop * 0.88 + vec3(0.08), vec3(0.08, 0.13, 0.22), nightWeight);
      vec3 cloudLit = mix(mix(uSkyHorizon, uSunColor, 0.48), vec3(0.16, 0.24, 0.38), nightWeight * 0.78);
      vec3 cloudCol = mix(cloudBase, cloudLit, smoothstep(0.2, 0.85, sunDot * 0.65 + (1.0 - c) * 0.45));
      sky = mix(sky, cloudCol, density * elevFade * mix(0.62, 0.42, nightWeight));
    }

    // Crisp procedural starfield in upper sky dome at night
    if (uStarIntensity > 0.01 && y > 0.04) {
      vec3 cell = floor(dir * 260.0);
      float rnd = hash31(cell);
      if (rnd > 0.996) {
        vec3 center = normalize(cell + 0.5);
        float dist = length(dir - center) * 260.0;
        float twinkle = smoothstep(0.45, 0.02, dist);
        float zenithFade = smoothstep(0.06, 0.45, y);
        float starMag = (rnd - 0.996) / 0.004;
        sky += vec3(0.86, 0.91, 1.0) * twinkle * zenithFade * starMag * uStarIntensity * 1.1;
      }
    }

    gl_FragColor = vec4(sky, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

export interface SkyAtmosphereProps {
  lighting: LightingPresetId;
  /** Far atmospheric fog range (defaults 55..175 so foreground stays crystal clear) */
  fogNear?: number;
  fogFar?: number;
  /** Shadow frustum half-extent around origin */
  shadowExtent?: number;
  /** Shadow camera far clip */
  shadowFar?: number;
  /** Optional scale multiplier for sky dome radius */
  domeRadius?: number;
  /** Whether this scene casts directional shadows */
  castShadow?: boolean;
  /** Optional target exposure multiplier */
  exposureScale?: number;
  /** Set true when EffectComposer + ToneMapping handles single-pass ACES output */
  toneMappingManagedByComposer?: boolean;
}

/**
 * Physically motivated GLSL SkyDome + single authoritative DirectionalLight + HemisphereLight
 * + far atmospheric fog, synced to LightingPresetId.
 */
export function SkyAtmosphere({
  lighting,
  fogNear = 55,
  fogFar = 175,
  shadowExtent = 24,
  shadowFar = 120,
  domeRadius = 155,
  castShadow = true,
  exposureScale = 1,
  toneMappingManagedByComposer = false,
}: SkyAtmosphereProps) {
  const preset = LIGHTING_PRESETS[lighting];

  const dirLightRef = useRef<THREE.DirectionalLight>(null);
  const hemiLightRef = useRef<THREE.HemisphereLight>(null);
  const fogRef = useRef<THREE.Fog>(null);
  const skyMatRef = useRef<THREE.ShaderMaterial>(null);

  const initialSunDir = useMemo(
    () => new THREE.Vector3(...preset.sunPosition).normalize(),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  const uniforms = useMemo(
    () => ({
      uSkyTop: { value: new THREE.Color(preset.skyTop) },
      uSkyHorizon: { value: new THREE.Color(preset.skyHorizon) },
      uGroundColor: { value: new THREE.Color(preset.groundBounceColor) },
      uSunDir: { value: initialSunDir.clone() },
      uSunColor: { value: new THREE.Color(preset.sunColor) },
      uStarIntensity: { value: preset.starIntensity },
      uMieStrength: { value: preset.mieStrength },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  const targets = useMemo(
    () => ({
      skyTop: new THREE.Color(),
      skyHorizon: new THREE.Color(),
      groundBounce: new THREE.Color(),
      skyFill: new THREE.Color(),
      sunColor: new THREE.Color(),
      fogColor: new THREE.Color(),
      sunPos: new THREE.Vector3(),
      sunDir: new THREE.Vector3(),
    }),
    [],
  );

  useFrame((state, delta) => {
    // Snap immediately on demand frameloop (e.g. prefers-reduced-motion) so preset changes never stall mid-lerp
    const step = state.frameloop === "demand" ? 1 : Math.min(1, delta * 4.5);

    targets.skyTop.set(preset.skyTop);
    targets.skyHorizon.set(preset.skyHorizon);
    targets.groundBounce.set(preset.groundBounceColor);
    targets.skyFill.set(preset.skyFillColor);
    targets.sunColor.set(preset.sunColor);
    targets.fogColor.set(preset.fogColor);
    targets.sunPos.set(...preset.sunPosition);
    targets.sunDir.copy(targets.sunPos).normalize();

    if (skyMatRef.current) {
      const u = skyMatRef.current.uniforms;
      u.uSkyTop.value.lerp(targets.skyTop, step);
      u.uSkyHorizon.value.lerp(targets.skyHorizon, step);
      u.uGroundColor.value.lerp(targets.groundBounce, step);
      u.uSunColor.value.lerp(targets.sunColor, step);
      u.uSunDir.value.lerp(targets.sunDir, step).normalize();
      u.uStarIntensity.value = THREE.MathUtils.lerp(
        u.uStarIntensity.value,
        preset.starIntensity,
        step,
      );
      u.uMieStrength.value = THREE.MathUtils.lerp(
        u.uMieStrength.value,
        preset.mieStrength,
        step,
      );
    }

    if (dirLightRef.current) {
      dirLightRef.current.position.lerp(targets.sunPos, step);
      dirLightRef.current.color.lerp(targets.sunColor, step);
      dirLightRef.current.intensity = THREE.MathUtils.lerp(
        dirLightRef.current.intensity,
        preset.sunIntensity,
        step,
      );
    }

    if (hemiLightRef.current) {
      hemiLightRef.current.color.lerp(targets.skyFill, step);
      hemiLightRef.current.groundColor.lerp(targets.groundBounce, step);
      hemiLightRef.current.intensity = THREE.MathUtils.lerp(
        hemiLightRef.current.intensity,
        preset.hemiIntensity,
        step,
      );
    }

    if (fogRef.current) {
      fogRef.current.color.lerp(targets.fogColor, step);
    }

    // Calibrated single-pass ACES exposure (avoid overriding EffectComposer's NoToneMapping HDR pass)
    const renderer = state.gl;
    if (!toneMappingManagedByComposer) {
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
    }
    renderer.toneMappingExposure = THREE.MathUtils.lerp(
      renderer.toneMappingExposure,
      preset.exposure * exposureScale,
      step,
    );
  });

  return (
    <>
      <color attach="background" args={[preset.skyHorizon]} />
      <fog ref={fogRef} attach="fog" args={[preset.fogColor, fogNear, fogFar]} />

      {/* Physical GLSL SkyDome coupled to the single authoritative sun vector */}
      <mesh scale={domeRadius} frustumCulled={false} renderOrder={-10}>
        <sphereGeometry args={[1, 48, 32]} />
        <shaderMaterial
          ref={skyMatRef}
          uniforms={uniforms}
          vertexShader={SKY_VERTEX_SHADER}
          fragmentShader={SKY_FRAGMENT_SHADER}
          side={THREE.BackSide}
          depthWrite={false}
          fog={false}
        />
      </mesh>

      {/* Physical sky fill vs warm earth bounce (~0.15 diffuse/direct ratio) */}
      <hemisphereLight
        ref={hemiLightRef}
        args={[preset.skyFillColor, preset.groundBounceColor, preset.hemiIntensity]}
      />

      {/* Single authoritative shadow-casting sun/moon directional light */}
      <directionalLight
        ref={dirLightRef}
        castShadow={castShadow}
        position={preset.sunPosition}
        color={preset.sunColor}
        intensity={preset.sunIntensity}
        shadow-mapSize={[1024, 1024]}
        shadow-camera-near={1}
        shadow-camera-far={shadowFar}
        shadow-camera-left={-shadowExtent}
        shadow-camera-right={shadowExtent}
        shadow-camera-top={shadowExtent * 1.75}
        shadow-camera-bottom={-shadowExtent * 0.5}
        shadow-bias={-0.0004}
        shadow-normalBias={0.025}
      />
    </>
  );
}
