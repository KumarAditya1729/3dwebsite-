# Scene Loading Architecture

## Progressive & On-Demand Scene Loading
1. **Viewport & Tab Gating:** All 4 `<Canvas>` instances (`ShowroomExperience`, `PageSpatialBackdrop`, `SpatialWorldExperience`, `SceneLoader`) use `IntersectionObserver` (`inView`) combined with `useDocumentVisible()` (`docVisible`) to set `frameloop="never"` when off-screen or backgrounded.
2. **Mode-Based Scene Splitting:** `ShowroomExperience` dynamically loads `Tower50Interactive`, `ReceptionScene`, and `ApartmentWalkthroughScene` via `next/dynamic` (`ssr: false`) only when their corresponding `sceneMode` is active.
3. **On-Demand Furniture Preloading:** `preloadApartmentFurniture()` in `FurnitureModels.tsx` defers downloading the 8 furniture GLTFs until apartment entry.
