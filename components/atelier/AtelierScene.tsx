"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import {
  createAtelierInstancedBundle,
  getAtelierObjectCounts,
} from "./objects";
import { sampleBlouseTargets, BLOUSE_OUTLINE_SVG_PATH, BLOUSE_DART_PATHS } from "./shapes";
import {
  createPhysicsBodies,
  getBackgroundGradientForProgress,
  getMorphedObjectColor,
  PhysicsBody,
  PointerState,
  stepAtelierPhysics,
  WorldBounds,
  _tmpColor,
} from "./physics";

export interface AtelierSceneProps {
  /** Scroll progress clamped 0..3.5 */
  progress: number;
  /** Whether the 4-section story container is intersecting the viewport */
  isActive: boolean;
  /** Opacity 0..1 for fading out after Story 04 */
  opacity: number;
  /** Optional selector for the hero text block to keep clear of floating objects */
  heroClearSelector?: string;
  /** Optional callback to report live FPS & body count in dev */
  onStats?: (stats: { fps: number; bodies: number }) => void;
}

function detectLowEndOrMobile(): boolean {
  if (typeof window === "undefined") return false;
  if (window.innerWidth < 768) return true;
  const nav = navigator as Navigator & { deviceMemory?: number };
  if (typeof navigator.hardwareConcurrency === "number" && navigator.hardwareConcurrency <= 4) {
    return true;
  }
  if (typeof nav.deviceMemory === "number" && nav.deviceMemory <= 4) {
    return true;
  }
  return false;
}

function checkWebGLSupport(): boolean {
  if (typeof window === "undefined") return true;
  try {
    const c = document.createElement("canvas");
    return Boolean(
      window.WebGLRenderingContext &&
        (c.getContext("webgl2") || c.getContext("webgl") || c.getContext("experimental-webgl"))
    );
  } catch {
    return false;
  }
}

