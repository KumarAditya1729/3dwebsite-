# Material & Lighting Specification

## 1. Renderer & Color-Management Pipeline (`realArchitecture3d.ts`)
- **Tone Mapping**: `THREE.ACESFilmicToneMapping`, calibrated exposure `1.0` (`DUSK`), `1.02` (`DAY`), `0.98` (`NIGHT`).
- **Shadow Mapping**: `renderer.shadowMap.enabled = true`, `THREE.PCFSoftShadowMap`, directional key `2048×2048` shadow map (`bias = -0.0005`, `normalBias = 0.025`, orthographic frustum `±45m`).
- **Image-Based Lighting (IBL)**:
  - `DUSK`: `/hdr/modern_evening_street_1k.hdr`, `scene.environmentIntensity = 0.78`.
  - `DAY`: `/hdr/kloofendal_48d_partly_cloudy_puresky_1k.hdr`, `scene.environmentIntensity = 0.92`.
  - `NIGHT`: `/hdr/modern_evening_street_1k.hdr`, `scene.environmentIntensity = 0.42`.
- **Atmosphere**: Procedural horizon-to-zenith gradient `ShaderMaterial` + `FogExp2` (`#161d29` dusk, `#b8cce0` day, `#0b1019` night).

## 2. PBR Material Specifications (`proceduralTextures.ts`, `architecturalKit3d.ts`, `interiorSuite3d.ts`)
| Material Category | Albedo / Map | Roughness | Metalness | Notes |
|---|---|---|---|---|
| Board-Formed Concrete | `concrete` mottling map (`#c4beb4`–`#c9c3b8`) | `0.80–0.85` | `0.04–0.06` | Slabs, structural cores, curb parapets |
| Travertine / Limestone | `stone` limewash map (`#d4cdc2`–`#dfd7c9`) | `0.65–0.78` | `0.02–0.04` | Podiums, villas, plaster partition walls |
| Calacatta Marble | `marble` veining (`#ded8cc` / `#dad3c8`) | `0.25–0.32` | `0.04–0.08` | Reception desk, TV wall, island waterfall top |
| Wide-Plank European Oak | `woodPlank` 512px plank seams + grain bump | `0.44` | `0.04` | Living, Dining & Bedroom continuous flooring |
| Porcelain Kitchen Tile | `kitchenTile` 512px tile grid + grout bump | `0.34–0.46` | `0.05–0.08` | Kitchen zone + sky-deck terrace + dark backsplash |
| Gallery Sandstone Pavers | `paver` ashlar interlocking blocks + bump | `0.62–0.78` | `0.06` | Main hall floor (`#3e4249`) & Neighbourhood plazas |
| Asphalt Avenue Tarmac | `asphalt` granular aggregate + micro-bump | `0.86` | `0.04` | Perimeter & loop roads with matte lane markings |
| Natural Turf Lawn | `lawn` multi-scale grass grain + bump | `0.90` | `0.0` | Landscaped estate courtyards & setback berms |
| Anodized Aluminum / Steel | `#21252c` / `#1b2028` | `0.30–0.36` | `0.72–0.84` | Window mullions, curtain wall frames, pergola, columns |
| Architectural Glass | `MeshPhysicalMaterial` | `0.05–0.08` | `0.10–0.15` | `reflectivity: 0.88`, `opacity: 0.30–0.62` (curtain wall & balcony balustrades) |
| Brushed Brass Hardware | `#c5a26d` | `0.24` | `0.88` | Floor threshold strip, door levers, chandeliers, picture frames |
| Refined Kitchen Appliances | Post-processed Kenney GLTF mats | `0.28–0.45` | `0.25–0.72` | Stainless refrigerator, induction stove, matte taupe cabinetry |

## 3. Physical Interior & Exterior Lighting Calibration (`DAY` / `DUSK` / `NIGHT`)
Replaced over-bright point lights (`36–46` at `decay 1.25`) with physical `decay = 2` fixtures preventing `#FFFFFF` highlight clipping:

| Fixture / Parameter | `DUSK` | `DAY` | `NIGHT` |
|---|---|---|---|
| Key Directional `sunKey` | `#ffdcb4` · `1.75` | `#fff9ee` · `2.45` | `#6e88ab` · `0.65` |
| Hemisphere Sky/Ground | `#dbe5f0`/`#3a322b` · `0.65` | `#e9f2fc`/`#5e5346` · `0.85` | `#455873`/`#1a1714` · `0.32` |
| Living PointLight (`decay=2`) | `15.5` (`#ffdfb8`) | `10.5` (`#fff7ea`) | `18.0` (`#ffb96c`) |
| Dining PointLight (`decay=2`) | `12.5` | `8.0` | `15.0` |
| Kitchen PointLight (`decay=2`) | `13.5` | `10.0` | `14.0` |
| Bedroom PointLight (`decay=2`) | `10.5` | `7.5` | `12.0` |
| Terrace Window SpotLight | `16` (`#ffd19c`) | `28` (`#edf5ff`) | `6` (`#364d6b`) |
| Tone Mapping Exposure | `1.00` | `1.02` | `0.98` |
