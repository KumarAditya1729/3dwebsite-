# BUILDING_VISUAL_QA_REPORT.md

**Live Inspection Environment**: Fresh Next.js 16.5.2 Production Server (`PORT=3000 npm run start` after `npx tsc --noEmit && npm run lint && npm run build`, exit `0`) rendered via headless Google Chrome with WebGL.  
**Before Baseline Archive**: `/Users/kumaraditya/.gemini/antigravity/brain/b2559b9f-07ff-4c36-8175-19481c6e977e/scratch/residential_qa/` (`17` JPEGs)  
**After Phase 15 Archive**: `/Users/kumaraditya/.gemini/antigravity/brain/b2559b9f-07ff-4c36-8175-19481c6e977e/scratch/phase15_qa/` (`18` JPEGs verified: `consoleErrors: []`, `pageErrors: []`, `failedRequests: []`, `badResponses: []`).

---

## Verified Visual Before-and-After Observations

1. **`01_bldg_a_exterior.jpg`, `02_bldg_b_exterior.jpg`, `03_both_buildings.jpg` (Building A 50F, Building B 25F, Twin Masterplan)**:
   - Pushing `<SkyAtmosphere fogNear={128} fogFar={360} />` eliminated atmospheric haze over the top levels of the 50-storey Building A tower.
   - Real Poly Haven `jacaranda_tree`, `tree_small_02`, `street_lamp_01`, `modular_street_seating`, scanned asphalt boulevard, and HDRI sky reflections (`kloofendal_48d_partly_cloudy_puresky_1k.hdr`) replaced cartoon geometric trees and synthetic reflection cards.
2. **`04_isolated_floor_10.jpg` (Isolated Floor 10 Cutaway)**:
   - Partitioned 5-unit slab rendered cleanly with scanned concrete core edges, marble central corridor, parquet unit floors, interior partition walls, cantilevered balconies, and glass guardrails.
3. **`05_living_room.jpg` (Living Room)**:
   - Confirmed leather `sofa_03` + `throw_pillows_01`, `ArmChair_01`, `Ottoman_01`, `book_encyclopedia_set_01`, trimmed `fern_02`, grounded `potted_plant_04`, marble-plinth brass floor lamp, and warm linen curtains over `10 × 4.5` oak parquet planks.
4. **`06_kitchen_dining.jpg` (Kitchen & Dining)**:
   - Confirmed total removal of low-poly Kenney appliances; replaced with stainless French-door fridge, marble backsplash & countertop, induction hob + `brass_pot_01`, range hood, gooseneck faucet, monolithic cream honed-travertine kitchen island (brick-paver mismatch resolved), `bar_chair_round_01`, and `dining_table` + `dining_chair_02`.
5. **`07_master_bedroom.jpg` (Master Bedroom)**:
   - Confirmed `LuxuryKingPlatformBed` with warm cream linen panels + percale bedding + zigzag `throw_pillows_01`, brass wall sconces, oak nightstands, walnut fluted slats, and walnut wardrobe.
6. **`08_ensuite_bathroom.jpg` (En-Suite Bathroom)**:
   - Confirmed champagne curtain pulled clear to window edge, sculpted `LatheGeometry` vessel basin & curved chrome mixer, backlit brass mirror, sculpted ceramic WC, tiled wet zone, glass rain shower, and brushed brass towel bar.
7. **`12_main_experience_suite.jpg` (`/`, Stage 06 Inside Floor Suite)**:
   - Confirmed Mixamo realistic human characters grounded accurately beside updated Poly Haven props and sculpted kitchen/bedroom furnishings without console or asset failures.
8. **Lighting Moods & Viewports (`10a_living_golden.jpg`, `10b_living_night.jpg`, `vp_*`, `11_architecture_bldg_b.jpg`)**:
   - Verified zero errors or overlapping breakage across `1920x1080`, `1440x900`, `1366x768`, `1024x768`, `768x1024`, and `390x844`, and responsive Day/Golden/Night lighting transitions.
