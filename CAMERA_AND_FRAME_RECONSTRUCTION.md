# Camera & Frame Reconstruction

## 1. Six-Stage Experience Centre Camera System (`src/data/convrseExperience.ts`)
| Stage | Label | Camera Position | Camera Target | Architectural Framing Objective |
|---|---|---|---|---|
| `01` | Reception (`entrance`) | `[0, 2.0, 14.2]` | `[0, 1.75, 5.5]` | Centers marble reception counter, seated receptionist, conversing architect & client, and backlit Incredoo wall sign |
| `02` | Brand Wall (`brand`) | `[1.6, 2.15, 1.6]` | `[-5.6, 2.25, -3.2]` | Frames fluted walnut wings, three brass picture-lit project artworks, and walking visitor |
| `03` | AV Room (`av`) | `[-2.8, 2.4, -17.2]` | `[5.4, 2.25, -21.2]` | Unites the acoustic AV cinema screen with the flanking concrete building scale development and trees |
| `04` | Scale Model & Floors (`model`) | `[-4.6, 4.1, -31.0]` | `[1.3, 2.75, -38.5]` | Left-weighted architectural composition keeping the 14-storey cutaway tower, core, villa, and full-body studio architects completely clear of the right-hand Floor/Flat panel |
| `05` | Neighbourhood (`location`) | `[-6.8, 6.8, -45.4]` | `[-6.8, 0.85, -54.8]` | Bird's-eye urban masterplan view completely clear of the Scale Model plinth, showcasing perimeter asphalt boulevards, sidewalks, parks, villas, and towers |
| `06` | Inside Floor Suite (`explore`) | `[3.6, 2.2, -68.6]` | `[-1.4, 1.4, -74.9]` | Natural eye-level interior photography framing Living lounge, TV/AC, Bouclé rug, Dining set, Hinged Bedroom Doorway, and Kitchen Island clear of UI controls |

## 2. Floor Suite Room Presets (`HOME_SHOWCASE_ZONES` relative to `zInterior = -74` / `-95`)
- **Full Home**: `camOffset [4.6, 2.35, 5.1]`, `targetOffset [-0.8, 1.35, -0.6]`
- **Living & TV + AC**: `camOffset [-0.3, 1.75, 2.9]`, `targetOffset [-6.4, 1.5, 0.45]`
- **Dining & Lights**: `camOffset [-1.4, 1.85, 4.7]`, `targetOffset [1.6, 1.15, 2.35]`
- **Kitchen & Fridge**: `camOffset [1.9, 1.78, 3.6]`, `targetOffset [6.1, 1.25, 0.3]`
- **Bedroom & Doors**: `camOffset [0.35, 1.8, -0.5]`, `targetOffset [1.3, 1.25, -4.1]`

## 3. Responsive Framing & Smooth Damped Transitions (`ExperienceCentreIntro.tsx`, `ScrollSequence.tsx`)
- **Exponential Damping**: Camera position and look-at target interpolate using frame-rate-independent exponential smoothing (`damp = 1 - Math.exp(-3.4 * dt)` in Intro; scroll lerp `1 - Math.exp(-8 * dt)` in ScrollSequence), supporting instant interruption when selecting stops, floors, flats, or lighting moods without camera snapping or gimbal lock.
- **Responsive Narrow/Portrait Aspect Adaptation**:
  - When viewport aspect ratio drops below `1.25` (tablet portrait `768×1024`, mobile `390×844`), `getResponsiveFov(aspect)` smoothly expands vertical FOV (`Math.min(72, 46 + (1.25 - aspect) * 32)`) so horizontal furniture layouts and building facades stay completely visible.
  - On narrow viewports (`< 640px`), the Floor Selector and Home Interior UI cards switch from floating right sidebars (`sm:right-8 sm:top-20 sm:w-[290px..300px]`) to compact bottom drawers (`bottom-24 max-h-[28vh..30vh]`) leaving the upper 70% of the canvas unobstructed.
