# GLTF / GLB Asset Optimization Report

## Asset Footprint
- Total `public/models` size: **365 MB**
- Largest directories:
  - `public/models/jacaranda_tree`: 205 MB
  - `public/models/tree_small_02`: 96 MB
  - `public/models/modular_urban_apartments_facade`: 16 MB
  - `public/models/humans`: 7.8 MB
  - `public/models/modular_street_seating`: 7.3 MB

## Loading & Preload Optimization
- Removed 8 eager top-level `useGLTF.preload(...)` calls from `src/components/showroom/FurnitureModels.tsx`.
- Replaced with an exported `preloadApartmentFurniture()` helper so furniture GLTFs are only preloaded on-demand when entering an apartment walkthrough, rather than during initial page load or exterior tower viewing.
