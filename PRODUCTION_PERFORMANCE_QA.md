# Production Performance QA

## Verification Summary
- **Production Build (`npm run build`):** Passed with 0 errors; 30/30 static routes generated.
- **Tab Visibility & Off-Screen Pausing:** Verified `useDocumentVisible()` + `inView` wired to `frameloop` across all 4 `<Canvas>` components.
- **Adaptive Quality:** Verified `detectHardwareQualityProfile()`, `getCappedDpr()`, and `AdaptivePerformanceMonitor` in `ShowroomExperience.tsx`.
- **Asset Caching:** Verified `Cache-Control: public, max-age=31536000, immutable` configured in `next.config.ts` for `/models/*`, `/textures/*`, and `/hdr/*`.
- **On-Demand Loading:** Verified `next/dynamic` code splitting for showroom scenes and removal of eager top-level `useGLTF.preload(...)` calls in `FurnitureModels.tsx`.
