"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import {
  createAtelierInstancedBundle,
  KFA_PALETTES,
} from "@/components/atelier/objects";
import {
  BLOUSE_OUTLINE_SVG_PATH,
  BLOUSE_DART_PATHS,
  sampleBlouseTargets,
} from "@/components/atelier/shapes";
import AtelierScene from "@/components/atelier/AtelierScene";
import StorySections from "@/components/atelier/StorySections";
import { useScrollProgress } from "@/components/atelier/useScrollProgress";

type DevTab = "objects" | "silhouette" | "physics";

export default function AtelierDevClient() {
  const [tab, setTab] = useState<DevTab>("objects");
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const silhouetteCanvasRef = useRef<HTMLCanvasElement>(null);
  const storyZoneRef = useRef<HTMLDivElement>(null);
  const { progress, isStoryInView, canvasOpacity } = useScrollProgress(
    storyZoneRef,
    tab === "physics"
  );
  const [stats, setStats] = useState({ fps: 60, bodies: 0 });

  useEffect(() => {
    if (tab !== "objects") return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const width = window.innerWidth;
    const height = window.innerHeight;

    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0, 0.4, 9.5);

    // Lights per KFA spec
    const hemi = new THREE.HemisphereLight(0xffffff, 0x3a2d1f, 0.95);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xffe9c4, 2.3);
    keyLight.position.set(5, 7, 6);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xe8c77a, 1.3);
    rimLight.position.set(-6, 4, -5);
    scene.add(rimLight);

    const fillLight = new THREE.DirectionalLight(0xf4efe6, 0.55);
    fillLight.position.set(0, -3, 5);
    scene.add(fillLight);

    // Create 1 of each object type (or 2-3 showcase instances) to inspect every detail
    const counts = {
      thread_ball: 2,
      spool: 2,
      button: 3,
      pin: 2,
      needle: 2,
      thimble: 1,
      total: 12,
    };
    const bundle = createAtelierInstancedBundle(counts, false);
    scene.add(bundle.group);

    // Colors
    bundle.threadBalls.setColorAt(0, KFA_PALETTES.hero[0]); // Gold
    bundle.threadBalls.setColorAt(1, KFA_PALETTES.hero[3]); // Deep Maroon
    bundle.spoolThreads.setColorAt(0, KFA_PALETTES.drop[0]); // Magenta
    bundle.spoolThreads.setColorAt(1, KFA_PALETTES.form[2]); // Emerald
    bundle.buttons.setColorAt(0, KFA_PALETTES.hero[0]); // Gold
    bundle.buttons.setColorAt(1, KFA_PALETTES.hero[2]); // Ivory/Pearl
    bundle.buttons.setColorAt(2, KFA_PALETTES.hero[3]); // Maroon
    bundle.pinHeads.setColorAt(0, KFA_PALETTES.hero[2]); // Pearl
    bundle.pinHeads.setColorAt(1, KFA_PALETTES.drop[1]); // Rani Pink

    if (bundle.threadBalls.instanceColor) bundle.threadBalls.instanceColor.needsUpdate = true;
    if (bundle.spoolThreads.instanceColor) bundle.spoolThreads.instanceColor.needsUpdate = true;
    if (bundle.buttons.instanceColor) bundle.buttons.instanceColor.needsUpdate = true;
    if (bundle.pinHeads.instanceColor) bundle.pinHeads.instanceColor.needsUpdate = true;

    const dummy = new THREE.Object3D();
    let rafId = 0;
    const start = performance.now();

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const t = (performance.now() - start) * 0.001;

      // Top row: Thread Balls & Spools
      // Thread ball 0 (gold)
      dummy.position.set(-3.6, 1.35, 0);
      dummy.rotation.set(t * 0.5, t * 0.7, 0.2);
      dummy.scale.setScalar(0.68);
      dummy.updateMatrix();
      bundle.threadBalls.setMatrixAt(0, dummy.matrix);

      // Thread ball 1 (maroon)
      dummy.position.set(-2.0, 1.35, 0);
      dummy.rotation.set(-t * 0.4, t * 0.6, 0.4);
      dummy.scale.setScalar(0.55);
      dummy.updateMatrix();
      bundle.threadBalls.setMatrixAt(1, dummy.matrix);

      // Spool 0 (magenta)
      dummy.position.set(0.0, 1.35, 0);
      dummy.rotation.set(0.5 + t * 0.4, t * 0.8, 0.35);
      dummy.scale.setScalar(0.56);
      dummy.updateMatrix();
      bundle.spoolCores.setMatrixAt(0, dummy.matrix);
      bundle.spoolThreads.setMatrixAt(0, dummy.matrix);

      // Spool 1 (emerald)
      dummy.position.set(1.7, 1.35, 0);
      dummy.rotation.set(-0.3 + t * 0.35, t * 0.7, -0.4);
      dummy.scale.setScalar(0.5);
      dummy.updateMatrix();
      bundle.spoolCores.setMatrixAt(1, dummy.matrix);
      bundle.spoolThreads.setMatrixAt(1, dummy.matrix);

      // Thimble (brushed gold)
      dummy.position.set(3.4, 1.35, 0);
      dummy.rotation.set(0.45 + Math.sin(t) * 0.2, t * 0.9, 0.25);
      dummy.scale.setScalar(0.65);
      dummy.updateMatrix();
      bundle.thimbles.setMatrixAt(0, dummy.matrix);

      // Bottom row: Buttons, Pins, Needles
      const btnPositions = [-3.4, -1.9, -0.5];
      btnPositions.forEach((bx, idx) => {
        dummy.position.set(bx, -1.25, 0);
        dummy.rotation.set(Math.sin(t + idx) * 0.45, t * 0.8 + idx, 0.2);
        dummy.scale.setScalar(0.52);
        dummy.updateMatrix();
        bundle.buttons.setMatrixAt(idx, dummy.matrix);
      });

      // Pins
      [1.1, 2.0].forEach((px, idx) => {
        dummy.position.set(px, -1.25, 0);
        dummy.rotation.set(0.3, t * 0.7 + idx, 0.35 - idx * 0.6);
        dummy.scale.setScalar(0.75);
        dummy.updateMatrix();
        bundle.pinShafts.setMatrixAt(idx, dummy.matrix);
        bundle.pinHeads.setMatrixAt(idx, dummy.matrix);
      });

      // Needles
      [3.1, 3.85].forEach((nx, idx) => {
        dummy.position.set(nx, -1.25, 0);
        dummy.rotation.set(0.25, t * 0.6 + idx, -0.35 + idx * 0.5);
        dummy.scale.setScalar(0.72);
        dummy.updateMatrix();
        bundle.needles.setMatrixAt(idx, dummy.matrix);
      });

      bundle.threadBalls.instanceMatrix.needsUpdate = true;
      bundle.spoolCores.instanceMatrix.needsUpdate = true;
      bundle.spoolThreads.instanceMatrix.needsUpdate = true;
      bundle.buttons.instanceMatrix.needsUpdate = true;
      bundle.pinShafts.instanceMatrix.needsUpdate = true;
      bundle.pinHeads.instanceMatrix.needsUpdate = true;
      bundle.needles.instanceMatrix.needsUpdate = true;
      bundle.thimbles.instanceMatrix.needsUpdate = true;

      renderer.render(scene, camera);
    };

    animate();

    const onResize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", onResize);

    return () => {
      window.removeEventListener("resize", onResize);
      cancelAnimationFrame(rafId);
      bundle.dispose();
      renderer.dispose();
    };
  }, [tab]);

  // Step 2: Blouse silhouette sampling preview
  useEffect(() => {
    if (tab !== "silhouette") return;
    const canvas = silhouetteCanvasRef.current;
    if (!canvas) return;

    const width = window.innerWidth;
    const height = window.innerHeight;

    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(0, 0, 14);

    scene.add(new THREE.HemisphereLight(0xffffff, 0x3a2d1f, 0.95));
    const key = new THREE.DirectionalLight(0xffe9c4, 2.2);
    key.position.set(5, 7, 8);
    scene.add(key);
    const rim = new THREE.DirectionalLight(0xe8c77a, 1.2);
    rim.position.set(-6, 4, -5);
    scene.add(rim);

    // Compute world dimensions at z=0
    const vFov = THREE.MathUtils.degToRad(camera.fov);
    const worldH = 2 * Math.tan(vFov / 2) * camera.position.z;
    const worldW = worldH * camera.aspect;
    const isMobile = width < 768;

    const counts = {
      thread_ball: 20,
      spool: 18,
      button: 20,
      pin: 6,
      needle: 4,
      thimble: 2,
      total: 70,
    };
    const targets = sampleBlouseTargets(counts.total, worldW, worldH, isMobile);
    const bundle = createAtelierInstancedBundle(counts, false);
    scene.add(bundle.group);

    // Assign rich form palette colors & place instances at targets
    const palette = KFA_PALETTES.form;
    const dummy = new THREE.Object3D();
    let idx = 0;

    const placeGroup = (
      mesh: THREE.InstancedMesh,
      n: number,
      scaleRange: [number, number],
      colorize: boolean,
      secondaryMesh?: THREE.InstancedMesh
    ) => {
      for (let i = 0; i < n; i++) {
        const pt = targets[idx % targets.length];
        dummy.position.copy(pt);
        dummy.rotation.set(0.15, 0.1 * ((i % 3) - 1), (i % 5 - 2) * 0.18);
        const s = scaleRange[0] + ((i * 7) % 10) / 10 * (scaleRange[1] - scaleRange[0]);
        dummy.scale.setScalar(s);
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
        if (secondaryMesh) secondaryMesh.setMatrixAt(i, dummy.matrix);
        if (colorize) {
          mesh.setColorAt(i, palette[idx % palette.length]);
        }
        idx++;
      }
      mesh.instanceMatrix.needsUpdate = true;
      if (secondaryMesh) secondaryMesh.instanceMatrix.needsUpdate = true;
      if (colorize && mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    };

    placeGroup(bundle.threadBalls, counts.thread_ball, [0.28, 0.44], true);
    placeGroup(bundle.spoolThreads, counts.spool, [0.28, 0.38], true, bundle.spoolCores);
    placeGroup(bundle.buttons, counts.button, [0.22, 0.34], true);
    placeGroup(bundle.pinHeads, counts.pin, [0.28, 0.36], true, bundle.pinShafts);
    placeGroup(bundle.needles, counts.needle, [0.35, 0.45], false);
    placeGroup(bundle.thimbles, counts.thimble, [0.32, 0.40], false);

    let rafId = 0;
    const renderLoop = () => {
      rafId = requestAnimationFrame(renderLoop);
      renderer.render(scene, camera);
    };
    renderLoop();

    return () => {
      cancelAnimationFrame(rafId);
      bundle.dispose();
      renderer.dispose();
    };
  }, [tab]);

  return (
    <div
      className={`relative min-h-screen text-[#F4EFE6] ${
        tab === "physics" ? "overflow-x-clip" : "overflow-hidden"
      }`}
      style={{
        background:
          "radial-gradient(circle at 50% 45%, #22262D 0%, #1A1D22 70%, #14171A 100%)",
      }}
    >
      {/* Top Dev Controls */}
      <div className="fixed top-4 left-4 right-4 z-30 flex flex-wrap items-center justify-between gap-3 pointer-events-none">
        <div className="pointer-events-auto bg-[#1A1D22]/90 backdrop-blur-md border border-[#C9A24A]/30 px-4 py-2 rounded-sm flex items-center space-x-3">
          <span className="text-[11px] uppercase tracking-[0.25em] text-[#E8C77A] font-medium">
            KFA Atelier 3D Lab
          </span>
          <div className="flex items-center space-x-1.5">
            {(["objects", "silhouette", "physics"] as DevTab[]).map((t) => (
              <button
                key={t}
                type="button"
                data-testid={`atelier-tab-${t}`}
                onClick={() => setTab(t)}
                className={`px-3 py-1 text-xs uppercase tracking-wider rounded-sm transition-colors ${
                  tab === t
                    ? "bg-[#C9A24A] text-[#1A1D22] font-semibold"
                    : "text-[#F4EFE6]/70 hover:text-[#E8C77A]"
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        {tab === "physics" && (
          <div className="pointer-events-auto bg-[#1A1D22]/90 backdrop-blur-md border border-[#C9A24A]/30 px-3.5 py-2 rounded-sm font-mono text-[11px] text-[#E8C77A] flex items-center space-x-3">
            <span>p = {progress.toFixed(2)}</span>
            <span>|</span>
            <span>{stats.bodies} bodies</span>
            <span>|</span>
            <span>{stats.fps} fps</span>
          </div>
        )}
      </div>

      {tab === "objects" && (
        <>
          <canvas
            ref={canvasRef}
            aria-hidden="true"
            className="fixed inset-0 w-full h-full block"
          />
          <div className="relative z-10 pointer-events-none flex flex-col items-center justify-between min-h-screen py-20 px-6">
            <div className="text-center">
              <p className="text-xs uppercase tracking-[0.25em] text-[#E8C77A]">
                Step 1 — Procedural Tailoring Objects
              </p>
              <h1 className="font-serif text-3xl sm:text-4xl text-[#F4EFE6] mt-1">
                Thread Balls, Spools, Thimble, Buttons, Pins &amp; Needles
              </h1>
            </div>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-4 max-w-4xl w-full text-center text-[11px] uppercase tracking-widest text-[#B8B2A7]">
              <span>Thread Balls</span>
              <span>Thread Spools</span>
              <span>Thimble</span>
              <span>Buttons (4-Hole)</span>
              <span>Glass Pins</span>
              <span>Needles</span>
            </div>
          </div>
        </>
      )}

      {tab === "silhouette" && (
        <>
          <canvas
            ref={silhouetteCanvasRef}
            aria-hidden="true"
            className="fixed inset-0 w-full h-full block"
          />
          <div className="relative z-10 pointer-events-none flex flex-col items-center justify-between min-h-screen py-20 px-6">
            <div className="text-center">
              <p className="text-xs uppercase tracking-[0.25em] text-[#E8C77A]">
                Step 2 — Saree Blouse Silhouette Sampling
              </p>
              <h1 className="font-serif text-3xl sm:text-4xl text-[#F4EFE6] mt-1">
                Front-View Saree Blouse (70 Sampled Targets)
              </h1>
            </div>

            {/* Reference SVG Overlay (subtle gold guide) */}
            <svg
              viewBox="-1.1 -1.0 2.2 2.0"
              className="w-56 sm:w-72 h-auto opacity-35 pointer-events-none fixed bottom-6 right-6 border border-[#C9A24A]/30 rounded-sm bg-[#1A1D22]/80 p-3"
            >
              <path
                d={BLOUSE_OUTLINE_SVG_PATH}
                fill="rgba(201, 162, 74, 0.14)"
                stroke="#E8C77A"
                strokeWidth="0.025"
              />
              {BLOUSE_DART_PATHS.map((d, i) => (
                <path
                  key={i}
                  d={d}
                  fill="none"
                  stroke="#E8C77A"
                  strokeWidth="0.02"
                  strokeDasharray="0.04 0.03"
                />
              ))}
            </svg>
          </div>
        </>
      )}

      {tab === "physics" && (
        <div ref={storyZoneRef} className="relative">
          <AtelierScene
            progress={progress}
            isActive={isStoryInView}
            opacity={canvasOpacity}
            onStats={setStats}
          />

          {/* Section 1: Dummy Hero */}
          <section className="relative z-10 min-h-[100svh] flex flex-col items-center justify-center px-6 pointer-events-none">
            <div
              data-atelier-hero-clear
              className="pointer-events-auto text-center max-w-3xl p-6 rounded-sm"
            >
              <span className="text-xs uppercase tracking-[0.25em] text-[#E8C77A]">
                [ 01 — Atelier Field ]
              </span>
              <h1 className="font-serif text-4xl sm:text-6xl font-light text-[#F4EFE6] mt-3">
                Master the Art of{" "}
                <span className="italic text-[#E8C77A]">Saree Blouse Tailoring</span>
              </h1>
              <p className="mt-4 text-sm sm:text-base text-[#B8B2A7] max-w-xl mx-auto">
                Scroll down to watch the tailoring tools drop, assemble into a 3-dart saree blouse, and transition into the academy sections.
              </p>
            </div>
          </section>

          {/* Sections 2, 3, 4 */}
          <div className="relative z-10">
            <StorySections scrollTargetId="dummy-after" />
          </div>

          {/* Dummy After-Story Section */}
          <section
            id="dummy-after"
            className="relative z-20 min-h-[60vh] bg-[#F7F3EC] text-[#1F2329] flex flex-col items-center justify-center px-6 text-center"
          >
            <p className="text-xs uppercase tracking-[0.25em] text-[#8A6A1F]">
              After Story Zone (Canvas Faded Out &amp; Paused)
            </p>
            <h2 className="font-serif text-3xl mt-2">
              Existing Home Page Sections Continue Here
            </h2>
          </section>
        </div>
      )}
    </div>
  );
}