export default function AtelierScene({
  progress,
  isActive,
  opacity,
  heroClearSelector = "[data-atelier-hero-clear]",
  onStats,
}: AtelierSceneProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const progressRef = useRef(progress);
  const activeRef = useRef(isActive);
  const onStatsRef = useRef(onStats);

  const [fallbackMode, setFallbackMode] = useState(false);

  useEffect(() => {
    progressRef.current = progress;
  }, [progress]);

  useEffect(() => {
    activeRef.current = isActive;
  }, [isActive]);

  useEffect(() => {
    onStatsRef.current = onStats;
  }, [onStats]);

  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced || !checkWebGLSupport()) {
      setFallbackMode(true);
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;

    const isMobileOrLowEnd = detectLowEndOrMobile();
    const isMobileViewport = window.innerWidth < 768;
    const enableShadows = !isMobileOrLowEnd;

    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: !isMobileOrLowEnd,
      alpha: true,
      powerPreference: "high-performance",
    });

    const dprCap = isMobileOrLowEnd ? 1.25 : 1.5;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, dprCap));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    if (enableShadows) {
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    }

    const scene = new THREE.Scene();
    const cameraZ = 14;
    const camera = new THREE.PerspectiveCamera(
      45,
      window.innerWidth / Math.max(1, window.innerHeight),
      0.1,
      100
    );
    camera.position.set(0, 0, cameraZ);

    // Lighting
    const hemiLight = new THREE.HemisphereLight(0xffffff, 0x3a2d1f, 0.9);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xffe9c4, 2.25);
    keyLight.position.set(5, 8, 7);
    if (enableShadows) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.width = 512;
      keyLight.shadow.mapSize.height = 512;
      keyLight.shadow.camera.near = 1;
      keyLight.shadow.camera.far = 30;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xe8c77a, 1.2);
    rimLight.position.set(-7, 4, -5);
    scene.add(rimLight);

    const fillLight = new THREE.DirectionalLight(0xf4efe6, 0.55);
    fillLight.position.set(0, -4, 6);
    scene.add(fillLight);

    // Compute world space dimensions at z = 0
    const computeWorldDimensions = () => {
      const vFov = THREE.MathUtils.degToRad(camera.fov);
      const worldH = 2 * Math.tan(vFov / 2) * cameraZ;
      const worldW = worldH * camera.aspect;
      return { worldW, worldH };
    };

    const projectHeroClearBox = (worldW: number, worldH: number): WorldBounds["heroClearBox"] => {
      const el = document.querySelector(heroClearSelector);
      if (!el) return null;
      const rect = el.getBoundingClientRect();
      const vw = Math.max(1, window.innerWidth);
      const vh = Math.max(1, window.innerHeight);

      // Only apply if hero text is near initial viewport
      if (rect.bottom < 0 || rect.top > vh) return null;

      const minX = (rect.left / vw - 0.5) * worldW;
      const maxX = (rect.right / vw - 0.5) * worldW;
      const maxY = (0.5 - rect.top / vh) * worldH;
      const minY = (0.5 - rect.bottom / vh) * worldH;
      return { minX, maxX, minY, maxY };
    };

    const counts = getAtelierObjectCounts(isMobileOrLowEnd);
    const bundle = createAtelierInstancedBundle(counts, enableShadows);
    scene.add(bundle.group);

    let { worldW, worldH } = computeWorldDimensions();
    let targets = sampleBlouseTargets(counts.total, worldW, worldH, isMobileViewport);
    const bodies: PhysicsBody[] = createPhysicsBodies(
      counts,
      targets,
      worldW,
      worldH,
      isMobileViewport
    );

    const bounds: WorldBounds = {
      halfW: worldW * 0.5,
      halfH: worldH * 0.5,
      floorY: -worldH * 0.45,
      ceilY: worldH * 0.52,
      zMin: -4.5,
      zMax: 3.5,
      heroClearBox: projectHeroClearBox(worldW, worldH),
    };

    // Pointer / Touch repulsion state
    const pointer: PointerState = {
      active: false,
      down: false,
      worldPos: new THREE.Vector3(),
      speed: 0,
    };
    const prevWorldPos = new THREE.Vector3();
    const raycaster = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    const zPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);

    const updatePointerFromClient = (clientX: number, clientY: number) => {
      ndc.x = (clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      ndc.y = -(clientY / Math.max(1, window.innerHeight)) * 2 + 1;
      raycaster.setFromCamera(ndc, camera);
      const hit = new THREE.Vector3();
      if (raycaster.ray.intersectPlane(zPlane, hit)) {
        const dist = hit.distanceTo(prevWorldPos);
        pointer.speed = Math.min(2.0, dist * 0.65);
        prevWorldPos.copy(hit);
        pointer.worldPos.copy(hit);
        pointer.active = true;
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      updatePointerFromClient(e.clientX, e.clientY);
    };
    const onPointerDown = (e: PointerEvent) => {
      pointer.down = true;
      updatePointerFromClient(e.clientX, e.clientY);
    };
    const onPointerUp = () => {
      pointer.down = false;
    };
    const onTouchMove = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        updatePointerFromClient(e.touches[0].clientX, e.touches[0].clientY);
      }
    };
    const onTouchEnd = () => {
      pointer.active = false;
      pointer.down = false;
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("pointerup", onPointerUp, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: true });
    window.addEventListener("touchend", onTouchEnd, { passive: true });

    const onResize = () => {
      const w = window.innerWidth;
      const h = Math.max(1, window.innerHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, dprCap));
      renderer.setSize(w, h);

      const dims = computeWorldDimensions();
      worldW = dims.worldW;
      worldH = dims.worldH;
      bounds.halfW = worldW * 0.5;
      bounds.halfH = worldH * 0.5;
      bounds.floorY = -worldH * 0.45;
      bounds.ceilY = worldH * 0.52;
      bounds.heroClearBox = projectHeroClearBox(worldW, worldH);

      targets = sampleBlouseTargets(counts.total, worldW, worldH, w < 768);
      for (let i = 0; i < bodies.length; i++) {
        bodies[i].target.copy(targets[i % targets.length]);
      }
    };
    window.addEventListener("resize", onResize);

    // Animation loop (paused when tab hidden or story out of view)
    const dummy = new THREE.Object3D();
    let rafId = 0;
    let lastTime = performance.now();
    let fpsFrames = 0;
    let fpsTimer = lastTime;

    const tick = (now: number) => {
      if (!activeRef.current || document.hidden) {
        rafId = 0;
        return;
      }

      rafId = requestAnimationFrame(tick);

      const dt = (now - lastTime) * 0.001;
      lastTime = now;
      const elapsed = now * 0.001;

      const p = progressRef.current;
      const weights = stepAtelierPhysics(
        bodies,
        p,
        elapsed,
        dt,
        bounds,
        pointer,
        cameraZ
      );

      // Decay pointer speed smoothly
      pointer.speed *= 0.85;

      // Subtle hemisphere ground color shift
      if (weights.dropF > 0.3) {
        hemiLight.groundColor.setHex(0x4d1d34);
      } else if (weights.shapeF > 0.3) {
        hemiLight.groundColor.setHex(0x2a1c24);
      } else {
        hemiLight.groundColor.setHex(0x3a2d1f);
      }

      // Sync InstancedMeshes
      for (let i = 0; i < bodies.length; i++) {
        const b = bodies[i];
        dummy.position.copy(b.pos);
        dummy.quaternion.copy(b.quat);

        // Fade scale near lens during flyF
        let scale = b.baseScale;
        if (weights.flyF > 0.05 && b.pos.z > cameraZ - 4.5) {
          const nearFactor = Math.max(0, 1 - (b.pos.z - (cameraZ - 4.5)) / 4.0);
          scale *= nearFactor;
        }
        dummy.scale.setScalar(Math.max(0.001, scale));
        dummy.updateMatrix();

        const col = getMorphedObjectColor(b.colorIndex, weights, _tmpColor);

        switch (b.kind) {
          case "thread_ball":
            bundle.threadBalls.setMatrixAt(b.kindIndex, dummy.matrix);
            bundle.threadBalls.setColorAt(b.kindIndex, col);
            break;
          case "spool":
            bundle.spoolCores.setMatrixAt(b.kindIndex, dummy.matrix);
            bundle.spoolThreads.setMatrixAt(b.kindIndex, dummy.matrix);
            bundle.spoolThreads.setColorAt(b.kindIndex, col);
            break;
          case "button":
            bundle.buttons.setMatrixAt(b.kindIndex, dummy.matrix);
            bundle.buttons.setColorAt(b.kindIndex, col);
            break;
          case "pin":
            bundle.pinShafts.setMatrixAt(b.kindIndex, dummy.matrix);
            bundle.pinHeads.setMatrixAt(b.kindIndex, dummy.matrix);
            bundle.pinHeads.setColorAt(b.kindIndex, col);
            break;
          case "needle":
            bundle.needles.setMatrixAt(b.kindIndex, dummy.matrix);
            break;
          case "thimble":
            bundle.thimbles.setMatrixAt(b.kindIndex, dummy.matrix);
            break;
        }
      }

      bundle.threadBalls.instanceMatrix.needsUpdate = true;
      bundle.spoolCores.instanceMatrix.needsUpdate = true;
      bundle.spoolThreads.instanceMatrix.needsUpdate = true;
      bundle.buttons.instanceMatrix.needsUpdate = true;
      bundle.pinShafts.instanceMatrix.needsUpdate = true;
      bundle.pinHeads.instanceMatrix.needsUpdate = true;
      bundle.needles.instanceMatrix.needsUpdate = true;
      bundle.thimbles.instanceMatrix.needsUpdate = true;

      if (bundle.threadBalls.instanceColor) bundle.threadBalls.instanceColor.needsUpdate = true;
      if (bundle.spoolThreads.instanceColor) bundle.spoolThreads.instanceColor.needsUpdate = true;
      if (bundle.buttons.instanceColor) bundle.buttons.instanceColor.needsUpdate = true;
      if (bundle.pinHeads.instanceColor) bundle.pinHeads.instanceColor.needsUpdate = true;

      renderer.render(scene, camera);

      // FPS tracker
      fpsFrames++;
      if (now - fpsTimer >= 500) {
        const fps = Math.round((fpsFrames * 1000) / (now - fpsTimer));
        onStatsRef.current?.({ fps, bodies: bodies.length });
        fpsFrames = 0;
        fpsTimer = now;
      }
    };

    const startLoop = () => {
      if (!rafId && activeRef.current && !document.hidden) {
        lastTime = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    };

    const onVisibility = () => {
      if (document.hidden) {
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
      } else {
        startLoop();
      }
    };

    document.addEventListener("visibilitychange", onVisibility);

    // Poll briefly to restart if isActive flips true from parent scroll
    const activeInterval = setInterval(() => {
      if (activeRef.current && !document.hidden && !rafId) {
        startLoop();
      }
    }, 150);

    startLoop();

    return () => {
      clearInterval(activeInterval);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("touchend", onTouchEnd);
      if (rafId) cancelAnimationFrame(rafId);
      bundle.dispose();
      renderer.dispose();
    };
  }, [heroClearSelector]);

  const bgGradient = getBackgroundGradientForProgress(progress);

  // Reduced-motion or no-WebGL static composition fallback
  if (fallbackMode) {
    return (
      <div
        aria-hidden="true"
        className="fixed inset-0 pointer-events-none z-0 transition-opacity duration-700 flex items-center justify-center"
        style={{
          opacity,
          background: bgGradient,
        }}
      >
        <svg
          viewBox="-1.25 -1.1 2.5 2.2"
          className="w-[min(78vw,460px)] h-auto opacity-25"
        >
          <defs>
            <linearGradient id="kfaBlouseStaticGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#C9A24A" />
              <stop offset="50%" stopColor="#7A1E3A" />
              <stop offset="100%" stopColor="#0F6B4F" />
            </linearGradient>
          </defs>
          <path
            d={BLOUSE_OUTLINE_SVG_PATH}
            fill="url(#kfaBlouseStaticGrad)"
            stroke="#E8C77A"
            strokeWidth="0.02"
          />
          {BLOUSE_DART_PATHS.map((d, i) => (
            <path
              key={i}
              d={d}
              fill="none"
              stroke="#F4EFE6"
              strokeWidth="0.015"
              strokeDasharray="0.04 0.03"
            />
          ))}
        </svg>
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none z-0"
      style={{
        opacity,
        background: bgGradient,
        transition: "background 1.2s ease, opacity 0.45s ease",
      }}
    >
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="w-full h-full block"
      />
    </div>
  );
}
