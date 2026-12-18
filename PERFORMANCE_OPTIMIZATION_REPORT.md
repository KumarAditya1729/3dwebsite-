# Performance Optimization Report

## 1. Geometry, Polygon & Texture Budgets
- **Heavy Model Filtering**: Excluded `tree_small_02` (96.30 MB, 2,062,487 tris), `shrub_01` (6.56 MB, 156,012 tris), and `pachira_aquatica_01` (4.90 MB, 76,914 tris) prior to production integration. Kept web-optimized 1K Poly Haven CC0 furniture (`dining_table` 1,048 tris, `dining_chair_02` 22,013 tris, `modern_wooden_cabinet` 24,976 tris, `calathea_orbifolia_01` 16,688 tris, `ceramic_vase_01` 10,296 tris) and MIT Meshopt-compressed human GLBs (491 KB – 1.36 MB each, 7,312 – 8,966 tris).
- **Procedural 512px PBR Surfaces**: Asphalt, sandstone pavers, oak planks, porcelain kitchen tile, turf lawn, and organic leaf-cluster textures are procedurally generated once and cached in memory (`surfaceCache` & `textureCache` in `src/components/three/proceduralTextures.ts`) with zero extra network requests.

## 2. Caching, Loading Priority & LOD
- **GLTF & HDRI Caching**: `gltfCache` and `hdrCache` in `realArchitecture3d.ts`, plus `prototypeCache` in `humanCharacterEngine.ts`, prevent duplicate downloads or duplicate Meshopt/PMREM processing across stage transitions or Showroom remounts.
- **Staged Priority Preloading**: Reception human GLBs (`rec-*`) preload at entry before queueing distant Neighbourhood and Floor Suite models, minimizing initial lobby wait time.
- **Distance-Based Character LOD**:
  - `> 18m`: Skeletal `AnimationMixer` steps at ~28–30 Hz.
  - `> 34m`: Dynamic `castShadow` disables cleanly.
  - `> 58m`: Far character updates throttle to ~8 Hz.
  - Reduced-Motion Support: Honors `prefers-reduced-motion: reduce` by holding crisp static frames cleanly.

## 3. Resource Disposal & Hardware Constraints
- `realArchitecture3d.ts` `dispose()` stops all character `AnimationMixer`s (`uncacheRoot`), disposes cloned character materials, HDRI `PMREM` targets, custom sky shaders, procedural canvas textures, and `interiorSuite` textures on unmount.
- Renderer caps DPR at `Math.min(window.devicePixelRatio || 1, 1.75)` and limits shadow-casting lights strictly to the single global directional `sunKey` (`2048×2048` `PCFSoftShadowMap`) rather than multi-shadow point lights.
