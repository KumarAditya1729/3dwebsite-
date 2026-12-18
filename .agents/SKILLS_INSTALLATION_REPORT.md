# Skills Installation & Validation Report

**Project Root:** `/Users/kumaraditya/Desktop/web`
**Target Skills Directory:** `.agents/skills/`
**Discovery Manifest:** `.agents/skills.json`
**Date:** 2026-12-16

---

## 1. Executive Summary & Project Environment

- **Detected Framework & Stack (`package.json`):**
  - **Framework:** Next.js `16.5.2` (App Router, `src/app/`) with React `19.3.1`, TypeScript `^5`, Tailwind CSS `4.3.3` (`@tailwindcss/turbopack`).
  - **3D & Graphics Stack:** `three` (`^0.187.0`), `@types/three` (`^0.187.0`), `@react-three/fiber` (`^9.8.2`), `@react-three/drei` (`^10.7.9`), `@react-three/postprocessing` (`^3.2.2`), `postprocessing` (`^6.39.6`).
  - **Animation & UI Stack:** `gsap` (`^3.15.1`), `lenis` (`^1.3.31`), `lucide-react` (`^1.93.0`).
  - **Existing `.agents/skills/` before installation:** None (`.agents/` did not exist prior to this task).
  - **Project Integrity:** All existing project files (`package.json`, `next.config.ts`, `tsconfig.json`, `AGENTS.md`, `src/`, `public/`) were preserved completely untouched.
- **Total Repositories Inspected:** **34** (33 repositories specified in the prompt + `ibelick/skills`, which is the canonical skill repository referenced by `ibelick/ui-skills`).
- **Available vs. Unavailable Repositories:** **33** accessible, **1** unavailable (`davidhdev/haiku-skills`).
- **Total Raw `SKILL.md` Files Discovered:** **18,978** across all inspected repositories (including mega-collection mirrors, plugin bundles, and versioned duplicates).
- **Total Unique Skills Installed:** **269** across **17** categorized subdirectories under `.agents/skills/` (~90 MB total on disk).

---

## 2. Repository-Wise Installation Status

