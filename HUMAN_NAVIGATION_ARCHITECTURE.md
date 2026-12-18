# HUMAN_NAVIGATION_ARCHITECTURE.md

**Project**: Incredoo Architects — Centralized Human Navigation & Collision System  
**Primary Modules**:
- [`src/lib/architecturalNavigation.ts`](file:///Users/kumaraditya/Desktop/web/src/lib/architecturalNavigation.ts)
- [`src/lib/worldColliders.ts`](file:///Users/kumaraditya/Desktop/web/src/lib/worldColliders.ts)
- [`src/lib/humanCharacterEngine.ts`](file:///Users/kumaraditya/Desktop/web/src/lib/humanCharacterEngine.ts)
- [`src/data/humans.ts`](file:///Users/kumaraditya/Desktop/web/src/data/humans.ts)
- [`src/components/convrse/humanActors3d.ts`](file:///Users/kumaraditya/Desktop/web/src/components/convrse/humanActors3d.ts)

---

## 1. Architecture Overview

Every human character in the Incredoo 3D platform is parameterized as a physical capsule (`radius = 0.28m`, `height = spec.heightM ?? archetype.defaultHeightM`, `floorY`) registered inside a shared `ArchitecturalCollisionWorld`:

```text
HumanActorSpec (src/data/humans.ts)
   └─ navZone: "gallery" | "neighbourhood" | "suite"
   └─ floorY: nominal floor plane elevation (m)
         │
         ▼
createHumanCrowd (humanActors3d.ts)
   └─ Instantiates buildExperienceWorldNavigation(variant)
   └─ Links each actor to its ArchitecturalNavGrid + ArchitecturalCollisionWorld
         │
         ▼
createHumanCharacter (humanCharacterEngine.ts)
   ├─ Registers static & dynamic capsules in collisionWorld
   ├─ Builds obstacle-avoiding NavGrid path (navGrid.buildRoute)
   ├─ If destination unreachable (e.g. door closed) -> switches pose to "idle"
   └─ Per-frame step:
        desired (intendedX, intendedZ)
          ──▶ collisionWorld.resolveCapsuleMove(...) [3 passes + peer separation]
          ──▶ root.position.set(resolved.x, resolved.y, resolved.z)
          ──▶ Gait speed synchronized to actual resolved displacement (zero foot sliding)
```

---

## 2. Human Collision & Physics Rules

- **Collider Categories Supported**: `"wall"`, `"artwork"`, `"glass"`, `"column"`, `"furniture"`, `"table"`, `"chair"`, `"door"`, `"appliance"`, `"stair"`, `"plinth"`.
- **Vertical Filter**: Obstacles strictly above head clearance (`box.minY >= floorY + height - clearance`) or below floor slab (`box.maxY <= floorY + 0.04`) are ignored automatically (e.g., ceiling soffits/split-AC units high on walls do not block ground movement, while low tables, chairs, sofas, plinths, and full-height glass partitions block accurately).
- **3-Pass Sliding Resolution**: Prevents corner snagging or diagonal wall tunneling; pushes out along the shallowest axis when capsule centers approach flat surfaces.
- **Human-to-Human Separation**: Every standing, conversing, presenting, seated, and walking human maintains a minimum center separation `rA + rB = 0.56m` (with deterministic zero-overlap tie-breaker if spawned coincidentally).
- **Anti-Foot-Slide Synchronization**: `walkAction.timeScale` scales dynamically with `moveSpeedActual / walkSpeed`, slowing cleanly or switching to `idle` if a route is blocked by a closed door (`refreshNavRoute()`).

---

## 3. Lighting & Visual Integrity Preserved

- Existing MIT `Bip01` rigged photorealistic GLB humans (`public/models/humans/*.glb`), materials calibration, shadow casting LOD (`shadowDisableDistanceM`), and skeletal animation throttling (`halfRateDistanceM`, `cullAnimDistanceM`) remain completely intact.
- Floor elevation locking (`y = zone.floorY`) prevents sunken feet or floating heels across `Gallery (0.0m)`, `Neighbourhood Plinth (0.30m)`, `Inside Floor Suite (0.12m)`, and `Executive Meeting Room (0.02m)`.
