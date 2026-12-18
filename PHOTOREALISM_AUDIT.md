# Photorealism Audit — Incredoo Architects 3D Experience Centre

## 1. Existing Stack & Experience Structure
- **Framework**: Next.js 16.5.2 (App Router, Turbopack, Cache Components), React 19.3.1, TypeScript, Tailwind CSS v4.
- **3D Engine**: Three.js `0.187.0` (`WebGLRenderer`), `@react-three/fiber` `9.8.2`, `@react-three/drei` `10.7.9`.
- **Experience Stages (`src/data/convrseExperience.ts`)**:
  1. `01` Entry / Reception (`z = 6` in intro, `10` in scroll)
  2. `02` Brand Wall (`z = -3.2` / `-2`)
  3. `03` AV Room (`z = -20` / `-38`)
  4. `04` Scale Model & Floors (`z = -38.5` / `-51`)
  5. `05` Neighbourhood (`z = -54.5` / `-19`)
  6. `06` Inside Floor Suite (`z = -74` / `-95`, sub-zones: Full Home, Living & TV + AC, Dining & Lights, Kitchen & Fridge, Bedroom & Doors; Lighting moods: `DUSK`, `DAY`, `NIGHT`; Floors 01–14 & Flats `01..04`).
- **Additional 3D Route**: `/showroom` (`ShowroomExperience.tsx`, `ReceptionScene.tsx`, `Tower50Interactive.tsx`, `ApartmentWalkthroughScene.tsx`).

## 2. Root-Cause Findings from Baseline Screenshots & Code Audit
1. **Infinite Wireframe Grid & Open Void**: `realArchitecture3d.ts` previously rendered `GridHelper(180, 90, 0x3b729c, 0x1a2c42)` over a glossy blue-tinted plane, giving the AV Room, Neighbourhood, and gallery corridors a synthetic wireframe aesthetic.
2. **Disconnected Floating Cutaway Floors (`04 Scale Model`)**: Lifting floors above the selected floor (`targetOffset = 0.72`) previously left upper floors floating in mid-air with no elevator core, stairwell shaft, or structural guide columns connecting floors 01–14.
3. **Synthetic Neighbourhood (`05 Neighbourhood`)**: Surrounding residential zone consisted of a round dark-blue platter with a glowing cyan `RingGeometry`, 4 boxy glass towers, and cone-shaped `ConeGeometry` trees without real roads, sidewalks, curbs, parking bays, compound walls, or streetlamps.
4. **Over-Exposed & Chalk-White Floor Suite (`06 Inside Floor Suite`)**:
   - Interior `PointLight` intensities (`36`, `28`, `22` with `decay = 1.25–1.3`) plus `toneMappingExposure = 1.32–1.45` and disabled `renderer.shadowMap` caused dining table, chairs, walls, and Kenney appliances (`tableGlass.glb`, `chairModernCushion.glb`, `kitchenFridgeLarge.glb`) to blow out to flat `#FFFFFF`.
   - Ceiling lacked dropped gypsum false ceiling coffers, dark downlight housings, wall skirting baseboards, door jamb architraves, sliding terrace glazing, and sheer drapery.
5. **Primitive Capsule Humanoids**: Both Experience Centre (`humanActors3d.ts`, 10 actors) and `/showroom` (`AvatarActor.tsx`, 3 actors) previously used `CapsuleGeometry` and `SphereGeometry` mannequins.
6. **Camera Framing & Cross-Zone Occlusion**:
   - `04 Model` camera (`[5.4, 3.8, -31.8]`) cropped studio human heads at the lower edge and pushed the model behind the right UI panel.
   - `05 Neighbourhood` camera (`[3.2, 4.4, -49.5]` / `[5.4, 7.6, -42.2]`) intersected the Scale Model plinth silhouette at `(0, 0, -38.5)`.

