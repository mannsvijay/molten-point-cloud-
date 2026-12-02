"use client";

import { motion, useMotionTemplate, useMotionValue, useSpring, useTransform } from "framer-motion";
import { useRef, type ReactNode, type PointerEvent } from "react";
import { cn } from "@/lib/utils";

/**
 * 3D tilt card with a specular sheen that tracks the pointer and an
 * optional holographic foil layer.
 */
export function TiltCard({
  children,
  className,
  max = 10,
  holo = false,
  glare = true,
}: {
  children: ReactNode;
  className?: string;
  max?: number;
  holo?: boolean;
  glare?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const sx = useSpring(px, { stiffness: 180, damping: 18 });
  const sy = useSpring(py, { stiffness: 180, damping: 18 });
  const rotateY = useTransform(sx, [0, 1], [-max, max]);
  const rotateX = useTransform(sy, [0, 1], [max, -max]);
  const gx = useTransform(sx, (v) => `${v * 100}%`);
  const gy = useTransform(sy, (v) => `${v * 100}%`);
  const sheen = useMotionTemplate`radial-gradient(520px circle at ${gx} ${gy}, rgba(255,255,255,0.16), transparent 45%)`;
  const foilPos = useMotionTemplate`${gx} ${gy}`;

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return;
    const r = ref.current?.getBoundingClientRect();
    if (!r) return;
    px.set((e.clientX - r.left) / r.width);
    py.set((e.clientY - r.top) / r.height);
  };

  return (
    <div className="[perspective:1200px]">
      <motion.div
        ref={ref}
        onPointerMove={onMove}
        onPointerLeave={() => {
          px.set(0.5);
          py.set(0.5);
        }}
        style={{ rotateX, rotateY }}
        className={cn("group relative overflow-hidden", className)}
      >
        {holo && (
          <motion.div
            aria-hidden
            className="holo-foil pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
            style={{ backgroundPosition: foilPos }}
          />
        )}
        {glare && (
          <motion.div aria-hidden className="pointer-events-none absolute inset-0 z-[1]" style={{ background: sheen }} />
        )}
        <div className="relative z-[2] h-full">{children}</div>
      </motion.div>
    </div>
  );
}
