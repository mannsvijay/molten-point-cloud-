"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { runtime } from "@/store/useStore";
import { dropletPresence } from "./timeline";
import { mouseWorld } from "./Director";

const UP = new THREE.Vector3(0, 1, 0);

type Orbit = {
  radius: number;
  speed: number;
  phase: number;
  tilt: THREE.Quaternion;
  size: number;
  offset: THREE.Vector3;
  vel: THREE.Vector3;
};

function makeOrbits(n: number, seed: number, rMin: number, rMax: number, sMin: number, sMax: number) {
  let a = seed;
  const rand = () => {
    a = (a * 16807) % 2147483647;
    return (a - 1) / 2147483646;
  };
  return Array.from({ length: n }, (): Orbit => {
    const e = new THREE.Euler(rand() * Math.PI, rand() * Math.PI, rand() * 0.6);
    return {
      radius: rMin + rand() * (rMax - rMin),
      speed: (0.12 + rand() * 0.35) * (rand() > 0.5 ? 1 : -1),
      phase: rand() * Math.PI * 2,
      tilt: new THREE.Quaternion().setFromEuler(e),
      size: sMin + Math.pow(rand(), 2) * (sMax - sMin),
      offset: new THREE.Vector3(),
      vel: new THREE.Vector3(),
    };
  });
}

/**
 * Satellites of liquid metal and sulphur sparks orbiting the orb.
 * A tiny spring simulation lets the cursor bat them out of orbit; they
 * glide back on their own. They retreat into the orb as it burns away.
 */
export function Droplets({ chrome = 22, sparks = 14 }: { chrome?: number; sparks?: number }) {
  const chromeRef = useRef<THREE.InstancedMesh>(null);
  const sparkRef = useRef<THREE.InstancedMesh>(null);

  const chromeOrbits = useMemo(() => makeOrbits(chrome, 11, 1.45, 2.35, 0.035, 0.12), [chrome]);
  const sparkOrbits = useMemo(() => makeOrbits(sparks, 29, 1.3, 2.6, 0.012, 0.026), [sparks]);

  const geo = useMemo(() => new THREE.SphereGeometry(1, 32, 32), []);
  const chromeMat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: "#e7e8ee",
        metalness: 1,
        roughness: 0.05,
        clearcoat: 1,
        iridescence: 1,
        iridescenceIOR: 1.4,
        envMapIntensity: 1.8,
      }),
    [],
  );
  const sparkMat = useMemo(
    () => new THREE.MeshBasicMaterial({ color: new THREE.Color(0.894, 1, 0).multiplyScalar(6), toneMapped: false }),
    [],
  );

  const tmp = useMemo(
    () => ({ m: new THREE.Matrix4(), p: new THREE.Vector3(), q: new THREE.Quaternion(), s: new THREE.Vector3(), d: new THREE.Vector3() }),
    [],
  );

  const step = (mesh: THREE.InstancedMesh | null, orbits: Orbit[], t: number, dt: number, presence: number) => {
    if (!mesh) return;
    mesh.visible = presence > 0.002;
    if (!mesh.visible) return;
    orbits.forEach((o, i) => {
      const ang = o.phase + t * o.speed;
      const r = o.radius * (0.55 + 0.45 * presence) + runtime.audioKick * 0.08;
      tmp.p.set(Math.cos(ang) * r, Math.sin(ang * 2.0) * 0.08, Math.sin(ang) * r).applyQuaternion(o.tilt);

      // Spring back to orbit + cursor repulsion
      const world = tmp.d.copy(tmp.p).add(o.offset);
      const dx = world.sub(mouseWorld);
      const dist = dx.length();
      if (dist < 0.9) {
        const force = (1 - dist / 0.9) * (14 + runtime.pointerSpeed * 40);
        o.vel.addScaledVector(dx.normalize(), force * dt);
      }
      o.vel.addScaledVector(o.offset, -18 * dt);
      o.vel.multiplyScalar(Math.exp(-4.5 * dt));
      o.offset.addScaledVector(o.vel, dt);

      tmp.p.add(o.offset);
      const sc = o.size * presence * (1 + Math.min(0.6, o.vel.length() * 0.08));
      // Stretch along velocity for a liquid feel
      tmp.q.setFromUnitVectors(UP, o.vel.lengthSq() > 1e-6 ? tmp.d.copy(o.vel).normalize() : UP);
      const stretch = 1 + Math.min(1.2, o.vel.length() * 0.25);
      tmp.s.set(sc / Math.sqrt(stretch), sc * stretch, sc / Math.sqrt(stretch));
      tmp.m.compose(tmp.p, tmp.q, tmp.s);
      mesh.setMatrixAt(i, tmp.m);
    });
    mesh.instanceMatrix.needsUpdate = true;
  };

  useFrame((state, rawDelta) => {
    const dt = Math.min(rawDelta, 1 / 30);
    const t = state.clock.elapsedTime;
    const presence = dropletPresence(runtime.stage);
    step(chromeRef.current, chromeOrbits, t, dt, presence);
    step(sparkRef.current, sparkOrbits, t * 1.3, dt, presence);
  });

  return (
    <>
      <instancedMesh ref={chromeRef} args={[geo, chromeMat, chrome]} frustumCulled={false} />
      <instancedMesh ref={sparkRef} args={[geo, sparkMat, sparks]} frustumCulled={false} />
    </>
  );
}
