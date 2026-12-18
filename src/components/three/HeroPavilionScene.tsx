"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { Environment, OrbitControls } from "@react-three/drei";
import { ArrowUpRight, Eye, Layers } from "lucide-react";
import { SITE_INFO } from "@/data/site";
import { usePrefersReducedMotion } from "@/lib/motion";
import { ThreeDScene } from "./SceneLoader";
import { SkyAtmosphere } from "./SkyAtmosphere";
import { LightingController } from "./LightingController";
import {
  getProceduralMaterialMaps,
  LIGHTING_PRESETS,
  LightingPresetId,
} from "./proceduralTextures";

function PavilionGeometry({
  lighting,
  wireframeMode,
}: {
  lighting: LightingPresetId;
  wireframeMode: boolean;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const waterRef = useRef<THREE.ShaderMaterial>(null);
  const reducedMotion = usePrefersReducedMotion();
  const preset = LIGHTING_PRESETS[lighting];

  const stoneMaps = useMemo(() => getProceduralMaterialMaps("stone"), []);
  const concreteMaps = useMemo(() => getProceduralMaterialMaps("concrete"), []);
  const timberMaps = useMemo(() => getProceduralMaterialMaps("timber"), []);

  const waterUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uBaseColor: { value: new THREE.Color("#2b3b3d") },
      uHighlight: { value: new THREE.Color(preset.skyHorizon) },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  useFrame(({ clock, pointer }) => {
    if (waterRef.current) {
      waterRef.current.uniforms.uTime.value = reducedMotion ? 0 : clock.getElapsedTime();
      waterRef.current.uniforms.uHighlight.value.lerp(new THREE.Color(preset.skyHorizon), 0.08);
    }
    if (groupRef.current && !reducedMotion) {
      // Subtle architectural parallax response
      groupRef.current.rotation.y = THREE.MathUtils.lerp(
        groupRef.current.rotation.y,
        pointer.x * 0.06,
        0.04,
      );
    }
  });

  const wf = wireframeMode;

  return (
    <>
      <SkyAtmosphere
        lighting={lighting}
        fogNear={55}
        fogFar={175}
        shadowExtent={14}
        shadowFar={80}
        domeRadius={140}
      />

      <Environment
        files={
          lighting === "night" || lighting === "golden"
            ? "/hdr/modern_evening_street_1k.hdr"
            : "/hdr/kloofendal_48d_partly_cloudy_puresky_1k.hdr"
        }
        environmentIntensity={lighting === "night" ? 0.58 : 0.88}
        resolution={96}
        frames={1}
      />

      {/* Interior warm architectural cove lights */}
      <pointLight
        position={[0, 2.3, -0.5]}
        color="#ffcf96"
        intensity={preset.coveIntensity * 2.2}
        distance={10}
      />
      <pointLight
        position={[-2.6, 4.4, -1.2]}
        color="#ffd7a8"
        intensity={preset.coveIntensity * 1.4}
        distance={8}
      />

      <group ref={groupRef} position={[1.35, -1.05, -0.35]}>
        {/* Landscape ground plinth */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} receiveShadow>
          <planeGeometry args={[60, 60]} />
          <meshStandardMaterial color="#3c4037" roughness={0.95} wireframe={wf} />
        </mesh>

        {/* Travertine stepped podium terrace */}
        <mesh position={[0, 0.18, 0]} receiveShadow castShadow>
          <boxGeometry args={[12.5, 0.36, 8.8]} />
          <meshStandardMaterial
            map={stoneMaps.map}
            bumpMap={stoneMaps.bumpMap}
            bumpScale={0.025}
            color="#e2d7c5"
            roughness={0.74}
            wireframe={wf}
          />
        </mesh>

        {/* Infinity water court in front of pavilion (clears terrace slab top at y=0.36) */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[1.1, 0.405, 2.3]}>
          <planeGeometry args={[8.8, 3.3, 32, 16]} />
          {wf ? (
            <meshBasicMaterial color="#9a7b56" wireframe />
          ) : (
            <shaderMaterial
              ref={waterRef}
              uniforms={waterUniforms}
              vertexShader={`
                uniform float uTime;
                varying vec2 vUv;
                varying float vWave;
                void main() {
                  vUv = uv;
                  vec3 pos = position;
                  float wave = sin(pos.x * 2.6 + uTime * 1.1) * 0.015 + cos(pos.y * 3.8 + uTime * 0.9) * 0.012;
                  pos.z += wave;
                  vWave = wave;
                  gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
                }
              `}
              fragmentShader={`
                uniform vec3 uBaseColor;
                uniform vec3 uHighlight;
                varying vec2 vUv;
                varying float vWave;
                void main() {
                  float fresnel = smoothstep(0.0, 1.0, vUv.y) * 0.24 + (vWave * 2.6);
                  vec3 col = mix(uBaseColor, uHighlight, clamp(fresnel, 0.1, 0.42));
                  gl_FragColor = vec4(col, 0.92);
                }
              `}
              transparent
            />
          )}
        </mesh>

        {/* Travertine stepping stones across water court */}
        {[-2.2, -1.1, 0].map((xPos, i) => (
          <mesh key={i} position={[xPos, 0.435, 2.3]} receiveShadow castShadow>
            <boxGeometry args={[0.72, 0.08, 1.15]} />
            <meshStandardMaterial color="#e6dccb" roughness={0.7} wireframe={wf} />
          </mesh>
        ))}

        {/* Rear board-formed concrete architectural spine wall */}
        <mesh position={[-1.4, 2.35, -3.1]} castShadow receiveShadow>
          <boxGeometry args={[9.4, 4.1, 0.48]} />
          <meshStandardMaterial
            map={concreteMaps.map}
            bumpMap={concreteMaps.bumpMap}
            bumpScale={0.03}
            color="#cfc9be"
            roughness={0.85}
            wireframe={wf}
          />
        </mesh>

        {/* Left travertine structural pier */}
        <mesh position={[-5.1, 2.1, -1.2]} castShadow receiveShadow>
          <boxGeometry args={[1.35, 3.6, 3.8]} />
          <meshStandardMaterial
            map={stoneMaps.map}
            bumpMap={stoneMaps.bumpMap}
            bumpScale={0.03}
            color="#d8ccb9"
            roughness={0.76}
            wireframe={wf}
          />
        </mesh>

        {/* Ground floor interior floor slab + hearth */}
        <mesh position={[0.4, 0.42, -1.4]} receiveShadow>
          <boxGeometry args={[8.6, 0.12, 3.4]} />
          <meshStandardMaterial color="#eae2d5" roughness={0.55} wireframe={wf} />
        </mesh>
        <mesh position={[3.2, 1.55, -2.5]} castShadow receiveShadow>
          <boxGeometry args={[1.4, 2.2, 0.7]} />
          <meshStandardMaterial color="#b5aa99" roughness={0.8} wireframe={wf} />
        </mesh>

        {/* Ground floor glass curtain wall & bronze mullions */}
        <mesh position={[0.4, 1.82, 0.25]}>
          <boxGeometry args={[8.4, 2.75, 0.06]} />
          <meshPhysicalMaterial
            color="#d4e1df"
            roughness={0.08}
            metalness={0.12}
            transparent
            opacity={0.34}
            wireframe={wf}
          />
        </mesh>
        {[-3.6, -1.6, 0.4, 2.4, 4.4].map((x, idx) => (
          <mesh key={idx} position={[x, 1.82, 0.27]} castShadow>
            <boxGeometry args={[0.06, 2.78, 0.1]} />
            <meshStandardMaterial color="#7d6242" metalness={0.85} roughness={0.35} wireframe={wf} />
          </mesh>
        ))}

        {/* First cantilevered concrete & timber soffit slab */}
        <mesh position={[0.3, 3.35, -0.8]} castShadow receiveShadow>
          <boxGeometry args={[11.2, 0.34, 4.9]} />
          <meshStandardMaterial
            map={concreteMaps.map}
            bumpMap={concreteMaps.bumpMap}
            bumpScale={0.022}
            color="#d5cfc5"
            roughness={0.82}
            wireframe={wf}
          />
        </mesh>
        <mesh position={[0.3, 3.16, -0.8]}>
          <boxGeometry args={[10.8, 0.05, 4.6]} />
          <meshStandardMaterial
            map={timberMaps.map}
            bumpMap={timberMaps.bumpMap}
            bumpScale={0.02}
            color="#7a5b3e"
            roughness={0.62}
            wireframe={wf}
          />
        </mesh>

        {/* Upper level cantilevered private volume */}
        <mesh position={[-1.9, 4.65, -1.4]} castShadow receiveShadow>
          <boxGeometry args={[6.4, 2.35, 3.6]} />
          <meshStandardMaterial
            map={stoneMaps.map}
            bumpMap={stoneMaps.bumpMap}
            bumpScale={0.025}
            color="#dfd5c4"
            roughness={0.72}
            wireframe={wf}
          />
        </mesh>
        {/* Upper glass balustrade & terrace */}
        <mesh position={[2.8, 3.95, -0.5]}>
          <boxGeometry args={[3.4, 0.85, 0.04]} />
          <meshPhysicalMaterial
            color="#dce6e4"
            transparent
            opacity={0.35}
            roughness={0.1}
            wireframe={wf}
          />
        </mesh>
        {/* Upper vertical timber architectural louvers */}
        {[-4.3, -3.9, -3.5, -3.1, -2.7].map((x, idx) => (
          <mesh key={idx} position={[x, 4.65, 0.44]} castShadow>
            <boxGeometry args={[0.08, 2.25, 0.16]} />
            <meshStandardMaterial color="#6b4e33" roughness={0.6} wireframe={wf} />
          </mesh>
        ))}

        {/* Upper roof overhang */}
        <mesh position={[-1.6, 5.95, -1.1]} castShadow receiveShadow>
          <boxGeometry args={[7.8, 0.24, 4.4]} />
          <meshStandardMaterial color="#c9c3b8" roughness={0.86} wireframe={wf} />
        </mesh>

        {/* Minimalist architectural cypress / landscape greenery */}
        {[
          [-5.9, 1.5, 2.1, 2.4],
          [-5.4, 1.1, 3.1, 1.8],
          [5.6, 1.35, -1.8, 2.2],
        ].map(([x, y, z, h], idx) => (
          <mesh key={idx} position={[x, y, z]} castShadow receiveShadow>
            <cylinderGeometry args={[0.18, 0.34, h, 10]} />
            <meshStandardMaterial color="#4b594b" roughness={0.92} wireframe={wf} />
          </mesh>
        ))}
      </group>

      <OrbitControls
        enablePan={false}
        enableZoom={false}
        minPolarAngle={Math.PI / 3.4}
        maxPolarAngle={Math.PI / 2.15}
        minAzimuthAngle={-Math.PI / 4}
        maxAzimuthAngle={Math.PI / 4}
        autoRotate={!reducedMotion}
        autoRotateSpeed={0.32}
      />
    </>
  );
}

export function ImmersiveHero() {
  const [lighting, setLighting] = useState<LightingPresetId>("golden");
  const [wireframeMode, setWireframeMode] = useState(false);

  return (
    <section className="relative min-h-[92vh] w-full overflow-hidden bg-charcoal-900 text-stone-50 lg:min-h-screen">
      {/* Live 3D Architectural Environment */}
      <div className="absolute inset-0">
        <ThreeDScene
          camera={{ position: [9.8, 3.8, 12.8], fov: 38 }}
          className="h-full w-full"
          fallbackImage="/images/concept/hero-pavilion.jpg"
          fallbackCaption="Incredoo Architectural Concept Residence — Static View"
          badgeText="Interactive 3D Pavilion · Drag to Orbit"
          ariaLabel="Interactive 3D architectural pavilion hero environment"
        >
          <PavilionGeometry lighting={lighting} wireframeMode={wireframeMode} />
        </ThreeDScene>
      </div>

      {/* Editorial Legibility Vignette */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-charcoal-900/90 via-charcoal-900/25 to-charcoal-900/55"
      />

      {/* Foreground Architectural Typography & Controls */}
      <div className="relative z-10 mx-auto flex min-h-[92vh] max-w-[1440px] flex-col justify-between px-6 pb-10 pt-28 md:px-10 lg:min-h-screen lg:pb-14 lg:pt-32">
        <div className="max-w-2xl">
          <p className="font-mono-label text-bronze-400">
            {SITE_INFO.heroCopy.welcome} · {SITE_INFO.location.city}, India
          </p>
          <h1 className="mt-4 font-display text-5xl font-light leading-[0.98] tracking-tight text-stone-50 sm:text-6xl lg:text-7xl">
            Architecture, Interiors &amp; Spatial Worlds.
          </h1>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-stone-200 md:text-lg">
            {SITE_INFO.heroCopy.statement}
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3.5">
            <Link
              href="/showroom"
              className="inline-flex items-center gap-3 bg-bronze-500 px-6 py-3.5 font-mono text-xs uppercase tracking-[0.18em] text-stone-50 transition hover:bg-bronze-400"
            >
              <span>Explore 5-Story 3D Tower</span>
              <ArrowUpRight className="h-4 w-4" />
            </Link>
            <Link
              href="/projects"
              className="inline-flex items-center gap-2 border border-stone-50/35 bg-charcoal-900/50 px-6 py-3.5 font-mono text-xs uppercase tracking-[0.18em] text-stone-50 backdrop-blur-sm transition hover:border-bronze-400"
            >
              <span>Explore 12 Projects</span>
            </Link>
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 px-3 py-3 font-mono text-xs uppercase tracking-[0.16em] text-bronze-400 transition hover:text-stone-50"
            >
              <span>Book Consultation</span>
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </div>

        {/* Interactive Lighting & Architectural Linework Bar */}
        <div className="mt-10 grid grid-cols-1 items-end gap-6 border-t border-stone-50/15 pt-6 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <LightingController value={lighting} onChange={setLighting} />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 lg:col-span-6 lg:justify-end">
            <button
              type="button"
              onClick={() => setWireframeMode((prev) => !prev)}
              aria-pressed={wireframeMode}
              className={`inline-flex items-center gap-2 border px-4 py-2 font-mono text-[10px] uppercase tracking-[0.16em] transition ${
                wireframeMode
                  ? "border-bronze-400 bg-bronze-500 text-stone-50"
                  : "border-stone-50/20 bg-charcoal-900/60 text-stone-200 hover:border-bronze-400"
              }`}
            >
              {wireframeMode ? (
                <Eye className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Layers className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>{wireframeMode ? "Finished PBR View" : "CAD Wireframe Reveal"}</span>
            </button>

            <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-stone-300">
              “{SITE_INFO.heroCopy.spirit}”
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
