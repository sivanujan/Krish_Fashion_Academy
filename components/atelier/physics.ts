import * as THREE from "three";
import {
  AtelierObjectKind,
  KFA_PALETTES,
  ObjectCounts,
} from "./objects";

export interface PhysicsBody {
  index: number;
  kind: AtelierObjectKind;
  kindIndex: number; // index within its InstancedMesh
  radius: number; // bounding sphere radius for collisions
  baseScale: number; // visual scale factor
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  quat: THREE.Quaternion;
  angVel: THREE.Vector3;
  target: THREE.Vector3; // blouse silhouette target
  heroAnchor: THREE.Vector3; // elliptical cluster rest offset
  phase: number;
  stagger: number; // 0..1 for fly-into-lens stagger
  colorIndex: number;
}

export interface WorldBounds {
  halfW: number;
  halfH: number;
  floorY: number;
  ceilY: number;
  zMin: number;
  zMax: number;
  /** World-space repulsion box for the hero headline + CTA block */
  heroClearBox: {
    minX: number;
    maxX: number;
    minY: number;
    maxY: number;
  } | null;
}

export interface PointerState {
  active: boolean;
  down: boolean;
  worldPos: THREE.Vector3;
  speed: number; // normalized cursor speed
}

export function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

export interface ModeWeights {
  heroF: number;
  dropF: number;
  shapeF: number;
  flyF: number;
}

export function computeModeWeights(p: number): ModeWeights {
  const heroF = 1 - smoothstep(0.30, 0.80, p);
  const dropF = smoothstep(0.40, 0.95, p) * (1 - smoothstep(1.25, 1.75, p));
  const shapeF = smoothstep(1.40, 2.05, p) * (1 - smoothstep(2.55, 3.0, p));
  const flyF = smoothstep(2.70, 3.45, p);
  return { heroF, dropF, shapeF, flyF };
}

/**
 * Initializes all physics bodies with an offscreen scatter + inward velocity
 * so objects fly in smoothly on scene mount (no full-screen loader needed).
 */
export function createPhysicsBodies(
  counts: ObjectCounts,
  targets: THREE.Vector3[],
  worldW: number,
  worldH: number,
  isMobile: boolean
): PhysicsBody[] {
  const bodies: PhysicsBody[] = [];
  const scaleBoost = isMobile ? 1.15 : 1.0;

  let seed = 9182;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  const kinds: { kind: AtelierObjectKind; count: number }[] = [
    { kind: "thread_ball", count: counts.thread_ball },
    { kind: "spool", count: counts.spool },
    { kind: "button", count: counts.button },
    { kind: "pin", count: counts.pin },
    { kind: "needle", count: counts.needle },
    { kind: "thimble", count: counts.thimble },
  ];

  let globalIdx = 0;

  for (const entry of kinds) {
    for (let k = 0; k < entry.count; k++) {
      let radius = 0.4;
      let baseScale = 0.4;

      switch (entry.kind) {
        case "thread_ball":
          radius = (0.30 + rand() * 0.25) * scaleBoost;
          baseScale = radius;
          break;
        case "spool":
          radius = (0.32 + rand() * 0.12) * scaleBoost;
          baseScale = (0.34 + rand() * 0.12) * scaleBoost;
          break;
        case "button":
          radius = (0.20 + rand() * 0.12) * scaleBoost;
          baseScale = radius;
          break;
        case "pin":
          radius = 0.24 * scaleBoost;
          baseScale = (0.36 + rand() * 0.08) * scaleBoost;
          break;
        case "needle":
          radius = 0.22 * scaleBoost;
          baseScale = (0.42 + rand() * 0.08) * scaleBoost;
          break;
        case "thimble":
          radius = 0.34 * scaleBoost;
          baseScale = 0.42 * scaleBoost;
          break;
      }

      // Loose elliptical orbit around the viewport
      const angle = (globalIdx / Math.max(1, counts.total)) * Math.PI * 2 + (rand() - 0.5) * 0.4;
      const rx = worldW * (0.28 + rand() * 0.18);
      const ry = worldH * (0.24 + rand() * 0.18);
      const heroAnchor = new THREE.Vector3(
        Math.cos(angle) * rx,
        Math.sin(angle) * ry,
        (rand() - 0.5) * 3.0
      );

      // Fly-in from offscreen perimeter ("scatterFar" + inward velocity)
      const scatterAngle = angle + (rand() - 0.5) * 0.5;
      const scatterDist = Math.max(worldW, worldH) * (0.75 + rand() * 0.35);
      const startPos = new THREE.Vector3(
        Math.cos(scatterAngle) * scatterDist,
        Math.sin(scatterAngle) * scatterDist,
        -4 - rand() * 5
      );
      const inwardVel = heroAnchor.clone().sub(startPos).multiplyScalar(1.35);

      const quat = new THREE.Quaternion().setFromEuler(
        new THREE.Euler(rand() * Math.PI * 2, rand() * Math.PI * 2, rand() * Math.PI * 2)
      );

      bodies.push({
        index: globalIdx,
        kind: entry.kind,
        kindIndex: k,
        radius,
        baseScale,
        pos: startPos,
        vel: inwardVel,
        quat,
        angVel: new THREE.Vector3(
          (rand() - 0.5) * 1.4,
          (rand() - 0.5) * 1.4,
          (rand() - 0.5) * 1.4
        ),
        target: (targets[globalIdx % targets.length] || new THREE.Vector3()).clone(),
        heroAnchor,
        phase: rand() * Math.PI * 2,
        stagger: rand(),
        colorIndex: globalIdx % 5,
      });

      globalIdx++;
    }
  }

  return bodies;
}

