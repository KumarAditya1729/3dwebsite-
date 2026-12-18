# Three.js Rendering Optimization

## Implemented Changes
1. **Tab-Visibility Frameloop Gating (`useDocumentVisible` in `src/lib/performanceEngine.ts`):**
   - Wired into all 4 `<Canvas>` instances (`ShowroomExperience.tsx`, `PageSpatialBackdrop.tsx`, `SpatialWorldExperience.tsx`, `SceneLoader.tsx`).
   - Sets `frameloop="never"` whenever `!inView || !docVisible`, immediately halting WebGL rendering when scrolled off-screen or when the browser tab is backgrounded.
2. **Adaptive Performance & DPR Scaling (`src/lib/performanceEngine.ts`):**
   - `detectHardwareQualityProfile()` selects `"performance"`, `"balanced"`, or `"high"` based on `navigator.hardwareConcurrency`, `deviceMemory`, and mobile user-agent detection.
   - `getCappedDpr(profile)` caps DPR to `[1, 1.5]` (high), `[1, 1.25]` (balanced), and `[1, 1]` (performance). `SpatialWorldExperience` and `SceneLoader` were also capped at `[1, 1.5]`.
   - `AdaptivePerformanceMonitor` tracks rolling 45-frame averages inside R3F `useFrame` and automatically downgrades quality + pixel ratio if average frame time exceeds 42ms.
3. **Selective Post-Processing & Shadows:**
   - `ShowroomExperience` disables shadows and antialiasing in `"performance"` mode and restricts `EffectComposer` + `Bloom` to `"high"` mode or `"balanced"` opening mode.
