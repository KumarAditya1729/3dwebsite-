# INTERIOR_ARCHITECTURE_RECONSTRUCTION.md

**Project**: Incredoo Architects — Architectural Continuity & Interior Finishing Reconstruction  
**Affected Files**:
- [`src/components/convrse/realArchitecture3d.ts`](file:///Users/kumaraditya/Desktop/web/src/components/convrse/realArchitecture3d.ts)
- [`src/components/convrse/interiorSuite3d.ts`](file:///Users/kumaraditya/Desktop/web/src/components/convrse/interiorSuite3d.ts)
- [`src/components/convrse/meetingRoom3d.ts`](file:///Users/kumaraditya/Desktop/web/src/components/convrse/meetingRoom3d.ts)
- [`src/components/showroom/ApartmentWalkthroughScene.tsx`](file:///Users/kumaraditya/Desktop/web/src/components/showroom/ApartmentWalkthroughScene.tsx)
- [`src/components/showroom/ReceptionScene.tsx`](file:///Users/kumaraditya/Desktop/web/src/components/showroom/ReceptionScene.tsx)

---

## 1. Architectural Continuity Upgrades Implemented

1. **Gallery-to-Suite Atrium Bridge & Entrance Foyer (`realArchitecture3d.ts` + `interiorSuite3d.ts`)**:  
   - Added continuous travertine bridge flooring (`atriumSlab`) and timber soffit framing (`atriumSoffit`) physically linking the Scale Model / Gallery Hall floor slab across the previously open gap into the Inside Floor Suite at `z = zInterior + 5.6`.
   - Constructed a South Foyer Walnut Doorway Portal (`x = -1.82..+0.82`) with walnut architraves, brass floor threshold bar, walnut overhead header beam, and clear frameless structural glass wing partitions (`foyerWallWest`, `foyerWallEast`, `southGlassMat`). This creates an unbroken physical building envelope while preserving unobstructed visual sightlines into the furnished residence.
2. **Suite-to-Meeting-Room Executive Corridor (`realArchitecture3d.ts`, Scroll Mode)**:  
   - Added a continuous marble floor gallery corridor (`x = 7.15`), timber acoustic outer wall (`x = 8.2`), and structural roof soffit running along the East wing from the Inside Floor Suite (`zInterior - 5.6`) straight into the Executive Meeting Room's east walnut entrance doorway (`x = 5.96, zMeeting + 2.84`), eliminating floating room separation in the full scroll experience.
3. **Interactive Walnut Door State Synchronization (`interiorSuite3d.ts` & `ApartmentWalkthroughScene.tsx`)**:  
   - Added `setDoorOpen(open: boolean)` on `InteriorSuiteHandles` (`doorPivot.rotation.y = open ? 0.72 : 0`) wired via `world.setSuiteBedroomDoorOpen(open)` to synchronized NavGrid rebuilding.
   - Wired `/showroom` Unit 10-B's existing animated `bedroomDoorRef` directly to `buildShowroomApartmentNavigation(doorsOpen)` so visual door swing matches physical camera permeability 1:1.

---

## 2. Calibrated Camera Boundaries & Interior Proportions

- **Experience Centre (`ExperienceCentreIntro.tsx`) & Scroll (`ScrollSequence.tsx`)**:  
  - Calibrated `EXPERIENCE_STOPS[5]` (`"explore"`) and `HOME_SHOWCASE_ZONES[0]` (`"overview"`) at `[3.8, 2.25, -69.35]` (`zInterior + 4.65`) inside the South Foyer glass threshold so camera framing showcases Living, Dining, Kitchen, and the open Bedroom Doorway in clean one-shot composition (`qa_06_suite_overview.jpg`, `qa_07_suite_bedroom_day.jpg`).
  - Meeting Room camera presets (`Overview`, `Executive Table`, `Presentation Wall`, `Glazing & Door`, `Material Study`), dolly controls, and `OrbitControls` run through `resolveCameraPosition(...)`, eliminating any wall, glazing, table, or ceiling clipping (`qa_mr_overview.jpg`..`qa_mr_glazing.jpg`).
- **Showroom (`/showroom`)**:  
  - `ApartmentWalkthroughScene.tsx` replaces its legacy single-box kitchen island check with full 3-pass sliding collision across exterior walls, partition walls, closed doors, glass shower & panoramic glazing, TV unit, bathroom vanity/mirror, dining table, bed, wardrobe, and kitchen counters.
  - `ReceptionScene.tsx` enforces rear travertine wall and desk collision on lobby OrbitControls.

---

## 3. Architectural Source Assets Gap Disclosure

- Structural shell geometry (portal beams, coffered soffits, partition walls, walnut trim, mullions, glass partitions, Executive Meeting Room table & credenza) is authored procedurally to exact metric real-estate dimensions using Incredoo's PBR material library; loaded architectural props and furniture use Poly Haven CC0 (`_1k.gltf`) and Kenney CC0 (`.glb`) assets in `public/models/`. Client BIM/Revit `.ifc`/custom `.glb` CAD deliverables were not present in the repository and are documented honestly as custom architectural studio geometry.
