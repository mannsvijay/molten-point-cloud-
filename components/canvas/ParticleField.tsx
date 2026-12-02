"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useMemo } from "react";
import * as THREE from "three";
import { createFormations } from "@/lib/shapes";
import { runtime } from "@/store/useStore";
import { particleFragmentShader, particleVertexShader } from "./shaders/particleShaders";
import { orbDissolve } from "./timeline";
import { orbRotationAt } from "./TheFlux";
import { mouseWorld } from "./Director";

export function ParticleField({ count = 48000 }: { count?: number }) {
  const gl = useThree((s) => s.gl);

  const geometry = useMemo(() => {
    const f = createFormations(count);
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(f.sphere, 3));
    g.setAttribute("aNebula", new THREE.BufferAttribute(f.nebula, 3));
    g.setAttribute("aGalaxy", new THREE.BufferAttribute(f.galaxy, 3));
    g.setAttribute("aKnot", new THREE.BufferAttribute(f.knot, 3));
    g.setAttribute("aRing", new THREE.BufferAttribute(f.ring, 3));
    g.setAttribute("aRandom", new THREE.BufferAttribute(f.random, 4));
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 6);
    return g;
  }, [count]);

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: particleVertexShader,
        fragmentShader: particleFragmentShader,
        uniforms: {
          uTime: { value: 0 },
          uStage: { value: 0 },
          uDissolve: { value: 0 },
          uOrbRotation: { value: 0 },
          uPixelRatio: { value: 1 },
          uSize: { value: 21 },
          uMouse: { value: new THREE.Vector3(99, 99, 99) },
          uMouseStrength: { value: 0 },
          uTurb: { value: 0.02 },
          uAudio: { value: 0 },
          uKick: { value: 0 },
        },
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    [],
  );

  useFrame((state) => {
    const u = material.uniforms;
    const t = state.clock.elapsedTime;
    u.uTime.value = t;
    u.uStage.value = runtime.stage;
    u.uDissolve.value = orbDissolve(runtime.stage);
    u.uOrbRotation.value = orbRotationAt(t);
    u.uPixelRatio.value = gl.getPixelRatio();
    u.uMouse.value.copy(mouseWorld);
    u.uMouseStrength.value = 0.35 + runtime.pointerSpeed * 0.9;
    u.uTurb.value = 0.02 + runtime.pointerSpeed * 0.08 + Math.min(0.25, Math.abs(runtime.scrollVelocity) * 0.004) + runtime.audioLevel * 0.06;
    u.uAudio.value = runtime.audioLevel;
    u.uKick.value = runtime.audioKick;
  });

  return <points geometry={geometry} material={material} frustumCulled={false} />;
}
