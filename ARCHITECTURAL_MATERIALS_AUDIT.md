# ARCHITECTURAL_MATERIALS_AUDIT.md

**Project**: Incredoo Architects — Global Material, Glass, Wall & Physical Response Audit  
**Modules**: `src/components/three/proceduralTextures.ts`, `src/components/convrse/interiorSuite3d.ts`, `src/components/convrse/meetingRoom3d.ts`, `src/components/convrse/realArchitecture3d.ts`, `src/components/convrse/architecturalKit3d.ts`, `src/lib/humanCharacterEngine.ts`

---

## 1. PBR Material Surface Calibration

| Architectural Surface | Material Class & Configuration | Key Physical Properties | Collision Coupling |
|---|---|---|---|
| Structural Partition & Corridor Walls | `MeshStandardMaterial` with `stoneMap` / `marbleMap` / fluted stone | `roughness: 0.78–0.84`, `metalness: 0.02–0.04` | Category `"wall"` solid 0.24m–0.45m boxes |
| Engineered Oak & Marble Slabs | `MeshStandardMaterial` / `MeshPhysicalMaterial` (`marbleMaps`, `timberMaps`) | Floor oak matte sheen (`roughness: 0.42–0.52`), lobby marble (`roughness: 0.20–0.28`) | Registered `WalkableZoneBounds` locking human & camera `floorY` (`0.0m`, `0.12m`, `0.30m`, `0.02m`) |
| Architectural Glass Partitions & Shower Enclosures | `MeshPhysicalMaterial` (`southGlassMat`, `glassPaneMat`) | Transparent (`opacity: 0.16–0.30`), `roughness: 0.05–0.06`, `metalness: 0.08–0.10` | **Solid Collision Preserved**: Category `"glass"` prevents humans and cameras walking through transparent barriers (`suite-foyer-wall-w/e`, `suite-rear-glass`, `mr-glass-west`, `apt-south-glass-wall`, `apt-bath-glass-shower`) |
| Wall Artworks, 4K OLED TVs & Mirrors | `CanvasTexture` / `MeshBasicMaterial` + anodized aluminum & brass frames | Recessed bevel frame depth (`0.05m–0.08m`) + picture hood fixtures | Category `"artwork"` colliders (`brand-art-0..2`, `suite-tv-wall-mount`, `suite-flat-plaque`, `mr-display-wall`, `apt-tv-unit-art`, `apt-bath-mirror`) |
| Walnut Hinged Doors & Frames | `MeshStandardMaterial` mapped `timberMaps` + brushed brass handles | `roughness: 0.42`, `metalness: 0.05` | Category `"door"` dynamically synchronized with `setDoorOpen("suite-bedroom", open)` and `setDoorOpen("bedroom", doorsOpen)` |
| Furniture & Kitchen Appliances | Poly Haven 1K GLTFs + calibrated Kenney stainless/quartz kitchen (`roughness: 0.25–0.88`, `metalness: 0.0–0.72`) | Calibrated non-chalk albedo & metallic reflections | Categories `"furniture"`, `"table"`, `"chair"`, `"appliance"`, `"plinth"` matching visible bounds |
| Photorealistic Humans (10 Archetypes) | Rigged MIT `Bip01` GLB (`MeshStandardMaterial` split skin/hair/garment calibration) | `headRoughness: 0.55`, `opacity hair alphaTest: 0.38`, `bodyRoughness: 0.78` | Registered `AgentCapsuleState` (`radius: 0.28m`) enforcing human-to-human separation & environment sliding |

---

## 2. Glass & Opening Differentiation Verified

A common 3D bug causes transparent glass partitions to be excluded from collision, or conversely makes doorway frames solid. Both failures were eliminated:
- **Solid Transparent Glass (`category: "glass"`)**: Visually transparent while enforcing `enabled = true` collision.
- **Openable Doorways (`registerDoor`)**: When `isOpen === true`, collision & NavGrid traversal permit passage smoothly between `frameJambL` and `frameJambR`; when `isOpen === false`, the exact door leaf footprint (`door-col-<doorId>`) activates and blocks both capsule steps and NavGrid routes.
