import * as THREE from "three";

/**
 * Front-view saree blouse SVG path in normalized coordinates [-1..1] (Y-down in 2D space).
 * Features:
 * - Rounded sweetheart/scoop neckline
 * - Structured shoulders
 * - Two short sleeves angled outward
 * - Fitted bodice tapering gently to the waist
 * - Gently curved bottom hem
 */
export const BLOUSE_OUTLINE_SVG_PATH =
  "M -0.27 -0.78 " +
  "C -0.21 -0.48, -0.10 -0.34, 0 -0.30 " +
  "C 0.10 -0.34, 0.21 -0.48, 0.27 -0.78 " +
  "L 0.56 -0.68 " +
  "L 0.96 -0.24 " +
  "L 0.80 0.10 " +
  "C 0.67 0.00, 0.57 -0.05, 0.54 0.06 " +
  "C 0.50 0.28, 0.45 0.54, 0.43 0.74 " +
  "Q 0 0.84, -0.43 0.74 " +
  "C -0.45 0.54, -0.50 0.28, -0.54 0.06 " +
  "C -0.57 -0.05, -0.67 0.00, -0.80 0.10 " +
  "L -0.96 -0.24 " +
  "L -0.56 -0.68 " +
  "Z";

/**
 * Two decorative front dart lines (visual only; fill is the full blouse shape).
 */
export const BLOUSE_DART_PATHS = [
  "M -0.23 0.76 L -0.19 0.34",
  "M 0.23 0.76 L 0.19 0.34",
];

/**
 * Converts normalized [-1..1] SVG coordinates to a Path2D in a 512x512 canvas.
 */
function createNormalizedBlousePath2D(canvasSize: number): Path2D {
  const half = canvasSize * 0.5;
  const p = new Path2D();
  // Build Path2D in pixel space using DOMMatrix transform
  const raw = new Path2D(BLOUSE_OUTLINE_SVG_PATH);
  const matrix = new DOMMatrix().translate(half, half).scale(half * 0.92, half * 0.92);
  p.addPath(raw, matrix);
  return p;
}

/**
 * Rejection-samples `count` 3D target points inside the saree blouse silhouette.
 * Scale fits `min(worldWidth * 0.34, worldHeight * 0.30)` (with mobile-friendly boost),
 * positioned slightly below centre on desktop or above text on mobile.
 */
export function sampleBlouseTargets(
  count: number,
  worldWidth: number,
  worldHeight: number,
  isMobile: boolean
): THREE.Vector3[] {
  const targets: THREE.Vector3[] = [];
  if (typeof document === "undefined" || count <= 0) {
    return Array.from({ length: count }, () => new THREE.Vector3(0, 0, 0));
  }

  const size = 512;
  const half = size * 0.5;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");

  if (!ctx) {
    return Array.from({ length: count }, () => new THREE.Vector3(0, 0, 0));
  }

  const path = createNormalizedBlousePath2D(size);

  // Scale in world units: fit min(worldWidth * 0.34, worldHeight * 0.30) as half-extent or radius
  // Multiply by ~1.18 so the full silhouette span looks commanding and crisp
  const baseScale = Math.min(worldWidth * 0.34, worldHeight * 0.30) * (isMobile ? 1.28 : 1.18);
  const centerY = isMobile ? worldHeight * 0.14 : worldHeight * 0.08;

  // Deterministic seeded PRNG for repeatable well-spaced sampling
  let seed = 4242;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  // First generate candidate points inside the blouse via rejection sampling,
  // then apply a lightweight Poisson-style minimum distance filter so objects don't clump.
  const candidates: { nx: number; ny: number }[] = [];
  let attempts = 0;
  const maxAttempts = count * 120;

  while (candidates.length < count * 4 && attempts < maxAttempts) {
    attempts++;
    const px = rand() * size;
    const py = rand() * size;
    if (ctx.isPointInPath(path, px, py)) {
      const nx = (px - half) / (half * 0.92);
      const ny = (py - half) / (half * 0.92);
      candidates.push({ nx, ny });
    }
  }

  // Greedy farthest-point selection for even distribution across sleeves, bodice & hem
  const chosen: { nx: number; ny: number }[] = [];
  if (candidates.length > 0) {
    chosen.push(candidates[0]);
    while (chosen.length < count && chosen.length < candidates.length) {
      let bestIdx = 0;
      let bestDist = -1;
      for (let i = 0; i < candidates.length; i++) {
        const c = candidates[i];
        let minDist = Infinity;
        for (let j = 0; j < chosen.length; j++) {
          const dx = c.nx - chosen[j].nx;
          const dy = c.ny - chosen[j].ny;
          const d = dx * dx + dy * dy;
          if (d < minDist) minDist = d;
        }
        if (minDist > bestDist) {
          bestDist = minDist;
          bestIdx = i;
        }
      }
      chosen.push(candidates[bestIdx]);
      candidates.splice(bestIdx, 1);
    }
  }

  for (let i = 0; i < count; i++) {
    const pt = chosen[i % Math.max(1, chosen.length)] || { nx: 0, ny: 0 };
    const wx = pt.nx * baseScale;
    // Flip Y because canvas Y is downward while Three.js Y is upward
    const wy = -pt.ny * baseScale + centerY;
    const wz = (rand() - 0.5) * 0.55;
    targets.push(new THREE.Vector3(wx, wy, wz));
  }

  return targets;
}
