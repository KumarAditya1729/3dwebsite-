# Texture & Memory Optimization

## Texture & Asset Caching
- Added `Cache-Control: public, max-age=31536000, immutable` headers in `next.config.ts` for `/models/:path*`, `/textures/:path*`, and `/hdr/:path*`.
- Prevents redundant network re-fetches of `public/textures/pbr` (39 MB) and `public/hdr` (4.5 MB) across route transitions and repeat visits.

## Memory & Lifecycle
- `ShowroomExperience.tsx` dynamically mounts only the active `sceneMode` (`reception`, `opening`/`building`/`floor`, or `apartment`), ensuring inactive scenes are unmounted and their R3F-managed geometries/materials are released.
- `useDocumentVisible()` halts `useFrame` loops when the tab is hidden, preventing unnecessary GPU command buffer allocation in the background.
