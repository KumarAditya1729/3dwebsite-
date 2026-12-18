# BUILDING_A_ARCHITECTURAL_RECONSTRUCTION.md

**Building**: Building A — `Incredoo Sky Residence` (`50 Storeys`, `5 Units/Floor = 250 Apartments`)  
**Primary Component**: [`src/components/showroom/Tower50Interactive.tsx`](file:///Users/kumaraditya/Desktop/web/src/components/showroom/Tower50Interactive.tsx)  
**Data Config**: [`src/data/showroom.ts`](file:///Users/kumaraditya/Desktop/web/src/data/showroom.ts) (`BUILDING_CONFIG`, `SHOWROOM_BUILDINGS.A`)

---

## 1. Phase 1 Audit vs Reconstructed State

| Element | Before Overhaul | Reconstructed Real-World Architecture |
|---|---|---|
| Structural Envelope | Single translucent curtain cube wrapping flat slab rectangles | 8 continuous reinforced-concrete perimeter columns (`54.4m`), board-formed concrete slabs, solar bronze glass curtain (`mats.glass.tinted`), anodized brass mullion fins |
| Balconies & Railings | None | Alternating cantilevered travertine balcony decks (`balconiesRef`) + laminated safety glass guardrails (`railsRef`) across 50 floors |
| Arrival Podium | Unframed transparent box on smooth cylinder | Double-height glazed lobby (`mats.glass.clear`), cantilevered porte-cochère concrete canopy with brushed brass fascia, illuminated concierge interior core |
| Rooftop | Single dark box + emissive cube | Multi-tiered dark iron mechanical screen (`mats.metal.matteBlack`) + brushed brass sky-crown pergola (`mats.metal.brass`) |
| Isolated Floor Plan (`Floor 1..50`) | **5 glowing solid beige cubes** (`<boxGeometry args={[2.7, 0.9, 2.7]} />`) | **`IsolatedFloorCutawayPlan`**: Continuous RC lift & stair core with brass elevator doors, travertine center corridor, 5 separated partitioned residential apartments (`Units A–E`) with interior oak flooring, cutaway living/bedroom divider walls, interior furnishing massing, and cantilevered balconies with laminated safety glass balustrades |
| Site Surroundings | Plain circular plinth | Asphalt access boulevard, travertine walkways, entrance gate piers, warm architectural streetlamps (`ArchitecturalStreetLamp`), and multi-crown organic trees (`LandscapeTree`) |

---

## 2. Preserved Project Specifications

- Preserves `BUILDING_CONFIG.totalFloors = 50` (`Floor 1..50`, `elevationMeters = floorNumber * 3.4m`).
- Preserves all 5 residential unit typologies per floor (`Unit A: 2BHK 1,380 sq.ft.`, `Unit B: 3BHK 1,940 sq.ft.`, `Unit C: 3BHK 2,050 sq.ft.`, `Unit D: 3BHK/5BHK 2,180–3,420 sq.ft.`, `Unit E: 5BHK/Penthouse 3,280–4,650 sq.ft.`).
