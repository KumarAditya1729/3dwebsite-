# ARCHITECTURAL_MATERIAL_LIBRARY.md

**Module**: [`src/lib/architecturalMaterials.ts`](file:///Users/kumaraditya/Desktop/web/src/lib/architecturalMaterials.ts)  
**Supporting Textures**: [`src/components/three/proceduralTextures.ts`](file:///Users/kumaraditya/Desktop/web/src/components/three/proceduralTextures.ts)  
**Texture Root**: `/public/textures/pbr/<set>/{diff_1k.jpg,nor_gl_1k.jpg,rough_1k.jpg,ao_1k.jpg}` (`14` CC0 Poly Haven 1K scanned PBR sets)  
**Exports**: `ARCHITECTURAL_MATERIAL_CATALOG` (`29` catalog entries across 5 families), `getScannedPbrSet()`, `createArchitecturalMaterialPalette()`.

---

## Centralized Photo-Scanned PBR Surface Specifications

### 1. Wood (`wood: Record<WoodFinishId, MeshStandardMaterial>`)
- `walnut` (`american_walnut_veneer`, `repeat [2,2]`) — Fluted feature walls, skirting, bedroom framing, kitchen trim, and floating bathroom vanity.
- `smokedWalnut` (`smoked_walnut_veneer`, `repeat [2,2]`) — Modular upper kitchen cabinetry, shadow-gap joinery, and sliding wardrobes.
- `oak` (`oak_veneer_01`, `repeat [2,2]`) — Door architraves and trim.
- `parquetFloor` (`rectangular_parquet`, `repeat [10, 4.5]`, `aoIntensity: 0.20`) — Residential parquet flooring across Unit 10-B and isolated floor cutaways.
- `teak` (`american_walnut_veneer`, `repeat [1,6]`) — Building B exterior architectural louvers.

### 2. Marble & Stone (`stone: Record<StoneFinishId, MeshStandardMaterial>`)
- `whiteMarble` (`marble_01`, `repeat [2.2, 2.2]`, `roughness: 0.28`) — Waterfall kitchen island top, full-height marble backsplash, vanity slab, media top.
- `marbleTile` (`marble_tiles`, `repeat [3,2]`, `roughness: 0.36`) — En-suite wet-zone walls & isolated corridor flooring.
- `granite` (`granite_tile_02`, `repeat [4,2.5]`, `roughness: 0.48`) — Slip-resistant bathroom floor tiles.
- `concrete` (`concrete_wall_006`, `repeat [2,4]`, `roughness: 0.92`) — Reinforced concrete columns, structural slabs & lift cores.
- `facadeTile` (`concrete_tile_facade`, `repeat [3,6]`) — Cladding panels & spandrels on Building A & Building B.
- `travertine` (`marble_01`, `#ece2d3` honed cream tint, `roughness: 0.44`) — Monolithic honed kitchen island base, cantilevered balconies, gate piers.
- `plaster` (`plastered_wall_02`, `repeat [4,2]`) — Troweled Venetian plaster interior walls.
- `paver` (`concrete_pavers_02`, `repeat [14,2]`) — Exterior promenade walkways & site arrival court.
- `asphalt` (`asphalt_02`, `repeat [14,2]`) — Perimeter access boulevard.

### 3. Glass (`glass: Record<GlassFinishId, MeshPhysicalMaterial>`)
- `clear` (`ior: 1.52`, `clearcoat: 1.0`, `opacity: 0.24`), `tinted` (`#7c94a3`, `opacity: 0.40`), `frosted`, `shower`, `balcony`.

### 4. Metals & Fabrics (`metal`, `fabric`)
- Metals (`brushedAluminium`, `stainlessSteel` `#cfd5dc`, `matteBlack`, `brass` `#c4a06d`, `chrome` `roughness: 0.025`).
- Fabrics (`MeshPhysicalMaterial` with scanned linen/herringbone wool normal & roughness relief + `sheen`): `upholstery`, `curtain` (`#efe6d8` transparent champagne sheer), `carpet` (`poly_wool_herringbone`), `leather`, `bedding` (`#f4efe6`).