const _tmpVec = new THREE.Vector3();
const _tmpVec2 = new THREE.Vector3();
const _tmpQuat = new THREE.Quaternion();
const _identityQuat = new THREE.Quaternion();
const _rollAxis = new THREE.Vector3();
const _tmpColor = new THREE.Color();

/**
 * Advances the simulation by dt seconds (clamped for tab-switch safety)
 * using 2 collision sub-steps and smoothstep mode blending.
 */
export function stepAtelierPhysics(
  bodies: PhysicsBody[],
  progress: number,
  time: number,
  dtRaw: number,
  bounds: WorldBounds,
  pointer: PointerState,
  cameraZ: number
): ModeWeights {
  const dt = Math.min(dtRaw, 0.033);
  const weights = computeModeWeights(progress);
  const { heroF, dropF, shapeF, flyF } = weights;

  const restitution = 0.30 + 0.35 * dropF;
  // Collisions mostly off in shape mode so the blouse silhouette stays crisp
  const collisionStrength = Math.max(0.12, 1 - 0.85 * shapeF) * (1 - flyF * 0.9);
  const subSteps = 2;
  const subDt = dt / subSteps;

  // 1. Apply mode forces & pointer repulsion
  for (let i = 0; i < bodies.length; i++) {
    const b = bodies[i];

    // A) Hero floating elliptical cluster + gentle sin/cos drift
    if (heroF > 0.01) {
      const driftX = Math.sin(time * 0.55 + b.phase) * 0.45;
      const driftY = Math.cos(time * 0.48 + b.phase * 1.3) * 0.4;
      const driftZ = Math.sin(time * 0.38 + b.phase * 0.7) * 0.35;

      _tmpVec.set(
        b.heroAnchor.x + driftX,
        b.heroAnchor.y + driftY,
        b.heroAnchor.z + driftZ
      );

      // Soft repulsion around the hero headline + CTA DOMRect so objects orbit around text
      if (bounds.heroClearBox) {
        const box = bounds.heroClearBox;
        const cx = (box.minX + box.maxX) * 0.5;
        const cy = (box.minY + box.maxY) * 0.5;
        const halfBoxW = (box.maxX - box.minX) * 0.5 + b.radius * 1.3;
        const halfBoxH = (box.maxY - box.minY) * 0.5 + b.radius * 1.3;
        const dx = b.pos.x - cx;
        const dy = b.pos.y - cy;
        if (Math.abs(dx) < halfBoxW && Math.abs(dy) < halfBoxH) {
          const pushX = (halfBoxW - Math.abs(dx)) * (dx >= 0 ? 1 : -1);
          const pushY = (halfBoxH - Math.abs(dy)) * (dy >= 0 ? 1 : -1);
          // Push out along the shorter axis
          if (Math.abs(pushX) < Math.abs(pushY)) {
            b.vel.x += pushX * 14 * heroF * dt;
          } else {
            b.vel.y += pushY * 14 * heroF * dt;
          }
          // Also push slightly behind text plane in Z
          if (b.pos.z > -1.2) {
            b.vel.z -= 5 * heroF * dt;
          }
        }
      }

      const spring = 3.2 * heroF;
      b.vel.x += (_tmpVec.x - b.pos.x) * spring * dt;
      b.vel.y += (_tmpVec.y - b.pos.y) * spring * dt;
      b.vel.z += (_tmpVec.z - b.pos.z) * spring * dt;
    }

    // B) Drop mode: gravity pulls objects down to bounce on the floor
    if (dropF > 0.01) {
      b.vel.y -= 20.0 * dropF * dt;
    }

    // C) Shape mode: spring strongly to saree blouse silhouette targets
    if (shapeF > 0.01) {
      const spring = 14.5 * shapeF;
      const microFloat = Math.sin(time * 1.1 + b.phase) * 0.035;
      b.vel.x += (b.target.x - b.pos.x) * spring * dt;
      b.vel.y += (b.target.y + microFloat - b.pos.y) * spring * dt;
      b.vel.z += (b.target.z - b.pos.z) * spring * dt;
    }

    // D) Fly-into-lens mode: accelerate toward & past camera with staggered timing
    if (flyF > 0.01) {
      const localFly = Math.max(0, (flyF - b.stagger * 0.38) / 0.62);
      if (localFly > 0) {
        const accel = 42.0 * localFly;
        b.vel.z += accel * dt;
        // Slight outward radial spread as they rush past the lens
        b.vel.x += b.pos.x * 1.4 * localFly * dt;
        b.vel.y += b.pos.y * 1.4 * localFly * dt;
      }
    }

    // E) Cursor / Touch repulsion everywhere
    if (pointer.active) {
      _tmpVec.subVectors(b.pos, pointer.worldPos);
      _tmpVec.z *= 0.35; // generous Z tolerance
      const dist = _tmpVec.length();
      const repulseRadius = 4.0;
      if (dist < repulseRadius && dist > 0.001) {
        const falloff = 1 - dist / repulseRadius;
        const momentumBoost = 1 + Math.min(pointer.speed, 1.5) * 3.2;
        const downBoost = pointer.down ? 2.2 : 1.0;
        const force = 0.05 * 60 * falloff * momentumBoost * downBoost;
        _tmpVec.normalize();
        b.vel.addScaledVector(_tmpVec, force * dt * 10);
        // Add collision-like spin impulse on cursor swipe
        b.angVel.x += (_tmpVec.y * 0.6) * dt * 12;
        b.angVel.y += (-_tmpVec.x * 0.6) * dt * 12;
      }
    }

    // Damping (stronger during shape assembly for crisp settling)
    const damping = Math.pow(shapeF > 0.3 ? 0.88 : 0.965, dt * 60);
    b.vel.multiplyScalar(damping);
  }

  // 2. Sub-stepped integration + walls/floor + pairwise collisions
  for (let step = 0; step < subSteps; step++) {
    // Integrate positions
    for (let i = 0; i < bodies.length; i++) {
      const b = bodies[i];
      b.pos.addScaledVector(b.vel, subDt);

      // Walls & floor (skip front Z/bounds during fly-into-lens)
      if (flyF < 0.2) {
        const minX = -bounds.halfW + b.radius;
        const maxX = bounds.halfW - b.radius;
        if (b.pos.x < minX) {
          b.pos.x = minX;
          b.vel.x = Math.abs(b.vel.x) * restitution;
        } else if (b.pos.x > maxX) {
          b.pos.x = maxX;
          b.vel.x = -Math.abs(b.vel.x) * restitution;
        }

        const minY = bounds.floorY + b.radius;
        const maxY = bounds.ceilY - b.radius;
        if (b.pos.y < minY) {
          b.pos.y = minY;
          if (b.vel.y < 0) {
            b.vel.y = -b.vel.y * restitution;
            // Rolling / flipping impulse on floor impact
            b.angVel.z -= b.vel.x * 0.35;
            b.angVel.x += b.vel.z * 0.35;
          }
        } else if (b.pos.y > maxY) {
          b.pos.y = maxY;
          b.vel.y = -Math.abs(b.vel.y) * restitution;
        }

        if (b.pos.z < bounds.zMin) {
          b.pos.z = bounds.zMin;
          b.vel.z = Math.abs(b.vel.z) * restitution;
        } else if (b.pos.z > bounds.zMax) {
          b.pos.z = bounds.zMax;
          b.vel.z = -Math.abs(b.vel.z) * restitution;
        }
      }
    }

    // Pairwise sphere collisions
    if (collisionStrength > 0.05) {
      for (let i = 0; i < bodies.length; i++) {
        const a = bodies[i];
        for (let j = i + 1; j < bodies.length; j++) {
          const b = bodies[j];
          _tmpVec.subVectors(b.pos, a.pos);
          const minDist = a.radius + b.radius;
          const distSq = _tmpVec.lengthSq();
          if (distSq < minDist * minDist && distSq > 1e-6) {
            const dist = Math.sqrt(distSq);
            const overlap = (minDist - dist) * 0.5 * collisionStrength;
            _tmpVec.divideScalar(dist); // normal

            a.pos.addScaledVector(_tmpVec, -overlap);
            b.pos.addScaledVector(_tmpVec, overlap);

            // Relative velocity along normal
            _tmpVec2.subVectors(b.vel, a.vel);
            const relVel = _tmpVec2.dot(_tmpVec);
            if (relVel < 0) {
              const jImpulse = -(1 + restitution) * relVel * 0.5 * collisionStrength;
              a.vel.addScaledVector(_tmpVec, -jImpulse);
              b.vel.addScaledVector(_tmpVec, jImpulse);

              // Spin from tangential collision
              a.angVel.x += _tmpVec.y * jImpulse * 0.4;
              b.angVel.y -= _tmpVec.x * jImpulse * 0.4;
            }
          }
        }
      }
    }
  }

  // 3. Rotation updates (rolling for thread balls, angular damping + shape-mode camera alignment)
  for (let i = 0; i < bodies.length; i++) {
    const b = bodies[i];

    if (b.kind === "thread_ball") {
      // Roll smoothly from translational velocity
      _rollAxis.set(-b.vel.y, b.vel.x, 0);
      const speed = _rollAxis.length();
      if (speed > 0.002) {
        _rollAxis.normalize();
        _tmpQuat.setFromAxisAngle(_rollAxis, (speed * dt) / Math.max(0.15, b.radius));
        b.quat.premultiply(_tmpQuat).normalize();
      }
    } else {
      // Spools, buttons, needles, pins, thimbles tumble with damping
      const angSpeed = b.angVel.length();
      if (angSpeed > 0.001) {
        _rollAxis.copy(b.angVel).divideScalar(angSpeed);
        _tmpQuat.setFromAxisAngle(_rollAxis, angSpeed * dt);
        b.quat.premultiply(_tmpQuat).normalize();
      }
      b.angVel.multiplyScalar(Math.pow(0.96, dt * 60));

      // In shape mode, slerp orientation cleanly toward facing the camera
      if (shapeF > 0.05) {
        b.quat.slerp(_identityQuat, Math.min(1, shapeF * dt * 4.5));
      }
    }

    // Slight gentle tumble in hero mode if nearly stationary
    if (heroF > 0.3 && b.angVel.lengthSq() < 0.08) {
      b.angVel.x += Math.sin(time + b.phase) * 0.15 * dt;
      b.angVel.y += Math.cos(time * 0.8 + b.phase) * 0.15 * dt;
    }

    // Clamp fly-away scale near lens so it fades out cleanly
    if (b.pos.z > cameraZ - 0.5) {
      b.pos.z = cameraZ + 2;
    }
  }

  return weights;
}

