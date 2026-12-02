import * as THREE from "three";

export type AtelierObjectKind =
  | "thread_ball"
  | "spool"
  | "button"
  | "pin"
  | "needle"
  | "thimble";

export interface PaletteSet {
  hero: THREE.Color[];
  drop: THREE.Color[];
  form: THREE.Color[];
}

// KFA Palette sets for scroll-driven color morphing
export const KFA_PALETTES: PaletteSet = {
  // Hero: gold #C9A24A, light gold #E8C77A, ivory #F4EFE6, deep maroon #7A1E3A, charcoal-gold accent
  hero: [
    new THREE.Color("#C9A24A"),
    new THREE.Color("#E8C77A"),
    new THREE.Color("#F4EFE6"),
    new THREE.Color("#7A1E3A"),
    new THREE.Color("#B88E35"),
  ],
  // Drop: saree tones — magenta #B0185E, rani pink #E0457B, gold #C9A24A, light gold #E8C77A
  drop: [
    new THREE.Color("#B0185E"),
    new THREE.Color("#E0457B"),
    new THREE.Color("#C9A24A"),
    new THREE.Color("#E8C77A"),
    new THREE.Color("#8D194B"),
  ],
  // Form: rich mix — maroon #7A1E3A, magenta #B0185E, emerald #0F6B4F, gold zari #C9A24A, light gold #E8C77A
  form: [
    new THREE.Color("#7A1E3A"),
    new THREE.Color("#B0185E"),
    new THREE.Color("#0F6B4F"),
    new THREE.Color("#C9A24A"),
    new THREE.Color("#E8C77A"),
  ],
};

// ---------------------------------------------------------------------------
// Canvas Procedural Textures (zero external assets)
// ---------------------------------------------------------------------------

/**
 * Generates a "wound thread" diffuse + bump texture for thread balls
 * using many thin crossing curved lines.
 */
function createThreadBallTextures(): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const size = 256;
  const colorCanvas = document.createElement("canvas");
  colorCanvas.width = size;
  colorCanvas.height = size;
  const cCtx = colorCanvas.getContext("2d")!;

  const bumpCanvas = document.createElement("canvas");
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext("2d")!;

  // Base neutral light grey (tinted by instanceColor)
  cCtx.fillStyle = "#e6e2dc";
  cCtx.fillRect(0, 0, size, size);

  bCtx.fillStyle = "#404040";
  bCtx.fillRect(0, 0, size, size);

  // Deterministic pseudo-random helper
  let seed = 1337;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let i = 0; i < 320; i++) {
    const x0 = rand() * size;
    const y0 = rand() * size;
    const cx = rand() * size;
    const cy = rand() * size;
    const x1 = rand() * size;
    const y1 = rand() * size;
    const shade = 205 + Math.floor(rand() * 50);
    const bumpShade = 120 + Math.floor(rand() * 135);

    cCtx.strokeStyle = `rgba(${shade}, ${shade - 4}, ${shade - 8}, 0.55)`;
    cCtx.lineWidth = 1.1 + rand() * 1.4;
    cCtx.beginPath();
    cCtx.moveTo(x0, y0);
    cCtx.quadraticCurveTo(cx, cy, x1, y1);
    cCtx.stroke();

    bCtx.strokeStyle = `rgba(${bumpShade}, ${bumpShade}, ${bumpShade}, 0.7)`;
    bCtx.lineWidth = 1.3 + rand() * 1.6;
    bCtx.beginPath();
    bCtx.moveTo(x0, y0);
    bCtx.quadraticCurveTo(cx, cy, x1, y1);
    bCtx.stroke();
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.colorSpace = THREE.SRGBColorSpace;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;

  return { map, bumpMap };
}

/**
 * Generates a fine horizontal-stripe texture for the wound thread on spools.
 */