| # | Repository | Section | Status | Raw `SKILL.md` Found | Skills Installed | Notes |
|---:|---|---|---|---:|---:|---|
| 1 | `scottstts/Threejs-Awesome-Graphics-Agent-Skills` | 2 | Installed | 28 | 28 | All 28 graphics/architecture/VFX skills installed with `references/`, `scripts/`, `examples/`, and `geometry-quality-kit/` (heavy binary `assets/` omitted). |
| 2 | `emiliodominguez/threejs-skills` | 2, 7 | Installed | 28 | 28 | All 28 Three.js r187-updated skills installed (`threejs-development/`, `3d-model-loading/`, `gsap-animation/`, `webxr-ar-vr/`, `performance-optimization/`). |
| 3 | `cloudai-x/threejs-skills` | 2 | Skipped (Superseded) | 13 | 0 | All 13 skills are attributed and superseded (with r187 updates) inside `emiliodominguez/threejs-skills`. |
| 4 | `gamedev-skills/awesome-gamedev-agent-skills` | 2 | Partially Installed | 83 | 9 | Extracted WebGL/Three.js, camera, level design, visual, shader, input, and optimization skills; skipped Godot/Unity/Unreal/Roblox/Ebitengine skills. |
| 5 | `majidmanzarpour/threejs-game-skills` | 2 | Partially Installed | 10 | 7 | Installed 3D graphics, VFX, generator, gameplay, UI, profiler, and QA skills; skipped generic director/audio/image-gen skills. |
| 6 | `cesartevisual/threejs-skills` | 2 | Partially Installed | 26 | 13 | Installed 13 non-colliding skills (`threejs-r3f`, `threejs-webgpu`, `threejs-xr`, `threejs-spatial-data`, `threejs-product-viewer`, etc.); skipped 13 skills whose `name:` collided with `emiliodominguez/threejs-skills`. |
| 7 | `akseolabs-seo/cinematic-ui` | 3 | Installed | 1 | 1 | Installed root `SKILL.md`, `references/`, and `kit/` into `cinematic-camera/cinematic-ui/`. |
| 8 | `jbmanllr/agent-skills` | 3 | Partially Installed | 8 | 7 | Installed `gsap`, `theatre-js`, `three-js`, `react-19`, `shadcn-base`, `base-ui`, `nuqs`; skipped CMS-specific `payload`. |
| 9 | `MengTo/Skills` | 3 | Partially Installed | 301 | 54 | Installed 54 curated skills covering architecture, walkthroughs, camera lenses, GSAP/scroll storytelling, liquid glass UI, preloader/particles, and Blender relighting. |
| 10 | `anthropics/skills` | 4 | Partially Installed | 20 | 7 | Installed `frontend-design`, `brand-guidelines`, `theme-factory`, `canvas-design`, `algorithmic-art`, `web-artifacts-builder`, `webapp-testing`. |
| 11 | `ibelick/ui-skills` | 4 | Catalog / CLI Repo | 0 | 0 | Web catalog & CLI (`npx ui-skills`); redirects to `ibelick/skills` for actual `SKILL.md` files. |
| 12 | `ibelick/skills` *(linked from `ibelick/ui-skills`)* | 4 | Partially Installed | 15 | 9 | Installed `ui-skills-root`, `baseline-ui`, `create-design-md`, `extract-taste`, `refine-taste`, `improve-ui`, `fixing-accessibility`, `fixing-metadata`, `fixing-motion-performance`. |
| 13 | `dammyjay93/interface-design` | 4 | Installed | 1 | 1 | Installed `.claude/skills/interface-design/` into `luxury-frontend-design/interface-design/`. |
| 14 | `nextlevelbuilder/ui-ux-pro-max-skill` | 4 | Installed (Deduplicated) | 13 | 7 | Installed all 7 canonical skills from `.claude/skills/`; skipped 6 duplicate copies under `cli/assets/skills/`. |
| 15 | `wshobson/agents` | 4 | Partially Installed | 186 | 10 | Installed Next.js App Router, design systems, Tailwind, WCAG/accessibility, auth patterns, brand landing page, shot-sheet QC, and anti-AI-writing skills. |
| 16 | `VoltAgent/awesome-agent-skills` | 4, 5, 10 | Awesome List (Index) | 0 | 0 | Curated Markdown index (`README.md`) linking external skill repos; contains no `SKILL.md` files directly. |
| 17 | `magicuidesign/magicui` | 5 | Installed | 1 | 1 | Installed `skills/magic-ui/` into `interactive-components/magic-ui/`. |
| 18 | `ibelick/motion-primitives` | 5 | Component Registry | 0 | 0 | React + Motion component registry (`public/c/*.json`, CLI); contains no `SKILL.md` files. See Section 7 for CLI/MCP integration. |
| 19 | `davidhdev/haiku-skills` | 5 | **Unavailable / Failed** | 0 | 0 | `git clone` failed with `remote: Repository not found`. |
| 20 | `better-auth/skills` | 6 | Installed | 6 | 6 | Installed all 6 skills (`better-auth-best-practices`, `better-auth-create-auth`, `better-auth-emailAndPassword`, `better-auth-organization`, `better-auth-twoFactor`, `better-auth-security`). |
| 21 | `clerk/skills` | 6 | Partially Installed | 24 | 8 | Installed web/Next.js/React/custom-UI/API/orgs/testing skills; skipped mobile/non-React framework variants (`android`, `swift`, `expo`, `vue`, `nuxt`, `astro`) and internal audit skills. |
| 22 | `sickn33/agentic-awesome-skills` | 6, 7, 10 | Partially Installed | 12,098 | 33 | Extracted 33 unique skills (Blender archviz/pipeline, WebGL/3D experience, spatial design, glassmorphism, typography, motion principles, GLTF timing audit) from `skills/`, skipping in-repo mirrors and duplicates. |
| 23 | `pmndrs/xr` | 7 | Installed | 5 | 5 | Installed all 5 official WebXR skills (`pmndrs-xr`, `react-three-xr`, `pmndrs-handle`, `react-three-handle`, `pmndrs-pointer-events`). |
| 24 | `xenitV1/Antigravity-Workflows` | 7 | Partially Installed | 46 | 7 | Installed `vr-ar`, `3d-games`, `nextjs-best-practices`, `react-patterns`, `tailwind-patterns`, `performance-profiling`, `seo-fundamentals`; skipped duplicates of `anthropics/skills`. |
| 25 | `meta-quest/agentic-tools` | 7 | Partially Installed | 56 | 8 | Installed WebXR / IWSDK / spatial UI / panel designer / coordinates / hand-tracking skills; skipped Unity/Godot/Android-2D/store-submission skills. |
| 26 | `Tencent/Hunyuan3D-2` | 8 | Reference Only (ML Repo) | 0 | 0 | Image-to-3D / Text-to-3D PyTorch model repo; no `SKILL.md` files. Setup documented in Section 8. |
| 27 | `microsoft/TRELLIS` | 8 | Reference Only (ML Repo) | 0 | 0 | 3D asset generation model repo; no `SKILL.md` files. Setup documented in Section 8. |
| 28 | `Stability-AI/stable-fast-3d` | 8 | Reference Only (ML Repo) | 0 | 0 | Fast feedforward mesh reconstruction repo; no `SKILL.md` files. Setup documented in Section 8. |
| 29 | `VAST-AI-Research/TripoSR` | 8 | Reference Only (ML Repo) | 0 | 0 | Feedforward 3D reconstruction repo; no `SKILL.md` files. Setup documented in Section 8. |
| 30 | `ahujasid/blender-mcp` | 8 | Reference Only (MCP Server) | 0 | 0 | Blender MCP server (`mcp-for-blender`) + `src/blender_mcp/guides/*.md`; no `SKILL.md` files. Setup documented in Section 8. |
| 31 | `coreyhaines31/marketingskills` | 9 | Partially Installed | 53 | 13 | Installed `copywriting`, `copy-editing`, `cro`, `marketing-psychology`, `content-strategy`, `seo-audit`, `ai-seo`, `schema`, `site-architecture`, `onboarding`, `signup`, `launch`, `ab-testing`. |
| 32 | `rmyndharis/antigravity-skills` | 10 | Partially Installed | 308 | 5 | Installed unique `ui-ux-designer`, `seo-content-writer`, `seo-meta-optimizer`, `seo-structure-architect`, `performance-engineer`. |
| 33 | `diegosouzapw/awesome-omni-skills` | 10 | Skipped (Duplicates) | 4,759 | 0 | Inspected 1,478 unversioned skills (`4,759` total with `-v2`..`-v6`); relevant Web/3D/XR/UI/perf skills were already covered by specialized repos, `xenitV1`, and `sickn33`. |
| 34 | `benjaminasterA/antigravity-awesome-skills` | 10 | Partially Installed | 889 | 2 | Installed `scroll-experience` and `radix-ui-design-system`; skipped skills already covered by specialized repos and `sickn33`. |

