"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { runtime } from "@/store/useStore";
import { CAMERA_KEYS, smooth } from "./timeline";

/** Pointer projected onto the plane through the origin facing the camera. */
export const mouseWorld = new THREE.Vector3(99, 99, 99);

/**
 * Runs before every other frame callback: damps the scroll stage, measures
 * pointer speed, projects the pointer into the world and flies the camera
 * along the keyframed path with a little pointer parallax.
 */
export function Director({ reducedMotion = false }: { reducedMotion?: boolean }) {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const size = useThree((s) => s.size);
  const prev = useRef({ x: 0, y: 0 });
  const tmp = useMemo(
    () => ({
      pos: new THREE.Vector3(),
      look: new THREE.Vector3(),
      curLook: new THREE.Vector3(),
      a: new THREE.Vector3(),
      b: new THREE.Vector3(),
      plane: new THREE.Plane(),
      ray: new THREE.Raycaster(),
      ndc: new THREE.Vector2(),
      normal: new THREE.Vector3(),
    }),
    [],
  );

  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, 1 / 20);
    runtime.sceneReady = true;

    // Stage — heavily damped so the choreography always glides.
    runtime.stage = THREE.MathUtils.damp(runtime.stage, runtime.stageTarget, reducedMotion ? 8 : 3.2, delta);
    if (Math.abs(runtime.stage - runtime.stageTarget) < 1e-4) runtime.stage = runtime.stageTarget;

    // Pointer speed (NDC units / s) → 0..1
    const p = runtime.pointer;
    const speed = Math.hypot(p.x - prev.current.x, p.y - prev.current.y) / Math.max(delta, 1e-3);
    prev.current.x = p.x;
    prev.current.y = p.y;
    runtime.pointerSpeed = THREE.MathUtils.damp(runtime.pointerSpeed, Math.min(1, speed / 6), 6, delta);

    // Camera path
    const s = Math.min(CAMERA_KEYS.length - 1, Math.max(0, runtime.stage));
    const i0 = Math.floor(s);
    const i1 = Math.min(i0 + 1, CAMERA_KEYS.length - 1);
    const f = smooth(0, 1, s - i0);
    const k0 = CAMERA_KEYS[i0];
    const k1 = CAMERA_KEYS[i1];

    // Portrait screens: pull back so formations fit the width.
    const aspect = size.width / Math.max(1, size.height);
    const fit = aspect < 1 ? 1 + Math.min(1, (1 - aspect) / 0.55) * 0.95 : 1;

    tmp.look.lerpVectors(tmp.a.fromArray(k0.l), tmp.b.fromArray(k1.l), f);
    tmp.pos.lerpVectors(tmp.a.fromArray(k0.p), tmp.b.fromArray(k1.p), f).sub(tmp.look).multiplyScalar(fit);
    // Sideways framing offsets only make sense on wide screens.
    if (aspect < 1) tmp.look.x *= 0.15;
    tmp.pos.add(tmp.look);
    const parallax = reducedMotion ? 0 : 1;
    tmp.pos.x += p.x * 0.28 * parallax;
    tmp.pos.y += p.y * 0.2 * parallax;
    // Slow drift so the frame never feels static.
    tmp.pos.x += Math.sin(state.clock.elapsedTime * 0.13) * 0.08 * parallax;
    tmp.pos.y += Math.cos(state.clock.elapsedTime * 0.11) * 0.06 * parallax;

    const lambda = reducedMotion ? 10 : 3.5;
    camera.position.x = THREE.MathUtils.damp(camera.position.x, tmp.pos.x, lambda, delta);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, tmp.pos.y, lambda, delta);
    camera.position.z = THREE.MathUtils.damp(camera.position.z, tmp.pos.z, lambda, delta);
    tmp.curLook.lerp(tmp.look, 1 - Math.exp(-lambda * delta));
    camera.lookAt(tmp.curLook);

    const fov = THREE.MathUtils.lerp(k0.fov, k1.fov, f) + Math.min(6, Math.abs(runtime.scrollVelocity) * 0.12);
    camera.fov = THREE.MathUtils.damp(camera.fov, fov, 4, delta);
    camera.updateProjectionMatrix();

    // Pointer → world (plane through origin, facing the camera)
    camera.getWorldDirection(tmp.normal);
    tmp.plane.setFromNormalAndCoplanarPoint(tmp.normal.negate(), tmp.a.set(0, 0, 0));
    tmp.ndc.set(p.x, p.y);
    tmp.ray.setFromCamera(tmp.ndc, camera);
    if (!tmp.ray.ray.intersectPlane(tmp.plane, mouseWorld)) mouseWorld.set(99, 99, 99);
  }, -1);

  return null;
}
