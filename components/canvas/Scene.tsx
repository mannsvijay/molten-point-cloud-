"use client";

import { Canvas } from "@react-three/fiber";
import { PerformanceMonitor } from "@react-three/drei";
import { Suspense, useEffect, useState } from "react";
import * as THREE from "three";
import { Director } from "./Director";
import { TheFlux } from "./TheFlux";
import { ParticleField } from "./ParticleField";
import { Droplets } from "./Droplets";
import { Backdrop, Starfield, Studio } from "./Atmosphere";
import { PostProcessing } from "./PostProcessing";

type Quality = { tier: "high" | "low"; particles: number; detail: number; reducedMotion: boolean };

function detectQuality(): Quality {
  const coarse = window.matchMedia("(pointer: coarse)").matches;
  const small = window.innerWidth < 820;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const cores = navigator.hardwareConcurrency ?? 4;
  const low = coarse || small || cores <= 4;
  return {
    tier: low ? "low" : "high",
    particles: low ? 20000 : 52000,
    detail: low ? 28 : 56,
    reducedMotion,
  };
}

export function Scene() {
  const [quality, setQuality] = useState<Quality | null>(null);
  const [dpr, setDpr] = useState(1.5);

  useEffect(() => {
    const q = detectQuality();
    setQuality(q);
    setDpr(q.tier === "high" ? Math.min(1.75, window.devicePixelRatio) : Math.min(1.25, window.devicePixelRatio));
  }, []);

  if (!quality) return null;

  return (
    <Canvas
      dpr={dpr}
      camera={{ position: [0, 0, 4.6], fov: 40, near: 0.1, far: 200 }}
      gl={{
        antialias: false,
        alpha: false,
        stencil: false,
        powerPreference: "high-performance",
      }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.NoToneMapping;
        gl.setClearColor("#050506", 1);
      }}
      aria-hidden
    >
      <PerformanceMonitor
        onDecline={() => setDpr((d) => Math.max(0.85, d - 0.35))}
        onIncline={() => setDpr((d) => Math.min(quality.tier === "high" ? 1.75 : 1.25, d + 0.2))}
        flipflops={3}
      >
        <Director reducedMotion={quality.reducedMotion} />
        <Suspense fallback={null}>
          <Studio animated={quality.tier === "high" && !quality.reducedMotion} />
          <Backdrop />
          <Starfield count={quality.tier === "high" ? 2600 : 1200} />
          <TheFlux detail={quality.detail} />
          <Droplets chrome={quality.tier === "high" ? 22 : 12} sparks={quality.tier === "high" ? 14 : 8} />
          <ParticleField count={quality.particles} />
          <PostProcessing quality={quality.tier} />
        </Suspense>
      </PerformanceMonitor>
    </Canvas>
  );
}
