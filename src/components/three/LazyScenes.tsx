"use client";

import dynamic from "next/dynamic";
import { SceneLoader } from "./SceneLoader";

export const LazyShowroomExperience = dynamic(
  () => import("@/components/showroom/ShowroomExperience").then((m) => m.ShowroomExperience),
  {
    ssr: false,
    loading: () => (
      <div className="min-h-screen w-full bg-charcoal-900">
        <SceneLoader label="Initializing 5-Story Interactive Residence Tower" />
      </div>
    ),
  },
);

export const LazySpatialWorldExperience = dynamic(
  () => import("./SpatialWorldExperience").then((m) => m.SpatialWorldExperience),
  {
    ssr: false,
    loading: () => (
      <div className="h-screen w-full bg-charcoal-900">
        <SceneLoader label="Entering 25-Storey Architectural World" />
      </div>
    ),
  },
);

export const LazyImmersiveHero = dynamic(
  () => import("./HeroPavilionScene").then((m) => m.ImmersiveHero),
  {
    ssr: false,
    loading: () => (
      <div className="min-h-[92vh] w-full bg-charcoal-900 lg:min-h-screen">
        <SceneLoader label="Entering Incredoo Architectural Pavilion" />
      </div>
    ),
  },
);

export const LazyBuildingExplorer = dynamic(
  () => import("./BuildingExplorer").then((m) => m.BuildingExplorer),
  {
    ssr: false,
    loading: () => (
      <div className="h-[520px] w-full bg-charcoal-900">
        <SceneLoader label="Loading Building Explorer" />
      </div>
    ),
  },
);

export const LazyInteriorExplorer = dynamic(
  () => import("./InteriorExplorer").then((m) => m.InteriorExplorer),
  {
    ssr: false,
    loading: () => (
      <div className="h-[480px] w-full bg-charcoal-900">
        <SceneLoader label="Loading Interior & Material Sandbox" />
      </div>
    ),
  },
);

export const LazyArchitecturalReveal = dynamic(
  () => import("./ArchitecturalRevealScene").then((m) => m.ArchitecturalRevealScene),
  {
    ssr: false,
    loading: () => (
      <div className="h-[460px] w-full bg-charcoal-900">
        <SceneLoader label="Loading Architectural Reveal" />
      </div>
    ),
  },
);

export const LazyInteractiveMasterplan = dynamic(
  () => import("./InteractiveMasterplan").then((m) => m.InteractiveMasterplan),
  {
    ssr: false,
    loading: () => (
      <div className="h-[480px] w-full bg-charcoal-900">
        <SceneLoader label="Loading Spatial Masterplan" />
      </div>
    ),
  },
);

export const LazyXRExperience = dynamic(
  () => import("./XRExperience").then((m) => m.XRExperience),
  {
    ssr: false,
    loading: () => (
      <div className="h-[540px] w-full bg-charcoal-900">
        <SceneLoader label="Loading 360° VR Concept Suite" />
      </div>
    ),
  },
);

export const LazyLocation3DTerrainMap = dynamic(
  () => import("./Location3DTerrainMap").then((m) => m.Location3DTerrainMap),
  {
    ssr: false,
    loading: () => (
      <div className="h-[460px] w-full bg-charcoal-900">
        <SceneLoader label="Loading 3D Location Terrain Map" />
      </div>
    ),
  },
);

export const LazyPageSpatialBackdrop = dynamic(
  () => import("./PageSpatialBackdrop").then((m) => m.PageSpatialBackdrop),
  {
    ssr: false,
    loading: () => (
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-br from-stone-100/70 via-transparent to-stone-200/40"
      />
    ),
  },
);

export const LazyHomeServices3DStage = dynamic(
  () => import("./HomeServices3DStage").then((m) => m.HomeServices3DStage),
  {
    ssr: false,
    loading: () => (
      <div className="h-[520px] w-full border border-stone-50/15 bg-charcoal-800">
        <SceneLoader label="Loading Interactive 3D Discipline Stage" />
      </div>
    ),
  },
);
