# NAVMESH_AND_ROOM_CONNECTIVITY.md

**Project**: Incredoo Architects — Walkable NavGrid & Architectural Room Connectivity  
**Modules**: [`src/lib/architecturalNavigation.ts`](file:///Users/kumaraditya/Desktop/web/src/lib/architecturalNavigation.ts), [`src/lib/worldColliders.ts`](file:///Users/kumaraditya/Desktop/web/src/lib/worldColliders.ts), [`src/components/convrse/realArchitecture3d.ts`](file:///Users/kumaraditya/Desktop/web/src/components/convrse/realArchitecture3d.ts), [`src/components/convrse/interiorSuite3d.ts`](file:///Users/kumaraditya/Desktop/web/src/components/convrse/interiorSuite3d.ts)

---

## 1. Walkable NavGrid Specifications

Instead of unrestricted straight-line lerping between points, `ArchitecturalNavGrid` discretizes each walkable environment into a uniform 2D navigation grid inflated by `agentRadius`:

| NavGrid Instance | Bounds `(minX..maxX, minZ..maxZ)` | Cell Size | Inflation Radius | Purpose |
|---|---|---|---|---|
| `galleryNav` | `(-9.5..6.5, zModel+4.2..zReception+1.0)`, `y=0` | `0.38m` | `0.29m` | Guides `gallery-walker-1` cleanly around Reception desk/planters, Brand Wall artworks, AV lounge sofa/plinth, and Scale Model plinth |
| `neighbourhoodNav` | `(locCenterX±7.8, zLocation±5.1)`, `y=0.30m` | `0.36m` | `0.27m` | Guides `city-walker` along paved courtyard promenades avoiding all mid-rise towers, villas, houses, and compound boundary walls |
| `suiteNav` | `(-6.2..6.0, zInterior-5.2..zInterior+4.4)`, `y=0.12m` | `0.32m` | `0.27m` | Guides `home-walker` across Living Lounge, Dining Perimeter, Kitchen Island aisle, and through the open Walnut Bedroom Doorway (`x=0.35, zInterior-2.0`) |

### Path Planning Pipeline
1. **Cell Walkability Marking**: Tests every grid cell `(wx, wz)` with `world.isPointBlocked(wx, wz, agentRadius, floorY)` against active `"enabled"` colliders (ignoring disabled open doors).
2. **Nearest-Cell Snap**: Ensures route endpoints just outside an obstacle edge snap cleanly to the nearest unobstructed navigable cell.
3. **Octile A\* Search with Corner-Cut Prevention**: 8-connected search forbids diagonal transitions unless both orthogonal neighbor cells are walkable (prevents grazing walls, door jambs, or dining chair corners).
4. **Supercover Line-of-Sight String Pulling**: Collapses redundant grid steps into natural, direct architectural walking legs whenever all intermediate cells pass `hasLineOfSight()`.

---

## 2. Dynamic Doorway & Room Connectivity Graph

```text
01 Reception Lobby (zReception)
   └── Continuous Exhibition Gallery Floor Slab & Baffle Colonnade
       └── 02 Brand Wall (zBrand) ── 03 AV Screening Hall (zAv) ── 04 Scale Model Hall (zModel)
           └── Atrium Bridge Slab + Timber Soffit (`realArchitecture3d.ts`)
               └── South Entrance Foyer Walnut Portal (`x=-1.8..+0.8, z=zInterior+5.6`) + Flanking Glass Screens
                   └── 06 Inside Floor Suite (Living Lounge ─ Dining ─ Kitchen)
                       ├── Hinged Walnut Bedroom Doorway (`doorId: "suite-bedroom"`, width 1.78m at `x=0.35, z=zInterior-2.0`)
                       │     ├── OPEN  -> `suiteNav` routes `home-walker` cleanly into Master Bedroom (`zInterior-3.65`)
                       │     └── CLOSED -> `door-col-suite-bedroom` activates; `suiteNav.rebuild()` blocks room crossing cleanly
                       └── East Executive Gallery Corridor (`variant === "scroll"`, `x=6.0..8.2, z=zInterior-5.6..zMeeting+2.84`)
                             └── Walnut Conference Doorway (`x=5.96, z=zMeeting+2.84`) -> 09 Executive Meeting Room
```

- **Showroom Route (`/showroom`)**: `buildShowroomApartmentNavigation(doorsOpen)` links `doorsOpen` React/Zustand store state dynamically to `collisionWorld.setDoorOpen("bedroom", doorsOpen)` so Unit 10-B's hinged bedroom doorway blocks free-roam visitors when shut and allows seamless walkthrough when open.
