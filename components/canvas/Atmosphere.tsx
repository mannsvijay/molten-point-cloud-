"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { runtime } from "@/store/useStore";
import { BACKDROP_TINTS, smooth } from "./timeline";
import { simplexNoise } from "./shaders/noise";

/* -------------------------------------------------------------------------- */
/*  Studio — procedural light-box the chrome reflects. No HDR download.       */
/* -------------------------------------------------------------------------- */

export function Studio({ animated = true }: { animated?: boolean }) {
  const group = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (!group.current) return;
    const t = state.clock.elapsedTime;
    group.current.rotation.y = t * 0.12 + runtime.pointer.x * 0.5;
    group.current.rotation.x = Math.sin(t * 0.07) * 0.2 - runtime.pointer.y * 0.25;
  });

  return (
    <Environment resolution={256} frames={animated ? Infinity : 1} background={false}>
      <color attach="background" args={["#0c0c10"]} />
      <group ref={group}>
        {/* Long white strip lights — the classic chrome highlights */}
        <Lightformer form="rect" intensity={6} color="#ffffff" position={[0, 3.5, -5]} scale={[14, 1.1, 1]} />
        <Lightformer form="rect" intensity={3} color="#ffffff" position={[0, -2.2, -5]} scale={[14, 0.5, 1]} />
        <Lightformer form="rect" intensity={2.4} color="#ffffff" position={[-5, 0.5, -2]} rotation-y={Math.PI / 2} scale={[8, 0.35, 1]} />
        <Lightformer form="rect" intensity={2.4} color="#ffffff" position={[5, -0.5, -2]} rotation-y={-Math.PI / 2} scale={[8, 0.35, 1]} />
        {/* Sulphur & safety accents */}
        <Lightformer form="rect" intensity={3.2} color="#E4FF00" position={[-3, -3, 3]} rotation-x={-Math.PI / 4} scale={[6, 1.2, 1]} />
        <Lightformer form="rect" intensity={4} color="#FF5F1F" position={[4, 2, 4]} rotation-y={-Math.PI / 4} scale={[3, 3, 1]} />
        <Lightformer form="ring" intensity={3} color="#ffffff" position={[0, 0, 6]} scale={2.2} />
        {/* Large soft fill behind the camera: gives the chrome a body, not just sparkles */}
        <Lightformer form="rect" intensity={0.9} color="#d9dbe6" position={[0, 1, 9]} scale={[16, 10, 1]} />
        <Lightformer form="rect" intensity={0.5} color="#6f6a9a" position={[0, -8, 2]} rotation-x={Math.PI / 2} scale={[20, 20, 1]} />
        <Lightformer form="circle" intensity={1.6} color="#8f86ff" position={[0, -6, 0]} rotation-x={Math.PI / 2} scale={4} />
      </group>
    </Environment>
  );
}

/* -------------------------------------------------------------------------- */
/*  Backdrop — a dark dome with drifting coloured haze that follows stages.   */
/* -------------------------------------------------------------------------- */