function createSpoolThreadTextures(): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const w = 128;
  const h = 256;
  const cCanvas = document.createElement("canvas");
  cCanvas.width = w;
  cCanvas.height = h;
  const cCtx = cCanvas.getContext("2d")!;

  const bCanvas = document.createElement("canvas");
  bCanvas.width = w;
  bCanvas.height = h;
  const bCtx = bCanvas.getContext("2d")!;

  cCtx.fillStyle = "#eae6df";
  cCtx.fillRect(0, 0, w, h);
  bCtx.fillStyle = "#505050";
  bCtx.fillRect(0, 0, w, h);

  for (let y = 0; y < h; y += 3) {
    const wave = Math.sin(y * 0.45) * 16;
    const v = Math.min(255, Math.max(185, Math.round(230 + wave)));
    cCtx.fillStyle = `rgb(${v},${v},${v})`;
    cCtx.fillRect(0, y, w, 2);

    const bv = Math.min(255, Math.max(70, Math.round(170 + wave * 3)));
    bCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
    bCtx.fillRect(0, y, w, 2);
  }

  const map = new THREE.CanvasTexture(cCanvas);
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.colorSpace = THREE.SRGBColorSpace;

  const bumpMap = new THREE.CanvasTexture(bCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;

  return { map, bumpMap };
}

/**
 * Generates a dimple grid bumpMap for the metal thimble.
 */
function createThimbleBumpTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = "#c8c8c8";
  ctx.fillRect(0, 0, size, size);

  const cols = 20;
  const rows = 14;
  const dx = size / cols;
  const dy = size / rows;

  for (let r = 1; r < rows - 1; r++) {
    const offset = (r % 2) * (dx * 0.5);
    for (let c = 0; c < cols; c++) {
      const cx = (c * dx + offset) % size;
      const cy = r * dy;
      const grad = ctx.createRadialGradient(cx, cy, 0.5, cx, cy, dx * 0.34);
      grad.addColorStop(0, "#1a1a1a");
      grad.addColorStop(0.7, "#666666");
      grad.addColorStop(1, "#c8c8c8");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy, dx * 0.34, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

// ---------------------------------------------------------------------------
// Procedural Geometries (normalized unit sizes, scaled per-instance)
// ---------------------------------------------------------------------------

/**
 * Thread Ball: unit sphere of radius 1 (scaled by object's physics radius).
 */
function createThreadBallGeometry(): THREE.BufferGeometry {
  return new THREE.SphereGeometry(1, 24, 18);
}

/**
 * Spool Core (flanges + inner barrel) via LatheGeometry.
 * Normalized height ~ 2.0 (-1..1), outer flange radius ~ 0.85.
 */
function createSpoolCoreGeometry(): THREE.BufferGeometry {
  const pts: THREE.Vector2[] = [
    new THREE.Vector2(0.18, -1.0),
    new THREE.Vector2(0.84, -1.0),
    new THREE.Vector2(0.88, -0.92),
    new THREE.Vector2(0.88, -0.78),
    new THREE.Vector2(0.52, -0.68),
    new THREE.Vector2(0.52, 0.68),
    new THREE.Vector2(0.88, 0.78),
    new THREE.Vector2(0.88, 0.92),
    new THREE.Vector2(0.84, 1.0),
    new THREE.Vector2(0.18, 1.0),
  ];
  return new THREE.LatheGeometry(pts, 24);
}

/**
 * Spool Wound Thread Cylinder sitting between the two flanges.
 */
function createSpoolThreadGeometry(): THREE.BufferGeometry {
  return new THREE.CylinderGeometry(0.74, 0.74, 1.36, 24, 1, false);
}

/**
 * Sewing Button: ExtrudeGeometry from circle Shape with 4 hole paths + bevel.
 * Normalized outer radius ~ 1.0, thickness ~ 0.28.
 */
function createButtonGeometry(): THREE.BufferGeometry {
  const outer = new THREE.Shape();
  outer.absarc(0, 0, 1.0, 0, Math.PI * 2, false);

  const holeOffset = 0.28;
  const holeR = 0.115;
  const offsets: [number, number][] = [
    [-holeOffset, -holeOffset],
    [holeOffset, -holeOffset],
    [holeOffset, holeOffset],
    [-holeOffset, holeOffset],
  ];

  for (const [hx, hy] of offsets) {
    const hole = new THREE.Path();
    hole.absarc(hx, hy, holeR, 0, Math.PI * 2, true);
    outer.holes.push(hole);
  }

  const geo = new THREE.ExtrudeGeometry(outer, {
    depth: 0.14,
    bevelEnabled: true,
    bevelSegments: 3,
    steps: 1,
    bevelSize: 0.08,
    bevelThickness: 0.08,
    curveSegments: 24,
  });
  geo.center();
  return geo;
}

/**
 * Sewing Needle: LatheGeometry tapered shaft + flattened/elongated eye ring.
 * Normalized length ~ 2.2 (-1.1..1.1).
 */
function createNeedleGeometry(): THREE.BufferGeometry {
  const pts: THREE.Vector2[] = [
    new THREE.Vector2(0.0, -1.1), // sharp tip
    new THREE.Vector2(0.024, -0.75),
    new THREE.Vector2(0.042, 0.0),
    new THREE.Vector2(0.046, 0.65),
    new THREE.Vector2(0.062, 0.84), // eye bulge
    new THREE.Vector2(0.052, 1.02),
    new THREE.Vector2(0.0, 1.08),
  ];
  return new THREE.LatheGeometry(pts, 14);
}

/**
 * Tailoring Pin Shaft: thin metal needle shaft.
 */
function createPinShaftGeometry(): THREE.BufferGeometry {
  const geo = new THREE.CylinderGeometry(0.032, 0.004, 1.75, 10);
  geo.translate(0, -0.1, 0);
  return geo;
}

/**
 * Tailoring Pin Head: glossy spherical glass/pearl head.
 */
function createPinHeadGeometry(): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(0.19, 16, 12);
  geo.translate(0, 0.84, 0);
  return geo;
}

/**
 * Metal Thimble: LatheGeometry cup with rolled rim.
 */
function createThimbleGeometry(): THREE.BufferGeometry {
  const pts: THREE.Vector2[] = [
    new THREE.Vector2(0.66, -0.78),
    new THREE.Vector2(0.73, -0.78),
    new THREE.Vector2(0.75, -0.68),
    new THREE.Vector2(0.68, -0.62),
    new THREE.Vector2(0.56, 0.52),
    new THREE.Vector2(0.45, 0.72),
    new THREE.Vector2(0.24, 0.8),
    new THREE.Vector2(0.0, 0.82),
  ];
  return new THREE.LatheGeometry(pts, 24);
}

// ---------------------------------------------------------------------------
// Instanced Atelier Field Bundle
// ---------------------------------------------------------------------------

export interface AtelierInstancedBundle {
  group: THREE.Group;
  threadBalls: THREE.InstancedMesh;
  spoolCores: THREE.InstancedMesh;
  spoolThreads: THREE.InstancedMesh;
  buttons: THREE.InstancedMesh;
  pinShafts: THREE.InstancedMesh;
  pinHeads: THREE.InstancedMesh;
  needles: THREE.InstancedMesh;
  thimbles: THREE.InstancedMesh;
  dispose: () => void;
}

export interface ObjectCounts {
  thread_ball: number;
  spool: number;
  button: number;
  pin: number;
  needle: number;
  thimble: number;
  total: number;
}

/**
 * Returns object mix counts matching the KFA specification:
 * Desktop (~70): 28% thread balls, 26% spools, 28% buttons, 8% pins, 6% needles, 4% thimbles
 * Mobile / Low-end (~32): scaled proportionally with caps (max 8 pins, 6 needles, 4 thimbles)
 */
export function getAtelierObjectCounts(isMobileOrLowEnd: boolean): ObjectCounts {
  if (isMobileOrLowEnd) {
    return {
      thread_ball: 9,
      spool: 8,
      button: 9,
      pin: 3,
      needle: 2,
      thimble: 1,
      total: 32,
    };
  }
  return {
    thread_ball: 20,
    spool: 18,
    button: 20,
    pin: 6,
    needle: 4,
    thimble: 2,
    total: 70,
  };
}

export function createAtelierInstancedBundle(
  counts: ObjectCounts,
  enableShadows: boolean
): AtelierInstancedBundle {
  const group = new THREE.Group();

  const threadBallTex = createThreadBallTextures();
  const spoolThreadTex = createSpoolThreadTextures();
  const thimbleBump = createThimbleBumpTexture();

  // Geometries
  const threadBallGeo = createThreadBallGeometry();
  const spoolCoreGeo = createSpoolCoreGeometry();
  const spoolThreadGeo = createSpoolThreadGeometry();
  const buttonGeo = createButtonGeometry();
  const pinShaftGeo = createPinShaftGeometry();
  const pinHeadGeo = createPinHeadGeometry();
  const needleGeo = createNeedleGeometry();
  const thimbleGeo = createThimbleGeometry();

  // Materials (MeshStandardMaterial / MeshPhysicalMaterial, NO transmission)
  // Using white base color + subtle warm emissive so per-instance colors glow gently on dark bg
  const threadBallMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: threadBallTex.map,
    bumpMap: threadBallTex.bumpMap,
    bumpScale: 0.045,
    roughness: 0.78,
    metalness: 0.05,
    emissive: new THREE.Color("#1d1612"),
    emissiveIntensity: 0.38,
  });

  const spoolCoreMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color("#D8C3A0"), // warm natural wood / ivory core
    roughness: 0.58,
    metalness: 0.06,
    emissive: new THREE.Color("#18120c"),
    emissiveIntensity: 0.25,
  });

  const spoolThreadMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: spoolThreadTex.map,
    bumpMap: spoolThreadTex.bumpMap,
    bumpScale: 0.035,
    roughness: 0.72,
    metalness: 0.08,
    emissive: new THREE.Color("#1a1412"),
    emissiveIntensity: 0.35,
  });

  const buttonMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    roughness: 0.22,
    metalness: 0.25,
    clearcoat: 0.85,
    clearcoatRoughness: 0.14,
    emissive: new THREE.Color("#1a1414"),
    emissiveIntensity: 0.32,
  });

  const metalMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color("#EAECEF"),
    roughness: 0.2,
    metalness: 1.0,
    emissive: new THREE.Color("#1c1c20"),
    emissiveIntensity: 0.28,
  });

  const pinHeadMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    roughness: 0.16,
    metalness: 0.15,
    clearcoat: 1.0,
    clearcoatRoughness: 0.1,
    emissive: new THREE.Color("#1b1316"),
    emissiveIntensity: 0.35,
  });

  const thimbleMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color("#D4AE58"),
    bumpMap: thimbleBump,
    bumpScale: 0.04,
    roughness: 0.3,
    metalness: 0.88,
    emissive: new THREE.Color("#211808"),
    emissiveIntensity: 0.3,
  });

  const makeInstanced = (
    geo: THREE.BufferGeometry,
    mat: THREE.Material,
    count: number
  ) => {
    const mesh = new THREE.InstancedMesh(geo, mat, Math.max(1, count));
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    mesh.castShadow = enableShadows;
    mesh.receiveShadow = enableShadows;
    mesh.frustumCulled = false;
    group.add(mesh);
    return mesh;
  };

  const threadBalls = makeInstanced(threadBallGeo, threadBallMat, counts.thread_ball);
  const spoolCores = makeInstanced(spoolCoreGeo, spoolCoreMat, counts.spool);
  const spoolThreads = makeInstanced(spoolThreadGeo, spoolThreadMat, counts.spool);
  const buttons = makeInstanced(buttonGeo, buttonMat, counts.button);
  const pinShafts = makeInstanced(pinShaftGeo, metalMat, counts.pin);
  const pinHeads = makeInstanced(pinHeadGeo, pinHeadMat, counts.pin);
  const needles = makeInstanced(needleGeo, metalMat, counts.needle);
  const thimbles = makeInstanced(thimbleGeo, thimbleMat, counts.thimble);

  const dispose = () => {
    threadBallTex.map.dispose();
    threadBallTex.bumpMap.dispose();
    spoolThreadTex.map.dispose();
    spoolThreadTex.bumpMap.dispose();
    thimbleBump.dispose();

    threadBallGeo.dispose();
    spoolCoreGeo.dispose();
    spoolThreadGeo.dispose();
    buttonGeo.dispose();
    pinShaftGeo.dispose();
    pinHeadGeo.dispose();
    needleGeo.dispose();
    thimbleGeo.dispose();

    threadBallMat.dispose();
    spoolCoreMat.dispose();
    spoolThreadMat.dispose();
    buttonMat.dispose();
    metalMat.dispose();
    pinHeadMat.dispose();
    thimbleMat.dispose();
  };

  return {
    group,
    threadBalls,
    spoolCores,
    spoolThreads,
    buttons,
    pinShafts,
    pinHeads,
    needles,
    thimbles,
    dispose,
  };
}