/**
 * Computes morphed KFA palette color for a given scroll progress `p`.
 */
export function getMorphedObjectColor(
  colorIndex: number,
  weights: ModeWeights,
  outColor: THREE.Color
): THREE.Color {
  const cHero = KFA_PALETTES.hero[colorIndex % KFA_PALETTES.hero.length];
  const cDrop = KFA_PALETTES.drop[colorIndex % KFA_PALETTES.drop.length];
  const cForm = KFA_PALETTES.form[colorIndex % KFA_PALETTES.form.length];

  const wHero = Math.max(0.01, weights.heroF);
  const wDrop = Math.max(0, weights.dropF);
  const wForm = Math.max(0, weights.shapeF + weights.flyF);
  const sum = wHero + wDrop + wForm;

  outColor.setRGB(
    (cHero.r * wHero + cDrop.r * wDrop + cForm.r * wForm) / sum,
    (cHero.g * wHero + cDrop.g * wDrop + cForm.g * wForm) / sum,
    (cHero.b * wHero + cDrop.b * wDrop + cForm.b * wForm) / sum
  );
  return outColor;
}

export function getBackgroundGradientForProgress(p: number): string {
  // charcoal (#1A1D22 -> #22262D) -> deep plum (#241820 -> #2E1A26) -> maroon-charcoal (#26161C -> #1A1D22)
  if (p < 0.85) {
    return "radial-gradient(circle at 50% 45%, #22262D 0%, #1A1D22 72%, #14171A 100%)";
  }
  if (p < 1.85) {
    return "radial-gradient(circle at 50% 45%, #2E1A26 0%, #241820 70%, #161318 100%)";
  }
  return "radial-gradient(circle at 50% 45%, #26161C 0%, #1A1D22 75%, #14171A 100%)";
}

export { _tmpColor };
