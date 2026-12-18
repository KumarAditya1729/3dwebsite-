# Architectural Asset Inventory

All asset file sizes, polygon counts, texture formats, and licenses below were verified directly via `ls`, `du`, and `threejs-model-inspect/scripts/inspect.mjs`. Full attribution records are maintained in [`public/models/CREDITS.md`](public/models/CREDITS.md) and [`public/hdr/CREDITS.md`](public/hdr/CREDITS.md).

## 1. Environment Maps (HDRI)
| Asset Path | Resolution | Source & License | Usage |
|---|---|---|---|
| `public/hdr/modern_evening_street_1k.hdr` | 1K Equirectangular | Poly Haven · CC0 1.0 | `DUSK` & `NIGHT` IBL reflections + warm architectural twilight |
| `public/hdr/kloofendal_48d_partly_cloudy_puresky_1k.hdr` | 1K Equirectangular | Poly Haven · CC0 1.0 | `DAY` natural daylight sky IBL reflections |

## 2. Photorealistic 3D Furniture, Architecture & Site Props
| Asset Path | Size | Triangles | Source & License | Status & Usage |
|---|---|---|---|---|
| `public/models/dining_table/dining_table_1k.gltf` | 2.18 MB | 1,048 | Poly Haven (Aron Łyczek) · CC0 1.0 | **New** — Inside Floor Suite Dining Table |
| `public/models/dining_chair_02/dining_chair_02_1k.gltf` | 899.5 KB | 22,013 | Poly Haven (James Ray Cock) · CC0 1.0 | **New** — 4 Upholstered Dining Chairs |
| `public/models/modern_wooden_cabinet/modern_wooden_cabinet_1k.gltf` | 2.72 MB | 24,976 | Poly Haven (Patrik Pangerl) · CC0 1.0 | **New** — Fluted Timber TV Credenza Console |
| `public/models/bar_chair_round_01/bar_chair_round_01_1k.gltf` | 2.68 MB | 14,373 | Poly Haven (Dairon Sanchez) · CC0 1.0 | **New** — 2 Kitchen Island Counter Stools |
| `public/models/calathea_orbifolia_01/calathea_orbifolia_01_1k.gltf` | 1.79 MB | 16,688 | Poly Haven (Rob Tuytel, Rico Cilliers) · CC0 1.0 | **New** — Reception & Living Foliage |
| `public/models/ceramic_vase_01/ceramic_vase_01_1k.gltf` | 408.6 KB | 10,296 | Poly Haven (James Ray Cock) · CC0 1.0 | **New** — Coffee & Dining Table Decor |
| `public/models/street_lamp_01/street_lamp_01_1k.gltf` | 2.36 MB | 30,610 | Poly Haven (Josh Dean) · CC0 1.0 | **New** — Neighbourhood Boulevard Streetlamps |
| `public/models/sofa_03/sofa_03_1k.gltf` | 664 KB | — | Poly Haven (Fran Calvente) · CC0 1.0 | Existing — Living & AV Lounge Sofa |
| `public/models/ArmChair_01/ArmChair_01_1k.gltf` | 756 KB | — | Poly Haven (Kirill Sannikov) · CC0 1.0 | Existing — Reception & Living Lounge Chair |
| `public/models/modern_coffee_table_01/modern_coffee_table_01_1k.gltf` | 1.3 MB | — | Poly Haven (Amin) · CC0 1.0 | Existing — Living Coffee Table |
| `public/models/side_table_01/side_table_01_1k.gltf` | 500 KB | — | Poly Haven (James Ray Cock) · CC0 1.0 | Existing — Living Side Table |
| `public/models/modern_ceiling_lamp_01/modern_ceiling_lamp_01_1k.gltf` | 436 KB | — | Poly Haven (James Ray Cock) · CC0 1.0 | Existing — Living Ceiling Pendant |
| `public/models/modular_urban_apartments_facade/modular_urban_apartments_facade_1k.gltf` | 15.72 MB | 270,045 | Poly Haven (James Ray Cock) · CC0 1.0 | Existing — Terrace Skyline & Scroll Facade |
| `public/models/buildings/{suburban,commercial,modular}/*.glb` | 1.2 MB | — | Kenney · CC0 1.0 | Existing — Neighbourhood Suburban Context |
| `public/models/furniture/*.glb` (refined materials) | 312 KB | 92–436 | Kenney · CC0 1.0 | Existing — Steel Fridge, Hob, Sink, Chimney Hood, Bed, Reception Chair |

### Rejected / Pruned Heavy Assets
During asset inspection via `inspect.mjs`, the following Poly Haven models exceeded mobile/web triangle and size budgets and were removed:
- `tree_small_02` (96.30 MB, 2,062,487 tris) -> Replaced by lightweight procedural multi-branch architectural trees with alpha-tested organic botanical leaf cards.
- `shrub_01` (6.56 MB, 156,012 tris) & `pachira_aquatica_01` (4.90 MB, 76,914 tris) -> Replaced by `calathea_orbifolia_01` (1.79 MB, 16,688 tris).

## 3. Rigged Photorealistic Human Characters (`public/models/humans/`)
All 10 assets use Meshopt + `KHR_mesh_quantization`, 1024×1024 WebP PBR color + normal maps, and an 80-joint `Bip01` skeleton (~7.8 MB total, MIT License from `models.codelove.in`):
- `business-female-01.glb` (903 KB, 8,966 tris) — Receptionist
- `business-female-02.glb` (1.36 MB, 8,640 tris) — Senior Design Patron (with glasses)
- `business-female-03.glb` (825 KB) — Interior Designer / Female Visitor
- `business-female-04.glb` (593 KB) — Client Executive
- `business-male-01.glb` (792 KB) — Neighbourhood Executive
- `business-male-04.glb` (573 KB) — Lead Design Architect (waistcoat)
- `business-male-05.glb` (569 KB) — Principal Architect
- `business-male-06.glb` (491 KB) — Gallery Visitor
- `female-adult-02.glb` (1.0 MB, 8,940 tris) — Suite Resident
- `male-adult-02.glb` (846 KB, 7,312 tris) — Homeowner

## 4. Client Architectural Gaps Documented
- Exact CAD/BIM/Revit `.rvt` or `.ifc` construction drawings of a specific Jabalpur development were not present in the repository; the existing project specifications in `src/data/convrseExperience.ts` (`Floors 01–14`, `Flats 01–04`: 1,720 / 2,340 / 1,810 / 2,480 sq.ft.) are preserved and represented via modular structural concrete/stone/glazing architecture.
