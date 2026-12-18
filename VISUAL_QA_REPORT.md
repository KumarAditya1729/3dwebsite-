# Visual & Technical QA Report

## 1. Automated Build, Type & Lint Verification (Post Final Edit)
- `npx tsc --noEmit` — **Passed** (0 TypeScript errors).
- `npm run lint` — **Passed** (`eslint` exited with code 0).
- `npm run build` — **Passed** (Next.js 16.5.2 Turbopack compiled & generated 30/30 routes in 17s).
- `grep -rnE "CapsuleGeometry|capsuleGeometry" src/` — **Passed** (0 remaining primitive humanoid capsules).

## 2. Live Production Server & Headless Chrome WebGL E2E Results
Verified on `PORT=3000 npm run start` via Chrome DevTools Protocol (`--enable-webgl --use-gl=angle --use-angle=swiftshader-webgl`):
- **Console Errors**: `[]` (0 errors)
- **Uncaught Page Exceptions**: `[]` (0 errors)
- **Failed Asset Requests (HTTP >= 400 or network failure)**: `[]` (0 failures)

### Interactive Feature & Stage Coverage Verified
- **6 Navigation Stages**: `01 Entry`, `02 Brand`, `03 AV`, `04 Model`, `05 Location`, `06 Explore` — tested click transitions and camera glides.
- **Floor & Apartment Selection**: Clicked Floor `12` (`Floor 12 · Select Any Flat`, displaying `Flat 1201..1204` metadata, splitting cutaway floors smoothly along continuous RC lift core and corner guide columns).
- **Interior Room Sub-Zones & Lighting Moods**: Tested `Full Home`, `Kitchen & Fridge`, `DUSK`, `DAY`, and `NIGHT` controls; confirmed actual 3D HDRI/sunlight/point-light/background shifts across presets without blown-out white surfaces.
- **Showroom Route (`/showroom`)**: Verified `02 Reception` on desktop (`1440×900`) and mobile (`390×844`) with grounded photorealistic `Receptionist`, `Male Visitor`, and `Female Visitor` actors and properly positioned `<Html>` role tags.
- **Viewports Tested**: `1920×1080`, `1440×900`, `1366×768`, `1024×768`, `768×1024`, and `390×844`.

## 3. Acceptance Checklist Status
- [x] Building displays reinforced-concrete slabs, columns, balconies, mullions, and podium landscaping (`qa2_03_av.jpg`, `qa2_04_model.jpg`).
- [x] Floors feature continuous structural lift/stair core and guide columns (`qa2_04_model.jpg`).
- [x] Floor & apartment selection works accurately while preserving project data (`Floor 12` / `Flat 1201..1204`).
- [x] Neighbourhood rebuilt with asphalt roads, lane markings, sidewalks, park, lamps, realistic multi-branch trees, and residential buildings (`qa3_05_neighbourhood.jpg`).
- [x] Interior Suite upgraded with Poly Haven dining/living furnishings, calibrated steel/quartz kitchen appliances, stepped false ceiling, skirting, doors, and balanced lighting (`qa_06_interior_night.jpg`, `qa_06_kitchen_day.jpg`, `vp_1920x1080.jpg`).
- [x] All human characters upgraded to diverse MIT-licensed rigged `Bip01` GLB humans grounded on `y = 0` (`post_fix_exp_rec2.jpg`, `post_fix_showroom_rec.jpg`).
- [x] All 7 required documentation reports & task register authored cleanly.
