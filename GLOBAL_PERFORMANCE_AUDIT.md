# Global Performance Audit — Incredoo Architects (Phase 16)

## Architecture & Asset Inventory
- **Framework:** Next.js 16.5.2 (Turbopack, Cache Components, Partial Prefetching), React 19.3.1
- **3D Engine:** Three.js `0.187.0`, `@react-three/fiber` `9.8.2`, `@react-three/drei` `10.7.9`, `@react-three/postprocessing` `3.2.2`
- **Active `<Canvas>` Instances:** 4 (`ShowroomExperience.tsx`, `PageSpatialBackdrop.tsx`, `SpatialWorldExperience.tsx`, `SceneLoader.tsx`)
- **Public 3D & Texture Assets:**
  - `public/models`: 365 MB total (`jacaranda_tree` 205 MB, `tree_small_02` 96 MB, `modular_urban_apartments_facade` 16 MB, `humans` 7.8 MB, `modular_street_seating` 7.3 MB, plus furniture assets)
  - `public/textures`: 39 MB (`public/textures/pbr`)
  - `public/hdr`: 4.5 MB
  - `public/images`: 4.0 MB

## Key Bottlenecks Identified
1. **Eager Furniture Preloading:** `src/components/showroom/FurnitureModels.tsx` executed 8 top-level `useGLTF.preload(...)` calls on module import, forcing all 8 furniture GLTFs to download even when viewing the building exterior or reception.
2. **Monolithic Showroom Scene Imports:** `ShowroomExperience.tsx` statically imported `ReceptionScene`, `Tower50Interactive`, and `ApartmentWalkthroughScene`, bundling all three scenes together.
3. **Background Tab Rendering:** None of the 4 `<Canvas>` instances paused `frameloop` when `document.hidden` was true.
4. **DPR & Adaptive Scaling:** `SpatialWorldExperience` and `SceneLoader` allowed DPR up to `1.75`, and `useShowroomStore` lacked hardware-based initial quality detection and runtime frame-time downgrading.
5. **Asset HTTP Caching:** `next.config.ts` lacked explicit `Cache-Control: public, max-age=31536000, immutable` headers for `/models/*`, `/textures/*`, and `/hdr/*`.