export function Backdrop() {
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uTint: { value: new THREE.Color(...BACKDROP_TINTS[0]) },
      uEnergy: { value: 0 },
    }),
    [],
  );
  const target = useMemo(() => new THREE.Color(), []);

  useFrame((state, delta) => {
    uniforms.uTime.value = state.clock.elapsedTime;
    const s = Math.min(BACKDROP_TINTS.length - 1, Math.max(0, runtime.stage));
    const i0 = Math.floor(s);
    const i1 = Math.min(i0 + 1, BACKDROP_TINTS.length - 1);
    const f = smooth(0, 1, s - i0);
    target.setRGB(...BACKDROP_TINTS[i0]).lerp(new THREE.Color(...BACKDROP_TINTS[i1]), f);
    uniforms.uTint.value.lerp(target, 1 - Math.exp(-delta * 3));
    uniforms.uEnergy.value = THREE.MathUtils.damp(uniforms.uEnergy.value, runtime.audioLevel + runtime.pointerSpeed * 0.5, 4, delta);
  });

  return (
    <mesh scale={60} renderOrder={-10}>
      <sphereGeometry args={[1, 48, 32]} />
      <shaderMaterial
        side={THREE.BackSide}
        depthWrite={false}
        uniforms={uniforms}
        vertexShader={/* glsl */ `
          varying vec3 vDir;
          void main() {
            vDir = normalize(position);
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `}
        fragmentShader={/* glsl */ `
          uniform float uTime;
          uniform vec3 uTint;
          uniform float uEnergy;
          varying vec3 vDir;
          ${simplexNoise}
          void main() {
            vec3 d = normalize(vDir);
            vec3 col = vec3(0.0025, 0.0025, 0.0032);
            float haze = snoise(d * 1.6 + vec3(uTime * 0.02, uTime * 0.015, 0.0)) * 0.5 + 0.5;
            float band = pow(max(0.0, 1.0 - abs(d.y + 0.15) * 2.2), 3.0);
            col += uTint * haze * haze * band * (0.008 + uEnergy * 0.01);
            col += vec3(1.0, 0.37, 0.12) * pow(max(0.0, -d.y), 4.0) * 0.008;
            col += uTint * pow(max(0.0, dot(d, normalize(vec3(-0.5, 0.45, -1.0)))), 10.0) * 0.012;
            gl_FragColor = vec4(col, 1.0);
          }
        `}
      />
    </mesh>
  );
}

/* -------------------------------------------------------------------------- */
/*  Starfield — distant dust for depth and parallax.                          */
/* -------------------------------------------------------------------------- */

export function Starfield({ count = 2600 }: { count?: number }) {
  const gl = useThree((s) => s.gl);
  const ref = useRef<THREE.Points>(null);
  const { geometry, material } = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const rnd = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      const u = Math.random() * 2 - 1;
      const th = Math.random() * Math.PI * 2;
      const r = 12 + Math.random() * 30;
      const s = Math.sqrt(1 - u * u);
      pos[i * 3] = s * Math.cos(th) * r;
      pos[i * 3 + 1] = u * r;
      pos[i * 3 + 2] = s * Math.sin(th) * r;
      rnd[i] = Math.random();
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("aRnd", new THREE.BufferAttribute(rnd, 1));
    const m = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: { uTime: { value: 0 }, uPR: { value: 1 } },
      vertexShader: /* glsl */ `
        uniform float uTime; uniform float uPR;
        attribute float aRnd;
        varying float vA; varying vec3 vC;
        void main() {
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          gl_Position = projectionMatrix * mv;
          float tw = 0.5 + 0.5 * sin(uTime * (0.6 + aRnd * 2.0) + aRnd * 50.0);
          vA = (0.25 + 0.75 * tw) * (0.35 + aRnd * 0.65);
          vC = aRnd > 0.85 ? vec3(0.894, 1.0, 0.0) : (aRnd > 0.75 ? vec3(1.0, 0.45, 0.2) : vec3(0.85, 0.88, 1.0));
          gl_PointSize = (1.0 + pow(aRnd, 6.0) * 2.5) * uPR;
        }
      `,
      fragmentShader: /* glsl */ `
        varying float vA; varying vec3 vC;
        void main() {
          float d = length(gl_PointCoord - 0.5);
          if (d > 0.5) discard;
          gl_FragColor = vec4(vC, vA * smoothstep(0.5, 0.0, d));
        }
      `,
    });
    return { geometry: g, material: m };
  }, [count]);

  useFrame((state) => {
    material.uniforms.uTime.value = state.clock.elapsedTime;
    material.uniforms.uPR.value = gl.getPixelRatio();
    if (ref.current) {
      ref.current.rotation.y = state.clock.elapsedTime * 0.006 + runtime.stage * 0.25;
      ref.current.rotation.x = runtime.stage * 0.06;
    }
  });

  return <points ref={ref} geometry={geometry} material={material} frustumCulled={false} />;
}
