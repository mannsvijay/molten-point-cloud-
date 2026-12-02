"use client";

import { useFrame } from "@react-three/fiber";
import {
  Bloom,
  ChromaticAberration,
  EffectComposer,
  Noise,
  ToneMapping,
  Vignette,
} from "@react-three/postprocessing";
import { BlendFunction, ToneMappingMode } from "postprocessing";
import { useMemo } from "react";
import * as THREE from "three";
import { runtime } from "@/store/useStore";

/**
 * Bloom for the burning rim and particles, chromatic aberration that tears
 * the image apart with pointer / scroll velocity, film grain and vignette.
 */
export function PostProcessing({ quality = "high" }: { quality?: "high" | "low" }) {
  const offset = useMemo(() => new THREE.Vector2(0.0006, 0.0006), []);
  const drive = useMemo(() => ({ v: 0 }), []);

  useFrame((_, delta) => {
    const target = Math.min(0.7, runtime.pointerSpeed * 0.9 + Math.abs(runtime.scrollVelocity) * 0.012 + runtime.audioKick * 0.25);
    drive.v = THREE.MathUtils.damp(drive.v, target, 6, delta);
    const k = 0.0002 + drive.v * 0.006;
    offset.set(k, k * 0.6);
  });

  return (
    <EffectComposer multisampling={quality === "high" ? 4 : 0} enableNormalPass={false}>
      <Bloom
        mipmapBlur
        intensity={quality === "high" ? 1.15 : 0.9}
        luminanceThreshold={0.62}
        luminanceSmoothing={0.25}
        radius={0.78}
      />
      <ChromaticAberration
        blendFunction={BlendFunction.NORMAL}
        offset={offset}
        radialModulation
        modulationOffset={0.25}
      />
      <ToneMapping mode={ToneMappingMode.AGX} />
      <Noise premultiply blendFunction={BlendFunction.SOFT_LIGHT} opacity={0.2} />
      <Vignette eskil={false} offset={0.22} darkness={0.78} />
    </EffectComposer>
  );
}
