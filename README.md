# Incredoo Architects — Immersive 3D Architectural Website Demo

A multi-page Next.js + TypeScript + Three.js / React Three Fiber + GSAP architectural experience demo created for **Incredoo Architects Private Limited** (Jabalpur, Madhya Pradesh, India).

## Running the Demo

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in a modern WebGL-capable browser.

For production verification:

```bash
npx tsc --noEmit
npm run lint
npm run build
npm start
```

## Implemented Routes

- `/` — Immersive 3D pavilion hero (with Day/Night lighting & CAD wireframe toggle), brand statement, 6 featured projects, interactive 3D interior & material sandbox, 6 services, Interiors & XR/VR showcases, proposed `Discover → Design → Visualise → Execute` framework, client testimonial (`Jatin M.`), 3 journal previews.
- `/architecture` — Architectural design editorial, interactive 2D-to-3D Architectural Reveal, 4 project typologies, interactive Building Explorer with FloorSelector.
- `/interiors` — Interactive 3D Interior & Material/Lighting Explorer (`Concrete`, `Marble`, `Timber`, `Glass`, `Stone`, `Metal`), spatial gallery with lightbox, and verbatim source index of the 19 extracted Wix interior render labels.
- `/xr-vr` — Dark obsidian XR/VR experience with interactive 360° Courtyard Walkthrough concept scene (4 clickable camera hotspots + Day/Night rig) and the 5 source application categories (`Highrises`, `Interiors`, `Townships`, `Commercial`, `Hospitality`).
- `/projects` — Interactive 3D Masterplan Explorer plotting all 12 projects + filterable editorial portfolio grid.
- `/projects/[slug]` — Reusable dynamic detail page (`generateStaticParams`) for all 12 client projects with lightbox inspection, verified metadata, and related projects.
- `/services` — Six individually designed service modules with interactive 3D visualizers, deliverables, `"As Per Discussion"` pricing note, and consultation links.
- `/about` — Company profile, Jabalpur studio address, pan-India reach, four core capability pillars, and Architectural Reveal 3D section.
- `/journal` & `/journal/[slug]` — All 3 verified blog articles with editorial reading pages (`generateStaticParams`).
- `/contact` — Verified Napier Town studio address, click-to-call phone numbers, `mailto:` email, Google Maps link, and validated consultation enquiry form in explicit demo mode.

## Asset Licensing & Source Attribution

- **Client Project Photography (`public/images/projects/*.jpg`)**: Cached locally from the verified `static.wixstatic.com` URLs extracted from `https://www.incredooarchitect.com/` (© 2016–2026 Incredoo Architects).
- **Demo Concept Image (`public/images/concept/hero-pavilion.jpg`)**: Original demo-only architectural visualization generated for fallback/editorial preview; explicitly labeled as a demo visualization and not a completed Incredoo project.
- **3D Scenes (`src/components/three/`)**: Original procedural architectural Three.js / React Three Fiber geometry with canvas-generated PBR textures (`Concrete`, `Marble`, `Timber`, `Glass`, `Stone`, `Metal`) and custom GLSL water shader. Explicitly labeled as demo concept models.

## Demo-Only Boundaries & Remaining Production Integrations

1. **Consultation Form**: Validates and previews consultation briefs client-side in demo mode without dispatching emails or CRM records; provides a one-click `mailto:` handoff.
2. **3D Models & XR Walkthrough**: Interactive pavilion, multi-floor building explorer, interior room, masterplan, and 360° courtyard walkthrough are original demo-only concept models—not CAD/BIM exports of real Incredoo builds.
3. **Unexposed Gallery Assets**: Additional Wix project gallery tiles (2–10 per project) and the 19 interior gallery labels whose individual CDN URLs were not exposed in the public scrape are documented honestly without fabricated assets or descriptions.
4. **Social Profile Links**: Facebook, Instagram, and YouTube are noted in the footer per the public site, with direct profile URLs omitted until confirmed by the client.
