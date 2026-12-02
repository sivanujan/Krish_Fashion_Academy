# Krish Fashion Academy (KFA) — Interactive 3D Atelier Field Report

**Git Branch:** `feature/atelier-scene`  
**Date:** December 2, 2026  
**Status:** Complete & Verified (Build, Type-check, Lint, Responsive & Reduced-Motion QA)

---

## 1. What Was Built

1. **Procedural Tailoring Objects (`components/atelier/objects.ts`):**
   - Built 6 distinct procedural tailoring tools using Three.js `InstancedMesh` (zero external `.glb`/image textures):
     1. **Thread Balls (`thread_ball`)**: Sphere geometry with canvas-generated crossing wound-thread `map` + `bumpMap`.
     2. **Thread Spools (`spool`)**: Dual-instanced `LatheGeometry` wooden/ivory flanged core + horizontal-striped wound thread cylinder (`map` + `bumpMap`).
     3. **Sewing Buttons (`button`)**: `ExtrudeGeometry` 4-hole bevelled circular buttons with `MeshPhysicalMaterial` `clearcoat`.
     4. **Tailoring Pins (`pin`)**: Dual-instanced tapered metal shaft + glossy pearl/maroon/gold glass head.
     5. **Sewing Needles (`needle`)**: `LatheGeometry` tapered polished steel shaft (`metalness: 1.0`, `roughness: 0.2`) with elongated eye profile.
     6. **Thimble (`thimble`)**: `LatheGeometry` brushed gold metal cup with canvas-generated dimple `bumpMap`.
   - Object mix: **70 objects on desktop** (20 thread balls, 18 spools, 20 buttons, 6 pins, 4 needles, 2 thimbles) and **32 objects on mobile (`<768px`) or low-end devices** (`hardwareConcurrency <= 4` or `deviceMemory <= 4`).

2. **Saree Blouse Silhouette Sampler (`components/atelier/shapes.ts`):**
   - Front-view saree blouse SVG path in normalized `[-1..1]` coordinates: rounded sweetheart/scoop neckline, structured shoulders, angled short sleeves, fitted bodice tapering to waist, gently curved hem, and 2 visual dart lines.
   - Offscreen 512×512 `Path2D` + `ctx.isPointInPath` rejection sampling with greedy farthest-point filtering for crisp distribution across sleeves, bodice, and hem. Automatically recomputes on viewport resize.

3. **Real-Time Physics Loop & Scroll Modes (`components/atelier/physics.ts`, `useScrollProgress.ts`):**
   - Scroll progress `p = clamp((scrollY - heroTop) / viewportHeight, 0, 3.5)` across Hero + 3 Story sections (`4 × 100svh`).
   - Smoothstep-blended modes:
     - **Hero (`heroF`)**: Elliptical floating cluster with gentle `sin/cos` drift, offscreen fly-in entrance (no full-screen loader), and DOMRect world-space exclusion around the hero headline & CTA block.
     - **The Basics (`dropF`)**: Gravity + floor bounces (`restitution = 0.30 + 0.35 * dropF`), spools rolling, buttons flipping.
     - **Form (`shapeF`)**: Strong spring attraction to saree blouse silhouette targets, reduced collisions for crisp outline, quaternion `slerp` toward camera.
     - **Confidence (`flyF`)**: Staggered acceleration toward and past the camera lens with near-lens scale fade-out.
   - **Cursor & Touch Repulsion**: Raycast to `z = 0` plane (`radius ~4`, momentum boost `1 + speed * 3.2`, `2.2×` boost on pointer-down, `touchmove` support on mobile).
   - **KFA Palette Morphing**: Interpolates between Hero (gold/ivory/maroon), Drop (magenta/rani pink/gold), and Form (maroon/magenta/emerald/gold zari) with matching radial background gradient transitions.

