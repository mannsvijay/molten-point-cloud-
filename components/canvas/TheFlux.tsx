"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { simplexNoise } from "./shaders/noise";
import { runtime } from "@/store/useStore";
import { orbDissolve, smooth } from "./timeline";

/**
 * The Flux — a liquid-chrome orb.
 *
 * Built on MeshPhysicalMaterial (real PBR reflections, clearcoat, thin-film
 * iridescence) with an injected vertex stage that warps the sphere with
 * domain-warped simplex noise and reaches toward the cursor. Normals are
 * re-derived analytically so the reflections follow the molten surface.
 *
 * As the page scrolls, the fragment stage burns the surface away along
 * `dissolveField`, leaving a white-hot rim and a glowing molten interior.
 */

const ORB_ROTATION_SPEED = 0.07;

export function TheFlux({ detail = 64 }: { detail?: number }) {
  const meshRef = useRef<THREE.Mesh>(null);
  const mouseStrength = useRef(0);
  const tmp = useMemo(
    () => ({
      ray: new THREE.Ray(),
      sphere: new THREE.Sphere(new THREE.Vector3(), 1.05),
      hit: new THREE.Vector3(),
      dir: new THREE.Vector3(),
      inv: new THREE.Quaternion(),
      ndc: new THREE.Vector3(),
    }),
    [],
  );

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uAmp: { value: 0.09 },
      uDissolve: { value: 0 },
      uMouseDir: { value: new THREE.Vector3(0, 0, 1) },
      uMouseStrength: { value: 0 },
      uAudio: { value: 0 },
      uKick: { value: 0 },
    }),
    [],
  );

  const geometry = useMemo(() => new THREE.IcosahedronGeometry(1, detail), [detail]);

  const material = useMemo(() => {
    const m = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color("#eceef4"),
      metalness: 1,
      roughness: 0.13,
      clearcoat: 0.7,
      clearcoatRoughness: 0.12,
      iridescence: 0.45,
      iridescenceIOR: 1.35,
      iridescenceThicknessRange: [120, 420],
      envMapIntensity: 2.4,
      side: THREE.DoubleSide,
    });

    m.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, uniforms);

      const header = /* glsl */ `
        uniform float uTime;
        uniform float uAmp;
        uniform float uDissolve;
        uniform vec3 uMouseDir;
        uniform float uMouseStrength;
        uniform float uAudio;
        uniform float uKick;
        varying vec3 vFluxDir;
        ${simplexNoise}
      `;

      shader.vertexShader = shader.vertexShader
        .replace(
          "#include <common>",
          /* glsl */ `#include <common>
          ${header}
          float fluxHeight(vec3 dir) {
            float t = uTime * 0.3;
            vec3 q = dir * 1.2 + vec3(t * 0.7, t * 0.45, -t * 0.5);
            vec3 w = vec3(
              snoise(q),
              snoise(q + vec3(5.2, 1.3, 2.8)),
              snoise(q + vec3(9.1, 4.7, 7.3))
            );
            float h = snoise(dir * 1.2 + w * 0.55 + vec3(0.0, t, 0.0)) * uAmp;
            h += snoise(dir * 3.4 + w * 0.4 - t) * uAmp * 0.08;

            // The metal reaches for the cursor, with fine capillary ripples.
            float md = 1.0 - dot(dir, uMouseDir);
            float pull = exp(-md * 7.5) * uMouseStrength;
            h += pull * 0.2;
            h += pull * sin(md * 42.0 - uTime * 7.0) * 0.01;

            // Audio reactive swell.
            h += (uAudio * 0.07 + uKick * 0.07) * snoise(dir * 3.2 + vec3(t * 5.0));
            return h;
          }
          vec3 fluxDisplace(vec3 dir) { return dir * (1.0 + fluxHeight(dir)); }
          `,
        )
        .replace(
          "#include <beginnormal_vertex>",
          /* glsl */ `
          vec3 fxDir = normalize(position);
          vec3 fxUp = abs(fxDir.y) > 0.99 ? vec3(1.0, 0.0, 0.0) : vec3(0.0, 1.0, 0.0);
          vec3 fxT = normalize(cross(fxDir, fxUp));
          vec3 fxB = normalize(cross(fxDir, fxT));
          const float fxE = 0.01;
          vec3 fxP0 = fluxDisplace(fxDir);
          vec3 fxPA = fluxDisplace(normalize(fxDir + fxT * fxE));
          vec3 fxPB = fluxDisplace(normalize(fxDir + fxB * fxE));
          vec3 objectNormal = normalize(cross(fxPA - fxP0, fxPB - fxP0));
          vFluxDir = fxDir;
          `,
        )
        .replace("#include <begin_vertex>", "vec3 transformed = fxP0;");

      shader.fragmentShader = shader.fragmentShader
        .replace("#include <common>", `#include <common>\n${header}`)
        .replace(
          "#include <clipping_planes_fragment>",
          /* glsl */ `#include <clipping_planes_fragment>
          float fxField = dissolveField(normalize(vFluxDir));
          float fxThr = dissolveThreshold(uDissolve);
          if (fxField < fxThr) discard;
          float fxEdge = (1.0 - smoothstep(0.0, 0.09, fxField - fxThr)) * step(0.001, uDissolve);
          `,
        )
        .replace(
          "#include <emissivemap_fragment>",
          /* glsl */ `#include <emissivemap_fragment>
          {
            // Burning rim: white-hot at the very edge, cooling to safety orange.
            vec3 hot = mix(vec3(1.0, 0.22, 0.03), vec3(1.0, 0.96, 0.35), pow(fxEdge, 3.0));
            totalEmissiveRadiance += hot * fxEdge * 7.0;

            // Sulphur rim light so the silhouette always reads on black.
            float rim = pow(1.0 - abs(dot(normal, normalize(vViewPosition))), 3.5);
            totalEmissiveRadiance += vec3(0.894, 1.0, 0.0) * pow(rim, 2.0) * 0.08;

            // Molten core visible through the burned holes.
            if (!gl_FrontFacing) {
              float swirl = snoise(vFluxDir * 3.0 + vec3(uTime * 0.6)) * 0.5 + 0.5;
              vec3 core = mix(vec3(1.0, 0.18, 0.02), vec3(1.0, 0.65, 0.08), swirl);
              diffuseColor.rgb *= 0.05;
              totalEmissiveRadiance += core * (1.4 + uKick * 1.5) * smoothstep(0.0, 0.08, uDissolve);
            }
          }
          `,
        );
    };
    m.customProgramCacheKey = () => "flux-orb-v2";
    return m;
  }, [uniforms]);

  useFrame((state, delta) => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const t = state.clock.elapsedTime;
    const s = runtime.stage;
    const dissolve = orbDissolve(s);

    uniforms.uTime.value = t;
    uniforms.uDissolve.value = dissolve;
    uniforms.uAmp.value = 0.05 + runtime.pointerSpeed * 0.07 + Math.abs(runtime.scrollVelocity) * 0.002;
    uniforms.uAudio.value = runtime.audioLevel;
    uniforms.uKick.value = runtime.audioKick;

    mesh.rotation.y = t * ORB_ROTATION_SPEED;
    mesh.visible = dissolve < 0.999;
    const breathe = 1 + Math.sin(t * 0.8) * 0.01 + runtime.audioKick * 0.035;
    mesh.scale.setScalar(breathe);

    // Pointer → direction on the orb (object space), with proximity falloff.
    tmp.ndc.set(runtime.pointer.x, runtime.pointer.y, 0.5).unproject(state.camera);
    tmp.ray.origin.copy(state.camera.position);
    tmp.ray.direction.copy(tmp.ndc).sub(state.camera.position).normalize();
    let target = 0;
    if (tmp.ray.intersectSphere(tmp.sphere, tmp.hit)) {
      tmp.dir.copy(tmp.hit).normalize();
      target = 1;
    } else {
      // Closest approach: still lean toward the pointer, just more gently.
      tmp.ray.closestPointToPoint(tmp.sphere.center, tmp.hit);
      const dist = tmp.hit.length();
      tmp.dir.copy(tmp.hit).normalize();
      target = 1 - smooth(1.05, 2.0, dist);
    }
    tmp.inv.copy(mesh.quaternion).invert();
    tmp.dir.applyQuaternion(tmp.inv);
    uniforms.uMouseDir.value.lerp(tmp.dir, 1 - Math.exp(-delta * 10)).normalize();
    mouseStrength.current = THREE.MathUtils.damp(mouseStrength.current, target, 4, delta);
    uniforms.uMouseStrength.value = mouseStrength.current;
  });

  return <mesh ref={meshRef} geometry={geometry} material={material} />;
}

/** Rotation used by the orb so the particle shell can line up with it. */
export function orbRotationAt(time: number) {
  return time * ORB_ROTATION_SPEED;
}
