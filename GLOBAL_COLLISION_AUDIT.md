# GLOBAL_COLLISION_AUDIT.md

**Project**: Incredoo Architects — Immersive 3D Web Experience  
**Audit Scope**: Website-wide audit of every 3D scene, human character controller, camera rig, and architectural collision boundary.

---

## 1. Scenes, Canvases & Character Controllers Audited

| Route / Experience | Scene Builder / Component | Human Controller | Camera Controller |
|---|---|---|---|
| `/` Experience Centre Intro | `src/components/convrse/ExperienceCentreIntro.tsx` -> `buildRealExperienceWorld("intro")` | `createHumanCrowd("intro")` (`humanActors3d.ts` -> `humanCharacterEngine.ts`) | Damped stop interpolation + pointer parallax |
| `/` Full-Page Scroll Sequence (Chapters 01–09) | `src/components/convrse/ScrollSequence.tsx` -> `buildRealExperienceWorld("scroll")` | `createHumanCrowd("scroll")` (`humanActors3d.ts` -> `humanCharacterEngine.ts`) | Continuous scroll chapter spline (`waypoints`) + `OrbitControls` & GSAP presets (`sIdx === 8`) |
| `/` Inside Floor Suite | `src/components/convrse/interiorSuite3d.ts` | Shared `home-designer`, `home-owner`, `home-walker` (`src/data/humans.ts`) | `HOME_SHOWCASE_ZONES` zone overrides |
| `/` Executive Meeting Room | `src/components/convrse/meetingRoom3d.ts` | Calmly seated `executive-female-senior` & `executive-male` | Bounded `OrbitControls` + GSAP presets (`Overview`, `Executive Table`, `Presentation Wall`, `Glazing & Door`, `Material Study`) |
| `/showroom` Concierge Reception | `src/components/showroom/ReceptionScene.tsx` | `AvatarActor` -> `<HumanCharacter>` (`SHOWROOM_RECEPTION_ROSTER`) | R3F `OrbitControls` |
| `/showroom` Unit 10-B Walkthrough | `src/components/showroom/ApartmentWalkthroughScene.tsx` | First-person visitor walkthrough (`1.55m` eye height) | R3F `OrbitControls` + Guided Glide + WASD / Touch D-Pad Free-Roam |

---

## 2. Root Causes Discovered Before Remediation

1. **Unchecked Direct Waypoint Interpolation (`src/lib/humanCharacterEngine.ts`)**:  
   Walking actors (`gallery-walker-1`, `city-walker`, `home-walker`) previously interpolated `root.position.lerpVectors(...)` blindly between hardcoded waypoints with zero spatial obstacle queries, zero capsule separation, and zero doorway awareness.
2. **Waypoints Cutting Directly Through Furniture & Partition Walls (`src/data/humans.ts`)**:  
   - `home-walker` traversed `[-2.8, zInterior+2.6] -> [2.8, zInterior+2.6] -> [2.8, zInterior-2.0] -> [-2.2, zInterior-2.0]`, slicing directly across the Dining Table (`[1.6, zInterior+2.4]`), Dining Chairs, and along the `z = -2.0` Master Bedroom Partition Wall instead of passing through the walnut doorway (`x = -0.54..+1.24`).  
   - `gallery-walker-1` walked `x = 3.4` past `zAv - 4.4`, clipping the corner of `avTowerSample` (`avCourtPlinth` spanning `x = 2.1..6.3`).  
   - `city-walker` patrolled `locCenterX ± 4.2, zLocation ± 3.6`, intersecting outer neighbourhood buildings & villas.
3. **Single-Object Collision Only in `/showroom` (`ApartmentWalkthroughScene.tsx`)**:  
   Free-roam camera collision checked only one hardcoded `hitsIsland` box (`nextX > -5.1 && nextX < -3.2 && nextZ > -1.3 && nextZ < 0.7`), allowing visitors to walk straight through exterior walls, closed bedroom door, bathroom partition wall, glass shower enclosure, panoramic window glazing, sofa, bed, TV console, and vanity/mirror.
4. **Unprotected Wall Mounts, Artworks, and Solid Glass Partitions**:  
   Brand Wall artworks (`brand-art-0..2`), Suite 4K OLED TV & plaque (`suite-tv-wall-mount`, `suite-flat-plaque`), terrace sliding glass (`suite-rear-glass`), foyer glass partitions (`suite-foyer-wall-w/e`), Meeting Room west glass curtain (`mr-glass-west`), and Showroom glass shower / panoramic windows lacked physical collider boxes.
5. **Architectural Gap Between Gallery / Suite / Meeting Room**:  
   `Inside Floor Suite` (`zInterior`) and `Executive Meeting Room` (`zMeeting = -134`) stood separated past `hallEndZ` without physical connecting foyer portals, atrium slabs, or east gallery corridor links.

---

## 3. Global Remediation Summary

- Built [`src/lib/architecturalNavigation.ts`](file:///Users/kumaraditya/Desktop/web/src/lib/architecturalNavigation.ts): `ArchitecturalCollisionWorld` (categorized AABB + cylinder colliders, dynamic `doorId` registries, `WalkableZoneBounds` floor/ceiling locking, 3-pass capsule-vs-AABB & peer-human sliding separation, and `resolveCameraPosition`) + `ArchitecturalNavGrid` (inflated 2D obstacle grid, octile A* pathfinding, string-pull smoothing, dynamic `rebuild()` on door state changes).
- Built [`src/lib/worldColliders.ts`](file:///Users/kumaraditya/Desktop/web/src/lib/worldColliders.ts): Centralized collider & NavGrid builders covering Reception, Brand Wall, AV Room, Scale Model, Neighbourhood, Inside Floor Suite, Meeting Room, Showroom Reception, and Showroom Unit 10-B.
- Updated `humanCharacterEngine.ts`, `humanActors3d.ts`, `humans.ts`, `interiorSuite3d.ts`, `realArchitecture3d.ts`, `ScrollSequence.tsx`, `ExperienceCentreIntro.tsx`, `ApartmentWalkthroughScene.tsx`, and `ReceptionScene.tsx` to share this global collision & navigation system.