## 3. Summary of Architectural Reconstruction Implemented
- Replaced `GridHelper` void with an enclosed exhibition gallery (`paver` stone flooring, charcoal plaster perimeter walls, steel portal frames, timber acoustic ceiling louvers, and `2048×2048` `PCFSoftShadowMap` shadows).
- Built `src/components/convrse/architecturalKit3d.ts` (`createPhotorealisticDevelopment`, `createDetailedVilla`, `createStructuralCutawayTower`, `createNeighbourhoodEnvironment`, `createRealisticTreesGroup`).
- Built `src/components/convrse/interiorSuite3d.ts` (`buildPhotorealisticInteriorSuite`) with real Poly Haven 1K furnishings, calibrated steel/quartz/oak kitchen & suite surfaces, stepped false ceiling, walnut skirting & door architraves, terrace glazing & skyline, and balanced physical `DUSK`/`DAY`/`NIGHT` HDRI lighting.
- Built centralized `src/data/humans.ts`, `src/lib/humanCharacterEngine.ts`, and `src/components/three/HumanCharacter.tsx` powering all 10 MIT-licensed rigged `Bip01` GLB humans across the Experience Centre and `/showroom`.

## 4. Implementation Task Register

| Task ID | Description | Priority | Files Affected | Dependencies | Status | Verification Evidence |
|---|---|---|---|---|---|---|
| T-01 | Global Human Character Engine & MIT GLB Roster | P0 | `src/data/humans.ts`, `src/lib/humanCharacterEngine.ts`, `src/components/three/HumanCharacter.tsx`, `src/components/convrse/humanActors3d.ts`, `src/components/showroom/AvatarActor.tsx`, `src/components/showroom/ReceptionScene.tsx` | GLB inspection via `inspect.mjs` | Done | `post_fix_exp_rec2.jpg`, `post_fix_showroom_rec.jpg`, zero `CapsuleGeometry` in `src/` |
| T-02 | Extended Surface PBR Texture Generators | P0 | `src/components/three/proceduralTextures.ts` | Three.js `CanvasTexture` | Done | `getSurfaceTextureSet` (`asphalt`, `paver`, `woodPlank`, `kitchenTile`, `lawn`, `foliageLeaf`) verified rendered |
| T-03 | Photorealistic Towers, Villas, Foliage & Structural Cutaway Core | P0 | `src/components/convrse/architecturalKit3d.ts` | T-02 | Done | `qa2_03_av.jpg`, `qa2_04_model.jpg` (continuous RC core + 4 guide columns, zero floating slabs) |
| T-04 | Neighbourhood Streetscape Reconstruction | P0 | `src/components/convrse/architecturalKit3d.ts`, `src/data/humans.ts` | T-02, T-03 | Done | `qa3_05_neighbourhood.jpg` (asphalt roads, lane stripes, curbs, sidewalks, park, trees, lamps) |
| T-05 | Inside Floor Suite Architecture, Poly Haven Assets & Lighting Calibration | P0 | `src/components/convrse/interiorSuite3d.ts`, `public/models/*` | Poly Haven 1K downloads + `inspect.mjs` | Done | `qa_06_interior_night.jpg`, `qa_06_kitchen_day.jpg`, `vp_1920x1080.jpg` |
| T-06 | Gallery Enclosure, Dual HDRI Moods & Camera Composition | P1 | `src/components/convrse/realArchitecture3d.ts`, `src/data/convrseExperience.ts`, `src/components/convrse/ExperienceCentreIntro.tsx`, `src/components/convrse/ScrollSequence.tsx` | T-03, T-04, T-05 | Done | Verified across `1920×1080`, `1440×900`, `1366×768`, `1024×768`, `768×1024`, `390×844` |
| T-07 | Multi-Viewport Visual QA, Build & Deliverables | P1 | `tsc`, `eslint`, `next build`, 7 report docs | T-01..T-06 | Done | Zero TS/lint/build/console/network errors across all checks |
