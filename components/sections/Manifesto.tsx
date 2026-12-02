"use client";

import { motion, useTransform, type MotionValue } from "framer-motion";
import { useSectionProgress } from "@/hooks/useSectionProgress";
import { useRef } from "react";
import { MANIFESTO } from "@/lib/content";
import { cn } from "@/lib/utils";

function Word({ word, range, progress }: { word: string; range: [number, number]; progress: MotionValue<number> }) {
  const accent = word.startsWith("*");
  const clean = word.replace(/\*/g, "");
  const opacity = useTransform(progress, range, [0.12, 1]);
  const y = useTransform(progress, range, [14, 0]);
  const blur = useTransform(progress, range, ["blur(6px)", "blur(0px)"]);
  return (
    <motion.span
      style={{ opacity, y, filter: blur }}
      className={cn(
        "mr-[0.25em] inline-block",
        accent && "font-hero uppercase tracking-wide text-sulphur [text-shadow:0_0_40px_rgba(228,255,0,0.45)]",
      )}
    >
      {clean}
    </motion.span>
  );
}

/** Scroll-scrubbed manifesto: each word ignites as it passes the reader. */
export function Manifesto() {
  const ref = useRef<HTMLElement>(null);
  const scrollYProgress = useSectionProgress(ref);
  const words = MANIFESTO.split(" ");
  const label = useTransform(scrollYProgress, [0, 0.25], [0, 1]);

  return (
    <section ref={ref} id="manifesto" data-stage={1} className="relative h-[220vh]">
      <div className="sticky top-0 flex h-[100svh] items-center px-5 md:px-10">
        <div className="mx-auto w-full max-w-[1300px]">
          <motion.div style={{ opacity: label }} className="mb-10 flex items-center gap-4 font-mono text-[11px] uppercase tracking-[0.3em] text-white/45">
            <span className="text-sulphur">(01)</span>
            <span className="h-px w-16 bg-white/25" />
            Manifesto — matter to energy
          </motion.div>
          <p className="text-[clamp(1.9rem,4.6vw,4.6rem)] font-medium leading-[1.08] tracking-tight text-white">
            {words.map((w, i) => {
              const start = 0.18 + (i / words.length) * 0.62;
              return <Word key={i} word={w} progress={scrollYProgress} range={[start, start + 0.08]} />;
            })}
          </p>
        </div>
      </div>
    </section>
  );
}
