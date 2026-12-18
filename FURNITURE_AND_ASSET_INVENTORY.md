# FURNITURE_AND_ASSET_INVENTORY.md

**Inventory Audit Date**: 2026-12-18 (Phase 15 Remediation)  
**Repository Directories**: `public/models/` & `public/textures/pbr/` ([`public/models/CREDITS.md`](file:///Users/kumaraditya/Desktop/web/public/models/CREDITS.md))

---

## 1. Phase 15 Game-Asset Removal & Poly Haven Replacement

All low-poly stylized Kenney Furniture Kit game props (`bedDouble.glb`, `kitchenFridgeLarge.glb`, `kitchenCabinet.glb`, `kitchenCabinetUpperDouble.glb`, `kitchenStoveElectric.glb`, `hoodModern.glb`, `kitchenSink.glb`, `kitchenMicrowave.glb`, `lampWall.glb`, `lampRoundFloor.glb`, `bookcaseOpen.glb`, `chairModernCushion.glb`) were removed from active interior scenes in `ApartmentWalkthroughScene.tsx`, `FurnitureModels.tsx`, `interiorSuite3d.ts`, and `realArchitecture3d.ts`, and replaced with real Poly Haven 1K GLTF assets plus multi-part Lathe/Extruded architectural fixtures ([`LuxuryArchitecturalJoinery.tsx`](file:///Users/kumaraditya/Desktop/web/src/components/showroom/LuxuryArchitecturalJoinery.tsx)).

## 2. Active Real 3D Assets Used Across Units & Buildings

| Category | Asset Path | Source / License | Usage in Reconstructed Scenes | Calibration & Grounding |
|---|---|---|---|---|
| Living Seating & Lounge | `/models/sofa_03/sofa_03_1k.gltf`, `ArmChair_01_1k.gltf`, `Ottoman_01_1k.gltf`, `throw_pillows_01_1k.gltf` | Poly Haven (CC0) | Unit 10-B Living & Experience Suite (`/`) | Native 1K PBR textures, grounded at `y=0` / seat surface |
| Tables & Casegoods | `/models/modern_coffee_table_01/...`, `side_table_01/...`, `modern_wooden_cabinet/...` | Poly Haven (CC0) | Living centerpiece, bedroom nightstands & dressing console | Grounded via `y=0` origin |
| Dining & Bar Suite | `/models/dining_table/...`, `dining_chair_02/...` (×4), `bar_chair_round_01/...` (×2), `brass_vase_02/...` | Poly Haven (CC0) | Unit 10-B Dining & Breakfast Island, Reception, Experience Suite | Native 1K oak/leather/brass PBR |
| Botanicals & Styling | `/models/potted_plant_04/...`, `fern_02/...`, `ceramic_vase_01/...`, `book_encyclopedia_set_01/...`, `hanging_picture_frame_01/...`, `02/...`, `brass_pot_01/...` | Poly Haven (CC0) | Living, Bedroom nightstands/walls, Kitchen hob, Experience Suite | Frond/foliage height calibrated (`fern_02` `0.18m`) |
| Site & Streetscape | `/models/jacaranda_tree/...`, `tree_small_02/...`, `street_lamp_01/...`, `modular_street_seating/...` | Poly Haven (CC0) | Building A (50F), Building B (25F), Twin Masterplan, Tower25 | Replaced stylized primitive lollipop trees on site grounds |
| Environment HDRIs | `/hdr/kloofendal_48d_partly_cloudy_puresky_1k.hdr`, `/hdr/modern_evening_street_1k.hdr`, `/hdr/glasshouse_interior_1k.hdr` | Poly Haven (CC0) | Physical IBL reflections across Exterior Day, Exterior Golden/Night, and Interiors | Replaced synthetic `<Lightformer>` rects |
| Humans & Facade Reference | `/models/humans/*.glb` (10 MIT rigs), `/models/modular_urban_apartments_facade/...` | ReadyPlayerMe / Poly Haven (CC0/MIT) | Global crowd, receptionists, courtyard, terrace backdrop | Collision capsule (`architecturalNavigation.ts`) |

## 3. Source Gaps Documented Honestly

- Proprietary manufacturer-specific Revit/BIM models (`.ifc` / commercial `.glb` models for Bosch/Miele appliances or Kohler/TOTO sanitaryware) were not provided by the client.
- To avoid low-poly game assets while staying accurate to architectural millwork specs, the kitchen appliance run, platform bed, fluted cabinetry, sconces, floor lamp, ceramic vessel basin, rimless WC, and mixer faucets are constructed with curved `LatheGeometry` / `TubeGeometry` / beveled multi-part meshes (`LuxuryArchitecturalJoinery.tsx`) dressed in real Poly Haven scanned steel, marble, oak, and linen textures.
