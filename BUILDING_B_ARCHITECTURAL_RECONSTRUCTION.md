# BUILDING_B_ARCHITECTURAL_RECONSTRUCTION.md

**Building**: Building B — `Horizon Atrium Residence` (`25 Storeys` + Sky Club & Level 23–25 Sky Penthouse)  
**Primary Components**:
- [`src/components/three/Tower25Model.tsx`](file:///Users/kumaraditya/Desktop/web/src/components/three/Tower25Model.tsx) (`/architecture`, `/interiors`, `BuildingExplorer.tsx`)
- `BuildingBCompanion` in [`src/components/showroom/Tower50Interactive.tsx`](file:///Users/kumaraditya/Desktop/web/src/components/showroom/Tower50Interactive.tsx) (`/showroom` Building Switcher `Bldg B · 25F` & `Both Buildings`)  
**Data Config**: [`src/data/showroom.ts`](file:///Users/kumaraditya/Desktop/web/src/data/showroom.ts) (`SHOWROOM_BUILDINGS.B`), [`src/data/projects.ts`](file:///Users/kumaraditya/Desktop/web/src/data/projects.ts)

---

## 1. Phase 1 Audit vs Reconstructed State

| Architectural Component | Initial Audit | Reconstructed Architectural Detail |
|---|---|---|
| Structural System | 25 instanced slabs + translucent rails without perimeter corner columns or exterior louvers | 4 external board-formed reinforced-concrete structural corner piers (`0.44m–0.56m`), bronze mullions, and full-height **vertical teak/oak exterior louver screens** |
| Floor & Spandrel Rhythm | Uniform stacked bands | Alternating travertine spandrel ledges + Level 14 outward **Sky Deck projection** (`sx/sz = 1.06`) + tapered Crown Floors (`21–25`) |
| Building B Exterior Context | Landscaped courtyard apron & pool without boulevard/gate context | Extended perimeter **asphalt access boulevard**, travertine entrance sidewalk (`36m x 1.6m`), travertine entrance gatehouse piers, architectural streetlamps, and stepped lawn courts |
| Twin-Site Selection (`/showroom`) | Building B absent from `/showroom` | Added `activeBuilding: "A" | "B" | "both"` in [`useShowroomStore.ts`](file:///Users/kumaraditya/Desktop/web/src/store/useShowroomStore.ts) and UI toggle (`Bldg A · 50F` / `Bldg B · 25F` / `Both Buildings`) in `ShowroomExperience.tsx` |
| Isolated Floors (`1..25`) | Floor exploration unavailable on Building B inside showroom | Selecting any Building B floor `1..25` isolates its engineered rift-oak partitioned floor plate (`IsolatedFloorCutawayPlan`) cleanly |