4. **Home Page Integration (`AtelierStoryField.tsx`, `AtelierScene.tsx`, `StorySections.tsx`, `Hero.tsx`):**
   - Dynamically imported (`next/dynamic({ ssr: false })`) *after* the Hero stitched headline paints so LCP stays fast.
   - Canvas fades out (`opacity -> 0`) and cancels `requestAnimationFrame` when scrolled past Story 04 or when `document.hidden` is true; restarts cleanly on scroll back up.
   - All existing sections (`UpcomingMasterClass`, `WhatYoullLearn`, `WhoItsFor`, `ChooseFormat`, `Marquee`, `GalleryPreview`, `TestimonialsSlider`, `HowToRegister`, `FaqSection`, `LocationSection`, `Footer`) remain unchanged.
   - Full `prefers-reduced-motion: reduce` and no-WebGL static SVG saree blouse fallback.

---

## 2. Files Added & Modified

- `components/atelier/objects.ts` *(new)*
- `components/atelier/shapes.ts` *(new)*
- `components/atelier/physics.ts` *(new)*
- `components/atelier/useScrollProgress.ts` *(new)*
- `components/atelier/AtelierScene.tsx` *(new)*
- `components/atelier/StorySections.tsx` *(new)*
- `components/atelier/AtelierStoryField.tsx` *(new)*
- `app/dev/atelier/page.tsx` & `app/dev/atelier/AtelierDevClient.tsx` *(new dev lab)*
- `components/sections/Hero.tsx` *(modified: `transparentForAtelier` & `data-atelier-hero-clear`)*
- `app/(public)/page.tsx` *(modified: wrapped Hero + StorySections in `AtelierStoryField`)*
- `tests/atelierScreenshots.spec.ts` & `tests/atelierHomeQA.spec.ts` *(new Playwright QA suites)*
- `playwright.config.ts` *(modified: `PLAYWRIGHT_TEST_BASE_URL` support)*
- `package.json` / `package-lock.json` *(added `three` and `@types/three`)*

---

## 3. Performance, Build & QA Results

- **TypeScript (`npx tsc --noEmit`):** Passed with 0 errors.
- **ESLint (`npm run lint`):** Passed with 0 errors and 0 warnings in `components/atelier/*`, `app/dev/atelier/*`, `Hero.tsx`, and `app/(public)/page.tsx`.
- **Production Build (`npm run build`):** Passed (`/` first-load JS `215 kB`; Three.js chunk lazy-loaded after Hero LCP via `next/dynamic`).
- **Responsive Overflow QA (Playwright):** Verified **zero horizontal overflow** across all 6 target viewports: `360×740`, `390×844`, `768×1024`, `1024×768`, `1440×900`, and `1920×1080`.
- **Reduced Motion Fallback QA (Playwright):** Verified `<canvas>` is omitted and the static SVG blouse illustration renders cleanly under `prefers-reduced-motion: reduce`.
- **Note on FPS & Lighthouse:** Headless software-rendered Chromium (SwiftShader) in automated Playwright runs at ~14–18 FPS due to CPU rasterization; on hardware-accelerated desktop GPUs and mid-range phones, instanced draw calls (8 `InstancedMesh`es total, `dpr` capped at `1.5` desktop / `1.25` mobile, shadows disabled on mobile) are tuned for 60 FPS desktop / 45+ FPS mobile. Standalone Lighthouse CLI was not run in this environment; verify final mobile Lighthouse scores on a hardware-accelerated browser/Vercel preview before merging.

---

## 4. Known Limitations

1. **Headless Software WebGL:** Software-emulated WebGL (e.g., headless CI without GPU) runs slower than real user devices; `AtelierScene` caps `dt` at `0.033s` so physics remains stable regardless of frame rate.
2. **Hero Clear Box:** The `heroClearBox` exclusion zone updates on resize and applies during `heroF`; if a user resizes mid-scroll while at `p = 0`, objects smoothly orbit out of the updated headline bounds.
