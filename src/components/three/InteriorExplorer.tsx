"use client";

import { useState } from "react";
import { Environment, Lightformer, OrbitControls } from "@react-three/drei";
import { EffectComposer, Bloom, ToneMapping } from "@react-three/postprocessing";
import { ToneMappingMode } from "postprocessing";
import { ThreeDScene } from "./SceneLoader";
import { SkyAtmosphere } from "./SkyAtmosphere";
import { MaterialExplorer } from "./MaterialExplorer";
import { LightingController } from "./LightingController";
import { LuxuryInteriorModel } from "./LuxuryInteriorModel";
import { ArchitecturalMaterialId, LightingPresetId } from "./proceduralTextures";

function InteriorRoomScene({
  materialId,
  lighting,
}: {
  materialId: ArchitecturalMaterialId;
  lighting: LightingPresetId;
}) {
  return (
    <>
      <SkyAtmosphere
        lighting={lighting}
        fogNear={55}
        fogFar={175}
        shadowExtent={10}
        shadowFar={80}
        domeRadius={140}
        toneMappingManagedByComposer
      />

      <Environment resolution={64} frames={1}>
        <Lightformer
          form="rect"
          intensity={2.2}
          color="#fff3de"
          scale={[10, 5, 1]}
          position={[0, 5, 0]}
          rotation={[Math.PI / 2, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={2.6}
          color="#dce9f7"
          scale={[8, 6, 1]}
          position={[7, 2.4, 4]}
          rotation={[0, -Math.PI / 3, 0]}
        />
        <Lightformer
          form="rect"
          intensity={1.5}
          color="#f4dec0"
          scale={[8, 4, 1]}
          position={[-7, 2.2, 2]}
          rotation={[0, Math.PI / 2, 0]}
        />
      </Environment>

      <group position={[0, -1.35, 0]}>
        <LuxuryInteriorModel
          materialId={materialId}
          lighting={lighting}
          showEnclosure
          showGlassCurtainWall
          curtainWallOpacity={0.24}
        />
      </group>

      <OrbitControls
        target={[0.1, 0.25, -0.7]}
        enablePan={false}
        minDistance={3.4}
        maxDistance={8.5}
        minPolarAngle={Math.PI / 3.4}
        maxPolarAngle={Math.PI / 2.04}
        minAzimuthAngle={-Math.PI / 2.6}
        maxAzimuthAngle={Math.PI / 2.6}
      />

      <EffectComposer multisampling={0}>
        <Bloom intensity={0.35} luminanceThreshold={0.95} luminanceSmoothing={0.22} mipmapBlur />
        <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
      </EffectComposer>
    </>
  );
}

export function InteriorExplorer({ dark = false }: { dark?: boolean }) {
  const [material, setMaterial] = useState<ArchitecturalMaterialId>("stone");
  const [lighting, setLighting] = useState<LightingPresetId>("golden");

  return (
    <div
      className={`grid grid-cols-1 gap-8 border p-6 lg:grid-cols-12 lg:p-10 ${
        dark
          ? "border-stone-50/15 bg-charcoal-800 text-stone-50"
          : "border-charcoal-900/15 bg-stone-100 text-charcoal-900"
      }`}
    >
      <div className="lg:col-span-7">
        <ThreeDScene
          camera={{ position: [-2.4, 1.4, 4.4], fov: 44 }}
          className="h-[400px] w-full border border-charcoal-900/15 md:h-[500px]"
          badgeText="Concept Luxury Lounge · Drag to Orbit"
          ariaLabel="Interactive 3D furnished luxury interior room explorer with material and lighting controls"
        >
          <InteriorRoomScene materialId={material} lighting={lighting} />
        </ThreeDScene>
      </div>

      <div className="flex flex-col justify-between gap-6 lg:col-span-5">
        <div>
          <p className="font-mono-label text-bronze-500">Interior &amp; Material Explorer</p>
          <h3 className="mt-3 font-display text-3xl font-light tracking-tight md:text-4xl">
            Bespoke Living Space, Finishes &amp; Lighting
          </h3>
          <p className={`mt-3 text-sm leading-relaxed ${dark ? "text-stone-300" : "text-stone-600"}`}>
            Explore curved bouclé seating, fluted oak paneling, backlit Calacatta marble, brass
            luminaires, and sheer drapery across shifting material palettes and solar lighting.
          </p>
        </div>

        <div className="space-y-6">
          <MaterialExplorer value={material} onChange={setMaterial} dark={dark} />
          <LightingController value={lighting} onChange={setLighting} dark={dark} />
        </div>
      </div>
    </div>
  );
}
