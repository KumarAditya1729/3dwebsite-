# RESIDENTIAL_INTERIOR_DESIGN_AUDIT.md

**Scope**: Phase 15 Luxury Residential Reconstruction across `/showroom` Unit 10-B ([`ApartmentWalkthroughScene.tsx`](file:///Users/kumaraditya/Desktop/web/src/components/showroom/ApartmentWalkthroughScene.tsx) + [`LuxuryArchitecturalJoinery.tsx`](file:///Users/kumaraditya/Desktop/web/src/components/showroom/LuxuryArchitecturalJoinery.tsx)) and Experience Centre Floor Suite ([`interiorSuite3d.ts`](file:///Users/kumaraditya/Desktop/web/src/components/convrse/interiorSuite3d.ts)).

---

## Room-by-Room Transformation Audit

### 1. Envelope (Walls, Ceilings, Doors & Windows)
- **Ceiling**: Stepped Gypsum False Ceiling (`y = 3.16m–3.30m`) with concealed warm linear LED cove glow and matte-black metallic recessed downlights.
- **Surfaces**: Replaced synthetic `<canvas>` wood/marble/stone bitmaps on walls and floors with full 4-map Poly Haven 1K scanned textures (`diff_1k`, `nor_gl_1k`, `rough_1k`, `ao_1k`), calibrated `rectangular_parquet` scaling (`10 × 4.5`), Venetian plaster walls, and American Walnut skirting & vertical fluted feature slats.
- **Environment Lighting**: Replaced synthetic `<Lightformer>` panels with real Poly Haven HDRI maps (`glasshouse_interior_1k.hdr` for Day/Golden and `modern_evening_street_1k.hdr` for Night).

### 2. Living Room
- Poly Haven `sofa_03_1k.gltf` tufted leather three-seater topped with `throw_pillows_01_1k.gltf`, paired with `ArmChair_01_1k.gltf`, `Ottoman_01_1k.gltf`, `modern_coffee_table_01_1k.gltf` (carrying `book_encyclopedia_set_01_1k.gltf` + `ceramic_vase_01_1k.gltf`), `side_table_01_1k.gltf` (with proportion-trimmed `fern_02_1k.gltf`), corner `potted_plant_04_1k.gltf` agave planter, framed botanical art (`hanging_picture_frame_01_1k.gltf` on dining/living plaster wall), `ArchitecturalFloorLamp` (marble plinth + brass stem + linen drum shade), and `modern_ceiling_lamp_01_1k.gltf` over a herringbone wool rug.

### 3. Modular Kitchen & Dining Room
- Removed all Kenney game props (`kitchenFridgeLarge.glb`, `kitchenCabinet.glb`, `kitchenStoveElectric.glb`, `hoodModern.glb`, `kitchenSink.glb`, `kitchenMicrowave.glb`) cleanly.
- Installed `LuxuryModularKitchenRun`: 304 brushed stainless French-door refrigerator with recessed water dispenser, beveled shadow-gap oak/smoked-walnut base & upper cabinetry with brass pulls, Calacatta natural marble countertop + full-height marble backsplash, flush black glass induction hob with `brass_pot_01_1k.gltf`, steel-and-glass chimney canopy hood, built-in oven, deep stainless undermount sink + curved `TubeGeometry` gooseneck faucet, and under-cabinet LED task lighting.
- Monolithic honed travertine/limestone kitchen island paired with 2× `bar_chair_round_01_1k.gltf` stools, plus Poly Haven `dining_table_1k.gltf`, 4× `dining_chair_02_1k.gltf` tufted chairs, and `brass_vase_02_1k.gltf`.

### 4. Master Bedroom
- Replaced `bedDouble.glb` and `lampWall.glb` with `LuxuryKingPlatformBed` (floating walnut plinth, matte black recessed toe-kick, walnut headboard frame with 4 upholstered linen panels, layered pocket-spring mattress, cotton percale duvet, herringbone throw, pillow bolsters + `throw_pillows_01_1k.gltf`), Poly Haven `side_table_01_1k.gltf` nightstands, warm `ArchitecturalBedSconce` brass sconces, `hanging_picture_frame_02_1k.gltf`, `potted_plant_04_1k.gltf`, `modern_wooden_cabinet_1k.gltf` dressing console with brass mirror, and animated smoked-walnut sliding wardrobes.

### 5. Complete En-Suite Bathroom
- Upgraded vanity basin and sanitaryware geometry to smooth `LatheGeometry` ceramic vessel washbasin + `TubeGeometry` curved chrome mixer faucet, `LatheGeometry` wall-hung rimless ceramic WC with dual-flush actuator plate, floating walnut & Carrara marble vanity, backlit brass mirror (`chrome` low-roughness reflector), frameless 10mm tempered glass rain shower enclosure with chrome hardware & glowing bottle niche, and brushed brass towel rail.
