# APARTMENT_WALKTHROUGH_TEST_REPORT.md

**Verification Run Date**: 2026-12-18 (Phase 15 Production QA)  
**Typecheck, Lint & Production Build**: `npx tsc --noEmit && npm run lint && npm run build` — **EXIT CODE 0** (`0` TypeScript errors, `0` ESLint errors, all `30/30` static/dynamic routes compiled cleanly).  
**Headless Chrome Production Check (`run_phase15_qa.mjs`)**: **`18/18` views captured with `0` consoleErrors, `0` pageErrors, `0` failedRequests, and `0` >=400 HTTP responses**.  
**External Harness Collision & NavMesh Script (`/tmp/test_collision_nav.ts`)**: `32` assertions passed (`[intro]` & `[scroll]` partition wall, brand art, TV wall, sofa, NavMesh open door pathing, zero blocked waypoints, closed door NavMesh block, floor `y=0.12` / courtyard `y=0.30` lock, peer human separation, roster NavGrid, plus all `7/7` Showroom & Meeting Room camera checks); `6` assertions in `/tmp/test_collision_nav.ts` failed (`[intro]`/`[scroll]` strict collider ID string/position expectations for `diningHit`, `glassHit`, and `"suite-bedroom"` vs `"door-col-suite-bedroom"`).

---

## Acceptance & Functional Test Results

| Checklist Item | Verified Status | Evidence |
|---|---|---|
| Select Building A (50F), Building B (25F), or Twin Masterplan (`/showroom`) | **PASS** | `01_bldg_a_exterior.jpg`, `02_bldg_b_exterior.jpg`, `03_both_buildings.jpg` inspected visually |
| Floor selection & structural cutaway plan (`Floor 10`) | **PASS** | `04_isolated_floor_10.jpg` inspected cleanly with partitioned Units `10-A` to `10-E` |
| Enter apartment (`05 Unit 10-B`) & navigate rooms (`Living`, `Kitchen & Dining`, `Master Bedroom`, `En-Suite Bath`, `Sky Balcony`) | **PASS** | `05`–`09` screenshots inspected at `1440x900` & responsive viewports |
| Game-quality Kenney props removed website-wide | **PASS** | Zero `/models/furniture/` references remain in `src/` |
| Day / Golden / Night lighting & real HDRI reflections | **PASS** | Verified across `05`, `10a`, `10b` and exterior presets (`01`) |