---

## 3. Failed, Unavailable, and Non-Skill Repositories

1. **`https://github.com/davidhdev/haiku-skills` (Unavailable):**
   - `git clone` returned `remote: Repository not found.` (`fatal: repository 'https://github.com/davidhdev/haiku-skills.git/' not found`). The repository is either deleted, renamed, or private.
2. **Non-`SKILL.md` Catalog & Component Registries:**
   - `VoltAgent/awesome-agent-skills`: Curated link directory (`README.md`), no embedded `SKILL.md` folders.
   - `ibelick/ui-skills`: Website/registry codebase; its skills live in `ibelick/skills` (which we cloned and installed from).
   - `ibelick/motion-primitives`: React + Motion component registry (`npx shadcn` / CLI); no `SKILL.md` files.
3. **ML Model & MCP Integration Repositories (Section 8):**
   - `Tencent/Hunyuan3D-2`, `microsoft/TRELLIS`, `Stability-AI/stable-fast-3d`, `VAST-AI-Research/TripoSR`, and `ahujasid/blender-mcp` contain zero `SKILL.md` files and were intentionally not placed inside `.agents/skills/`.

---

## 4. Duplicate Skills Skipped

To prevent Antigravity skill name collisions and redundant context bloat, the following duplicates were skipped:

- **`cloudai-x/threejs-skills` (all 13 skills):** Superseded by `emiliodominguez/threejs-skills`, which explicitly attributes `cloudai-x/threejs-skills` in frontmatter metadata and updates APIs for Three.js `r187` (matching this project's `three@^0.187.0`).
- **`cesartevisual/threejs-skills` (13 of 26 skills):** Skipped `threejs-animation`, `threejs-assets`, `threejs-audio`, `threejs-game`, `threejs-geometry`, `threejs-interaction`, `threejs-lighting`, `threejs-materials`, `threejs-performance`, `threejs-physics`, `threejs-postprocessing`, `threejs-shaders`, `threejs-upgrade` due to frontmatter `name:` collisions with `emiliodominguez/threejs-skills` (retained the 13 unique skills such as `threejs-r3f`, `threejs-webgpu`, `threejs-xr`, `threejs-spatial-data`, `threejs-product-viewer`).
- **`nextlevelbuilder/ui-ux-pro-max-skill` (`cli/assets/skills/*`):** Skipped the 6 CLI template copies because identical skills were installed from `.claude/skills/`.
- **`xenitV1/Antigravity-Workflows` (`frontend-design`, `webapp-testing`, `mcp-builder`):** Skipped in favor of canonical `anthropics/skills` versions.
- **`MengTo/Skills` (`agent-skills/web-design/gsap`, `agent-skills/codex/performance-profiling`):** `gsap` skipped in favor of `jbmanllr/agent-skills/skills/gsap` (more comprehensive plugin coverage including ScrollSmoother, SplitText, Flip, DrawSVG, MorphSVG, MotionPath, `@gsap/react`); `performance-profiling` skipped because MengTo's version targets Apple Instruments/Xcode rather than web performance, whereas `xenitV1`'s web-compatible `performance-profiling` was installed.
- **Mega-Collections (`sickn33`, `rmyndharis`, `diegosouzapw`, `benjaminasterA`):** Skipped internal mirror directories (`plugins/agentic-awesome-skills*`, `.agents/`, `skills_omni/`, `-v2`..`-v6` copies) and skills already obtained from primary repositories (`anthropics`, `better-auth`, `clerk`, `coreyhaines31`, `emiliodominguez`, `ibelick`, `nextlevelbuilder`, `wshobson`).

---

## 5. Dependencies & Setup Requirements

### Already Installed in `/Users/kumaraditya/Desktop/web/package.json`
- **Framework:** `next@16.5.2`, `react@19.3.1`, `react-dom@19.3.1`, `tailwindcss@4.3.3`
- **3D & Postprocessing:** `three@^0.187.0`, `@types/three@^0.187.0`, `@react-three/fiber@^9.8.2`, `@react-three/drei@^10.7.9`, `@react-three/postprocessing@^3.2.2`, `postprocessing@^6.39.6`
- **Animation & Icons:** `gsap@^3.15.1`, `lenis@^1.3.31`, `lucide-react@^1.93.0`

### Optional Packages Referenced by Installed Skills (Install Only When Implementing Those Features)
- **GSAP React Hook:** `@gsap/react` (for `useGSAP` cleanup in React 19 / Next.js)
- **Theatre.js Timelines (`theatre-animation/theatre-js`):** `@theatre/core`, `@theatre/studio`, `@theatre/r3f`
- **WebXR (`webxr-ar-vr/`):** `@react-three/xr`, `@pmndrs/xr`, `@pmndrs/handle`, `@react-three/handle`
- **Authentication (`authentication/` — choose ONE provider only):**
  - *Option A (Self-hosted, recommended if using Postgres/Drizzle/Prisma):* `better-auth`
  - *Option B (Managed Auth):* `@clerk/nextjs`
- **UI & Motion Primitives (`interactive-components/`):** `clsx`, `tailwind-merge`, `motion` (for Magic UI / Motion Primitives components)

---

## 6. License Information

| License Type | Repositories | Notes / Restrictions |
|---|---|---|
| **MIT License** | `scottstts/Threejs-Awesome-Graphics-Agent-Skills`, `emiliodominguez/threejs-skills`, `cloudai-x/threejs-skills`, `majidmanzarpour/threejs-game-skills`, `cesartevisual/threejs-skills`, `akseolabs-seo/cinematic-ui`, `jbmanllr/agent-skills`, `MengTo/Skills`, `ibelick/ui-skills`, `ibelick/skills`, `dammyjay93/interface-design`, `nextlevelbuilder/ui-ux-pro-max-skill`, `wshobson/agents`, `VoltAgent/awesome-agent-skills`, `magicuidesign/magicui`, `ibelick/motion-primitives`, `clerk/skills` (README), `sickn33/agentic-awesome-skills`, `pmndrs/xr`, `xenitV1/Antigravity-Workflows`, `coreyhaines31/marketingskills`, `rmyndharis/antigravity-skills`, `diegosouzapw/awesome-omni-skills`, `benjaminasterA/antigravity-awesome-skills`, `microsoft/TRELLIS`, `VAST-AI-Research/TripoSR` | Permissive; preserve copyright & license notices when redistributing. Note: `scottstts` individual examples/assets carry `THIRD_PARTY_LICENSES.md` / `Three-LICENSE.txt` notices, and `MengTo/Skills` demo dirs carry `Three-LICENSE.txt` / `Font-LICENSE.txt`. |
| **Apache License 2.0** | `gamedev-skills/awesome-gamedev-agent-skills`, `meta-quest/agentic-tools`, `anthropics/skills` (individual installed skills include `LICENSE.txt` under Apache 2.0 + root `THIRD_PARTY_NOTICES.md`) | Permissive with patent grant and attribution preservation. |
| **No Root License File** | `better-auth/skills` | No `LICENSE` file found in repository root; verify licensing before redistributing externally (`better-auth` core library is MIT). |
| **GPL-3.0** *(Reference Only — Not Installed)* | `ahujasid/blender-mcp` | Copyleft; runs externally as a local MCP tool (`uvx mcp-for-blender`), not bundled into Next.js app code. |
| **Tencent Hunyuan 3D 2.0 Community License** *(Reference Only — Not Installed)* | `Tencent/Hunyuan3D-2` | Model weights & code governed by Tencent community license restrictions (check commercial thresholds/territory terms before commercial deployment). |
| **Stability AI Community License** *(Reference Only — Not Installed)* | `Stability-AI/stable-fast-3d` | Free for research, non-commercial, and limited commercial use (< US \$1,000,000 annual revenue); gated model download on Hugging Face. |

---

## 7. Skills Requiring Manual Configuration

1. **Authentication (`authentication/`):** Both `better-auth-*` and `clerk-*` skill sets are installed for reference. **Do not integrate both providers.** Pick one when implementing auth:
   - **Clerk:** Requires `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` and `CLERK_SECRET_KEY` (or temporary dev keys via `npx -y clerk@latest init`).
   - **Better Auth:** Requires a database adapter (e.g., PostgreSQL/SQLite via Drizzle or Prisma), `BETTER_AUTH_SECRET`, and `BETTER_AUTH_URL`.
2. **`3d-model-loading/threejs-assets` (`scripts/fetch.mjs`):** Requires `SKETCHFAB_TOKEN` environment variable if fetching models from Sketchfab API.
3. **`webxr-ar-vr/hz-*` (`meta-quest/agentic-tools`):** `hz-iwsdk-webxr` and related Horizon/Quest skills invoke the `metavr` CLI (`allowed-tools: Bash(metavr:*)`) or Quest Link / XR Simulator if testing on Quest hardware.
4. **Motion Primitives (`ibelick/motion-primitives`):** Not a `SKILL.md` package; install individual components on demand via `npx shadcn@latest add "https://motion-primitives.com/c/<component>.json"` or connect its MCP/CLI when building UI.
5. **`scottstts` Binary Assets (`assets/`):** Large `.bin`, `.exr`, and 2K texture demo assets were excluded from `.agents/skills/3d-graphics/` to avoid ~64 MB of binary bloat (the `geometry-quality-kit/` JS scripts referenced by `threejs-procedural-geometry/SKILL.md` were preserved).

---

## 8. Blender, WebXR, and Image-to-3D Setup Instructions

### A. Blender Automation (`ahujasid/blender-mcp` — PyPI package `mcp-for-blender`)
1. **Prerequisites:** Install Blender (4.0+) and `uv` via the official installer (`brew install uv` on macOS, not `pip install uv`).
2. **Automated Setup:**
   ```bash
   uvx mcp-for-blender setup
   ```
   Or install the Blender addon manually:
   ```bash
   uvx mcp-for-blender install-addon
   ```
   Then in Blender: **Edit -> Preferences -> Add-ons** -> enable **Interface: MCP for Blender**.
3. **Antigravity MCP Configuration:**
   ```json
   {
     "mcpServers": {
       "blender": {
         "command": "uvx",
         "args": ["mcp-for-blender"]
       }
     }
   }
   ```
   *(If Antigravity GUI does not inherit `PATH`, replace `"uvx"` with the absolute path from `which uvx`.)*
4. **Recommended Workflow:** Use the installed `.agents/skills/blender-automation/` skills (`blender-archviz`, `blender-export-pipeline`, `blender-asset-optimization`, `blender-collision-proxy`, `blender-lod-pipeline`) alongside `blender-mcp` to author architectural scenes in Blender at `1 unit = 1 meter` and export Draco-compressed `.glb` assets to `public/models/`.

### B. WebXR (`pmndrs/xr`, `emiliodominguez/threejs-skills`, `meta-quest/agentic-tools`)
1. **Install WebXR packages into `/Users/kumaraditya/Desktop/web`:**
   ```bash
   npm install @react-three/xr
   ```
2. **HTTPS Requirement:** WebXR (`navigator.xr`) requires a secure context (`https://` or `http://localhost`). For mobile AR testing over LAN, use an HTTPS tunnel or local TLS proxy.
3. **Scene Setup:** Wrap the R3F scene in `<XR store={createXRStore()}>`, use real-world architectural scale (`1 Three.js unit = 1 meter`), and use `useXRHitTest` / `<XRDomOverlay>` / teleportation locomotion as documented in `.agents/skills/webxr-ar-vr/react-three-xr/SKILL.md`.
4. **Desktop Testing:** Use Chrome's WebXR API Emulator extension or Meta XR Simulator (`hz-xr-simulator-install-and-configure`).

### C. Image-to-3D Model Generation Pipelines (External GPU/Python Environments)
Do **not** install these inside the Next.js project or `.agents/skills/`. Run them in isolated Python/Conda environments (typically requiring an NVIDIA CUDA GPU, except TripoSR/SF3D which support CPU/experimental MPS), export `.glb`, then optimize with `.agents/skills/3d-model-loading/threejs-model-optimize/`:

1. **`Tencent/Hunyuan3D-2`** *(6 GB VRAM shape / 16 GB VRAM shape + texture)*:
   ```bash
   git clone https://github.com/Tencent/Hunyuan3D-2.git && cd Hunyuan3D-2
   # Install PyTorch for your CUDA version first, then:
   pip install -r requirements.txt
   pip install -e .
   # Launch Gradio UI or API server (models download from Hugging Face on first run):
   python3 gradio_app.py --model_path tencent/Hunyuan3D-2mini --subfolder hunyuan3d-dit-v2-mini --texgen_model_path tencent/Hunyuan3D-Paint-v2-0-Turbo
   ```
2. **`microsoft/TRELLIS`** *(Linux + CUDA GPU; 342M–2.0B models)*:
   ```bash
   git clone --recurse-submodules https://github.com/microsoft/TRELLIS.git && cd TRELLIS
   . ./setup.sh --new-env --basic --xformers --flash-attn --diffoctreerast --spconv --mipgaussian --kaolin --nvdiffrast
   ```
3. **`Stability-AI/stable-fast-3d`** *(Gated Hugging Face model; CUDA / experimental macOS MPS / CPU fallback)*:
   ```bash
   git clone https://github.com/Stability-AI/stable-fast-3d.git && cd stable-fast-3d
   # Request access at https://huggingface.co/stabilityai/stable-fast-3d and run `huggingface-cli login`
   pip install -U setuptools==69.5.1 wheel
   pip install -r requirements.txt
   # On macOS Silicon: PYTORCH_ENABLE_MPS_FALLBACK=1 python run.py input.png --output-dir output/
   ```
4. **`VAST-AI-Research/TripoSR`** *(MIT; CUDA or CPU)*:
   ```bash
   git clone https://github.com/VAST-AI-Research/TripoSR.git && cd TripoSR
   pip install --upgrade setuptools
   pip install -r requirements.txt
   python run.py examples/chair.png --output-dir output/ --bake-texture
   ```

---

## 9. Final Directory Tree

```text
.agents/
├── skills.json
├── SKILLS_INSTALLATION_REPORT.md
└── skills/
    ├── 3d-graphics/ (31)
    │   ├── 3d-ultra-realistic-water/SKILL.md
    │   ├── game-visuals/SKILL.md
    │   ├── light-a-threejs-workspace/SKILL.md
    │   ├── shader-programming/SKILL.md
    │   ├── threejs-atmosphere-aerial-perspective/SKILL.md
    │   ├── threejs-bloom/SKILL.md
    │   ├── threejs-exposure-color-grading/SKILL.md
    │   ├── threejs-image-pipeline/SKILL.md
    │   ├── threejs-lighting-and-gi/SKILL.md
    │   ├── threejs-parallax-occlusion-mapping/SKILL.md
    │   ├── threejs-precipitation-surfaces/SKILL.md
    │   ├── threejs-procedural-animation/SKILL.md
    │   ├── threejs-procedural-architecture/SKILL.md
    │   ├── threejs-procedural-fields/SKILL.md
    │   ├── threejs-procedural-geometry/SKILL.md
    │   ├── threejs-procedural-materials/SKILL.md
    │   ├── threejs-procedural-planets/SKILL.md
    │   ├── threejs-procedural-vegetation/SKILL.md
    │   ├── threejs-procedural-vfx/SKILL.md
    │   ├── threejs-raymarched-space-effects/SKILL.md
    │   ├── threejs-reference-reading/SKILL.md
    │   ├── threejs-screen-space-ambient-occlusion/SKILL.md
    │   ├── threejs-shadow-systems/SKILL.md
    │   ├── threejs-skill-router/SKILL.md
    │   ├── threejs-spectral-ocean/SKILL.md
    │   ├── threejs-temporal-stability/SKILL.md
    │   ├── threejs-temporal-surfaces/SKILL.md
    │   ├── threejs-terrain-and-landscapes/SKILL.md
    │   ├── threejs-visual-validation/SKILL.md
    │   ├── threejs-volumetric-clouds/SKILL.md
    │   └── threejs-water-optics/SKILL.md
    ├── 3d-model-loading/ (12)
    │   ├── gltf-animation-sampler-timing-audit/SKILL.md
    │   ├── threejs-asset-pipeline/SKILL.md
    │   ├── threejs-assets/SKILL.md
    │   ├── threejs-gltf-loading/SKILL.md
    │   ├── threejs-loaders/SKILL.md
    │   ├── threejs-model-animate/SKILL.md
    │   ├── threejs-model-customize/SKILL.md
    │   ├── threejs-model-fix/SKILL.md
    │   ├── threejs-model-generate/SKILL.md
    │   ├── threejs-model-inspect/SKILL.md
    │   ├── threejs-model-optimize/SKILL.md
    │   └── web3d-model-viewer/SKILL.md
    ├── 3d-walkthrough/ (11)
    │   ├── 3d-games/SKILL.md
    │   ├── 3d-virtual-tour/SKILL.md
    │   ├── add-mouse-driven-orbit/SKILL.md
    │   ├── block-first-person-camera-motion/SKILL.md
    │   ├── build-game-camera-controls/SKILL.md
    │   ├── build-threejs-scroll-worlds/SKILL.md
    │   ├── camera-systems/SKILL.md
    │   ├── input-systems/SKILL.md
    │   ├── scroll-3d-scene-tour/SKILL.md
    │   ├── scroll-mesh-survey/SKILL.md
    │   └── threejs-gameplay-systems/SKILL.md
    ├── architectural-copywriting/ (18)
    │   ├── ab-testing/SKILL.md
    │   ├── ai-seo/SKILL.md
    │   ├── avoid-ai-writing/SKILL.md
    │   ├── content-strategy/SKILL.md
    │   ├── copy-editing/SKILL.md
    │   ├── copywriting/SKILL.md
    │   ├── cro/SKILL.md
    │   ├── launch/SKILL.md
    │   ├── marketing-psychology/SKILL.md
    │   ├── onboarding/SKILL.md
    │   ├── schema/SKILL.md
    │   ├── seo-audit/SKILL.md
    │   ├── seo-content-writer/SKILL.md
    │   ├── seo-fundamentals/SKILL.md
    │   ├── seo-meta-optimizer/SKILL.md
    │   ├── seo-structure-architect/SKILL.md
    │   ├── signup/SKILL.md
    │   └── site-architecture/SKILL.md
    ├── architectural-visualization/ (10)
    │   ├── 3d-construction-sequence/SKILL.md
    │   ├── 3d-modular-buildings/SKILL.md
    │   ├── 3d-survey-scan/SKILL.md
    │   ├── 3d-web-experience/SKILL.md
    │   ├── 3d-wood-lighting-scorecard/SKILL.md
    │   ├── 3d-wood-material/SKILL.md
    │   ├── level-design/SKILL.md
    │   ├── light-photorealistic-threejs-sets/SKILL.md
    │   ├── premium-3d-website/SKILL.md
    │   └── site-3d-game-structures/SKILL.md
    ├── authentication/ (15)
    │   ├── auth-implementation-patterns/SKILL.md
    │   ├── better-auth-best-practices/SKILL.md
    │   ├── better-auth-create-auth/SKILL.md
    │   ├── better-auth-emailAndPassword/SKILL.md
    │   ├── better-auth-organization/SKILL.md
    │   ├── better-auth-security/SKILL.md
    │   ├── better-auth-twoFactor/SKILL.md
    │   ├── clerk/SKILL.md
    │   ├── clerk-backend-api/SKILL.md
    │   ├── clerk-custom-ui/SKILL.md
    │   ├── clerk-nextjs-patterns/SKILL.md
    │   ├── clerk-orgs/SKILL.md
    │   ├── clerk-react-patterns/SKILL.md
    │   ├── clerk-setup/SKILL.md
    │   └── clerk-testing/SKILL.md
    ├── blender-automation/ (15)
    │   ├── blender-archviz/SKILL.md
    │   ├── blender-asset-optimization/SKILL.md
    │   ├── blender-camera-cinematography/SKILL.md
    │   ├── blender-collision-proxy/SKILL.md
    │   ├── blender-director/SKILL.md
    │   ├── blender-export-pipeline/SKILL.md
    │   ├── blender-lighting/SKILL.md
    │   ├── blender-lod-pipeline/SKILL.md
    │   ├── blender-materials/SKILL.md
    │   ├── blender-procedural-modeling/SKILL.md
    │   ├── blender-realistic-style/SKILL.md
    │   ├── blender-rendering/SKILL.md
    │   ├── blender-scene-assembly/SKILL.md
    │   ├── blender-texture-workflow/SKILL.md
    │   └── relight-layers-in-blender/SKILL.md
    ├── cinematic-camera/ (13)
    │   ├── cinematic-scroll-storytelling/SKILL.md
    │   ├── cinematic-ui/SKILL.md
    │   ├── cinematic-ui-ux/SKILL.md
    │   ├── control-camera-lenses/SKILL.md
    │   ├── design-motion-for-shot-transitions/SKILL.md
    │   ├── scroll-3d-world/SKILL.md
    │   ├── scroll-experience/SKILL.md
    │   ├── scroll-film/SKILL.md
    │   ├── scroll-fisheye-dolly-zoom/SKILL.md
    │   ├── scroll-world-storytelling/SKILL.md
    │   ├── shot-sheet-qc/SKILL.md
    │   ├── threejs-camera-direction/SKILL.md
    │   └── woodland-chapter-cameras/SKILL.md
    ├── gsap-animation/ (12)
    │   ├── cinematic-gsap-lenis-motion-system/SKILL.md
    │   ├── gsap/SKILL.md
    │   ├── gsap-scrolltrigger-storytelling/SKILL.md
    │   ├── gsap-web/SKILL.md
    │   ├── horizontal-scroll-scenes/SKILL.md
    │   ├── masked-reveal/SKILL.md
    │   ├── page-transition-animation/SKILL.md
    │   ├── scroll-progress-timeline/SKILL.md
    │   ├── scroll-scrubbed-object-handoff/SKILL.md
    │   ├── scroll-scrubbed-word-reveal/SKILL.md
    │   ├── staggered-word-reveal/SKILL.md
    │   └── threejs-scroll/SKILL.md
    ├── interactive-components/ (6)
    │   ├── base-ui/SKILL.md
    │   ├── magic-ui/SKILL.md
    │   ├── nuqs/SKILL.md
    │   ├── shadcn-base/SKILL.md
    │   ├── shade-glass-button-press/SKILL.md
    │   └── web-artifacts-builder/SKILL.md
    ├── luxury-frontend-design/ (24)
    │   ├── audit-ai-design-slop/SKILL.md
    │   ├── beautiful-shadows/SKILL.md
    │   ├── better-typography/SKILL.md
    │   ├── black-liquid-glass/SKILL.md
    │   ├── brand-guidelines/SKILL.md
    │   ├── brand-landingpage/SKILL.md
    │   ├── build-awwwards-quality-sites/SKILL.md
    │   ├── canvas-design/SKILL.md
    │   ├── dark-glass-clean-layout/SKILL.md
    │   ├── design-neoclassical-pages/SKILL.md
    │   ├── editorial-portfolio-chapters/SKILL.md
    │   ├── frontend-design/SKILL.md
    │   ├── interface-design/SKILL.md
    │   ├── light-threejs-backgrounds/SKILL.md
    │   ├── nextjs-app-router-patterns/SKILL.md
    │   ├── nextjs-best-practices/SKILL.md
    │   ├── no-ai-design-slop/SKILL.md
    │   ├── progressive-blur/SKILL.md
    │   ├── react-19/SKILL.md
    │   ├── react-patterns/SKILL.md
    │   ├── refract-liquid-glass/SKILL.md
    │   ├── tailwind-patterns/SKILL.md
    │   ├── theme-factory/SKILL.md
    │   └── web-glassmorphism/SKILL.md
    ├── motion-design/ (13)
    │   ├── accessible-animation/SKILL.md
    │   ├── algorithmic-art/SKILL.md
    │   ├── ambient-section-particles/SKILL.md
    │   ├── animation-principles/SKILL.md
    │   ├── beam-glow-states/SKILL.md
    │   ├── build-interactive-particle-trail/SKILL.md
    │   ├── build-wireframe-scan-reveal/SKILL.md
    │   ├── fire-paper-loader/SKILL.md
    │   ├── hover-particle-dissolve/SKILL.md
    │   ├── motion-art-direction/SKILL.md
    │   ├── paper-cinder-transition/SKILL.md
    │   ├── particle-system/SKILL.md
    │   └── reveal-hover-effect/SKILL.md
    ├── performance-optimization/ (13)
    │   ├── 60fps-animation/SKILL.md
    │   ├── animation-performance/SKILL.md
    │   ├── fixing-motion-performance/SKILL.md
    │   ├── optimize-threejs-games/SKILL.md
    │   ├── optimize-web-animations/SKILL.md
    │   ├── performance-engineer/SKILL.md
    │   ├── performance-optimization/SKILL.md
    │   ├── performance-profiling/SKILL.md
    │   ├── threejs-debug-profiler/SKILL.md
    │   ├── threejs-performance/SKILL.md
    │   ├── threejs-qa-release/SKILL.md
    │   ├── web-performance-optimization/SKILL.md
    │   └── webapp-testing/SKILL.md
    ├── theatre-animation/ (1)
    │   └── theatre-js/SKILL.md
    ├── threejs-development/ (33)
    │   ├── three-js/SKILL.md
    │   ├── threejs/SKILL.md
    │   ├── threejs-3d-generator/SKILL.md
    │   ├── threejs-aaa-graphics-builder/SKILL.md
    │   ├── threejs-aaa-vfx-builder/SKILL.md
    │   ├── threejs-accessibility/SKILL.md
    │   ├── threejs-animation/SKILL.md
    │   ├── threejs-debugging/SKILL.md
    │   ├── threejs-deployment/SKILL.md
    │   ├── threejs-fundamentals/SKILL.md
    │   ├── threejs-geometry/SKILL.md
    │   ├── threejs-html/SKILL.md
    │   ├── threejs-interaction/SKILL.md
    │   ├── threejs-lighting/SKILL.md
    │   ├── threejs-materials/SKILL.md
    │   ├── threejs-materials-lighting/SKILL.md
    │   ├── threejs-particles/SKILL.md
    │   ├── threejs-physics/SKILL.md
    │   ├── threejs-postprocessing/SKILL.md
    │   ├── threejs-product-viewer/SKILL.md
    │   ├── threejs-r3f/SKILL.md
    │   ├── threejs-react-three-fiber/SKILL.md
    │   ├── threejs-scene/SKILL.md
    │   ├── threejs-scene-doctor/SKILL.md
    │   ├── threejs-scene-setup/SKILL.md
    │   ├── threejs-shaders/SKILL.md
    │   ├── threejs-spatial-data/SKILL.md
    │   ├── threejs-splats/SKILL.md
    │   ├── threejs-testing/SKILL.md
    │   ├── threejs-upgrade/SKILL.md
    │   ├── threejs-web/SKILL.md
    │   └── threejs-webgpu/SKILL.md
    ├── ui-ux-design/ (24)
    │   ├── accessibility-compliance/SKILL.md
    │   ├── banner-design/SKILL.md
    │   ├── baseline-ui/SKILL.md
    │   ├── better-accessibility/SKILL.md
    │   ├── brand/SKILL.md
    │   ├── create-design-md/SKILL.md
    │   ├── design/SKILL.md
    │   ├── design-system/SKILL.md
    │   ├── design-system-patterns/SKILL.md
    │   ├── extract-taste/SKILL.md
    │   ├── fixing-accessibility/SKILL.md
    │   ├── fixing-metadata/SKILL.md
    │   ├── improve-ui/SKILL.md
    │   ├── radix-ui-design-system/SKILL.md
    │   ├── refine-taste/SKILL.md
    │   ├── screen-reader-testing/SKILL.md
    │   ├── slides/SKILL.md
    │   ├── tailwind-design-system/SKILL.md
    │   ├── threejs-game-ui-designer/SKILL.md
    │   ├── ui-skills-root/SKILL.md
    │   ├── ui-styling/SKILL.md
    │   ├── ui-ux-designer/SKILL.md
    │   ├── ui-ux-pro-max/SKILL.md
    │   └── wcag-audit-patterns/SKILL.md
    └── webxr-ar-vr/ (18)
        ├── design-spatial/SKILL.md
        ├── design-spatial-ar-readouts/SKILL.md
        ├── hz-immersive-designer/SKILL.md
        ├── hz-iwsdk-webxr/SKILL.md
        ├── hz-meta-xr-operator-coordinates/SKILL.md
        ├── hz-meta-xr-operator-hand-tracking/SKILL.md
        ├── hz-metavrx-layout-sdk/SKILL.md
        ├── hz-metavrx-ui-set/SKILL.md
        ├── hz-panel-designer/SKILL.md
        ├── hz-spatial-sdk/SKILL.md
        ├── pmndrs-handle/SKILL.md
        ├── pmndrs-pointer-events/SKILL.md
        ├── pmndrs-xr/SKILL.md
        ├── react-three-handle/SKILL.md
        ├── react-three-xr/SKILL.md
        ├── threejs-webxr/SKILL.md
        ├── threejs-xr/SKILL.md
        └── vr-ar/SKILL.md
```

---

## 10. Validation Results

Automated validation was executed against `/Users/kumaraditya/Desktop/web/.agents/` after the final installation step:

| Check | Result | Details |
|---|---|---|
| **Installed `SKILL.md` Files** | **PASS (269 / 269)** | All 269 `SKILL.md` files exist on disk and are readable UTF-8 Markdown. |
| **YAML Frontmatter (`name` + `description`)** | **PASS (0 errors)** | Every `SKILL.md` contains valid YAML frontmatter with non-empty `name` and `description` and non-empty instructions. |
| **Antigravity Discovery (`.agents/skills.json`)** | **PASS (269 / 269)** | Because Antigravity scans `.agents/skills/*/SKILL.md` one level deep by default, `.agents/skills.json` registers all 17 category directories via `entries[]` so all 269 categorized skills are discoverable. |
| **Duplicate Frontmatter `name` Check** | **PASS (0 collisions)** | All 269 installed skills have unique `name:` identifiers. |
| **Exact Content Duplicate Check** | **PASS (0 duplicates)** | SHA-256 verification confirmed 0 identical `SKILL.md` duplicates. |
| **Relative Markdown Reference Check** | **PASS (0 broken links)** | All local markdown links across all 269 `SKILL.md` files resolve to existing files inside `.agents/skills/`. |
| **Existing Project Files Unchanged** | **PASS** | Only `.agents/` was created; no existing source files, configs, or dependencies in `/Users/kumaraditya/Desktop/web` were modified. |
