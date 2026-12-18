# COLLISION_TEST_REPORT.md

**Verification Run Date**: Latest Post-Edit Run (`2026-12-17`)  
**Build & Static Checks**: `npx tsc --noEmit && npm run lint && npm run build` — **EXIT CODE 0** (30/30 routes built, zero TypeScript or ESLint errors).  
**Automated Collision & NavMesh Suite**: `/tmp/coll-tsconfig.json` compiled from live `src/lib/architecturalNavigation.ts`, `src/lib/worldColliders.ts`, and `src/data/humans.ts` — **41 PASSED, 0 FAILED**.

---

## Phase 9 Verification Checklist & Actual Observed Outputs

| Verification Check | Observed Assertion Result | Scope Covered |
|---|---|---|
| `[x]` Human cannot pass through interior walls | **PASS** — `home-walker` blocked & pushed clear of `suite-part-left` (`z = zInterior - 2.0`) | Both `intro` and `scroll` variants |
| `[x]` Human cannot pass through wall-mounted pictures / OLED TV | **PASS** — `gallery-walker-1` blocked by `brand-art-1`; `home-walker` blocked by `suite-tv-console` & `suite-tv-wall-mount` | Both `intro` and `scroll` variants |
| `[x]` Human cannot pass through furniture & dining tables | **PASS** — `home-walker` blocked & slid clear of `suite-dining-table`, `suite-dining-chair-l`, and `suite-sofa` | Both `intro` and `scroll` variants |
| `[x]` Human cannot pass through solid transparent glass | **PASS** — `home-walker` blocked by `suite-foyer-wall-e` (`glass`) and `suite-rear-glass` (`z = zInterior - 5.27`) | Both `intro` and `scroll` variants |
| `[x]` Human cannot pass through closed doors | **PASS** — With `suite-bedroom` closed, `door-col-suite-bedroom` blocks step AND `suiteNav.findPath` returns `reachable: false` | Both `intro` and `scroll` variants |
| `[x]` Human can walk through open doorways & navigate rooms | **PASS** — With `suite-bedroom` open, `suiteNav.findPath` routes cleanly across Living -> Dining -> Kitchen -> Bedroom through `[0.35, zInterior-2.0]` (`4 pts` direct path; `14 pts` full `home-walker` patrol loop) | Both `intro` and `scroll` variants |
| `[x]` Human does not sink into or float above floors | **PASS** — Suite capsule locked to `y = 0.12m`; Neighbourhood `city-walker` locked to courtyard plinth `y = 0.30m` | Exact float match verified (`< 1e-4`) |
| `[x]` Peer human capsule separation | **PASS** — `home-walker` steered clear of `home-owner` (`sep = 0.56m >= 0.54m`) | Both `intro` and `scroll` variants |
| `[x]` All crowd roster walk routes reachable & obstacle-free | **PASS** — `gallery-walker-1` (`11`/`15` pts), `city-walker` (`5` pts), `home-walker` (`14` pts) verified `reachable: true` and `isPointBlocked === false` | Both `intro` and `scroll` variants |
| `[x]` Camera respects walls, glazing, glass showers, mirrors & tables | **PASS** — Meeting Room West Glass (`x = -5.52`) & Table blocked; Showroom Unit 10-B Glass Shower, Mirror & Closed Bedroom Door blocked; Open Bedroom Door traversable; Showroom Reception rear wall blocked | Meeting Room + `/showroom` |
