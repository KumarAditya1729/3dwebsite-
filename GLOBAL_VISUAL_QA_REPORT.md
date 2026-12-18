# GLOBAL_VISUAL_QA_REPORT.md

**Verification Environment**: Production Next.js 16.5.2 server (`PORT=3000 npm run start`) inspected via headless Google Chrome with live WebGL rendering.  
**Screenshot Output Directory**: `/Users/kumaraditya/.gemini/antigravity/brain/b2559b9f-07ff-4c36-8175-19481c6e977e/scratch/global_qa_final/`

---

## 1. Runtime & Console Integrity

- **Main Walkthrough & Experience Centre (`task-1077`)**: `13` screenshots captured, `consoleErrors: []`, `pageErrors: []`, `failedRequests: []`.
- **Executive Meeting Room & `/showroom` (`task-1087` / `task-1105`)**: `consoleErrors: []`, `pageErrors: []`.

---

## 2. Scene-by-Scene Visual Verification Notes

1. **Experience Centre `01 Reception` & `02 Brand Wall` (`qa_01_reception.jpg`, `qa_02_brand_wall.jpg`, `qa_mr_overview` accident capture)**:
   - Photorealistic receptionists, visitors, and executives stand naturally behind and beside the marble counter; `gallery-walker-1` walks along the exhibition spine cleanly in front of the brass-framed gallery artworks (`Maharaja Mansion`, `Opalz by Danube`, `Travertine Water Court`) with zero wall or frame penetration.
2. **Experience Centre `03 AV Room`, `04 Scale Model`, `05 Neighbourhood`**:
   - Screening hall wall, AV plinth model, Chesterfield sofa, 14-floor structural cutaway tower, and courtyard avenues display crisp shadows and non-colliding characters (`model-architect`, `model-visitor`, `city-walker` walking on courtyard pavers clear of buildings/villas).
3. **Experience Centre `06 Inside Floor Suite` (`qa_06_suite_overview.jpg`, `qa_07_suite_bedroom_day.jpg`, `qa_08_suite_living.jpg`)**:
   - **Pre-fix visual inspection catch**: Initial capture (`06_interior_suite_dusk.jpg`) revealed the newly added South Foyer solid wall at `z = +5.6` occluded the overview camera framing.
   - **Post-fix verified**: Replacing South Foyer wing walls with transparent structural glass partitions flanking the central Walnut Portal and placing `"overview"` / `"explore"` camera inside the portal (`zInterior + 4.65`) restored a crisp architectural cutaway composition showing Living Lounge, Dining Table, `home-owner`/`home-designer`/`home-walker`, and a clean sightline through the Walnut Bedroom Doorway into the sunlit King Bedroom (`qa_07_suite_bedroom_day.jpg`).
4. **Executive Meeting Room (`qa_mr_overview.jpg`, `qa_mr_table.jpg`, `qa_mr_presentation.jpg`, `qa_mr_glazing.jpg`)**:
   - Verified zero oversized heads, zero table/wall camera clipping, clean scale across two calmly seated executives, ergonomic castered chairs, 8K presentation wall, fluted walnut acoustic slats, ceiling cove lighting, credenza, and skyline glazing.
5. **Showroom `/showroom` (`qa_showroom_02_reception.jpg`, `qa_showroom_05_unit10b.jpg`)**:
   - Verified realistic marble Concierge Lobby reception with `AvatarActor` (`HumanCharacter`) staff/visitors and Unit 10-B Interior Walkthrough showing Poly Haven sofa/armchair, island bar, kitchen cabinets, smart TV, and updated free-roam/orbit collision coupling.
