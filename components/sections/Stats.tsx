"use client";

import { animate, motion, useInView } from "framer-motion";
import { useEffect, useRef } from "react";
import { STATS } from "@/lib/content";

function Counter({ value, suffix }: { value: number; suffix: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });
  useEffect(() => {
    if (!inView || !ref.current) return;
    const controls = animate(0, value, {
      duration: 2.2,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (v) => {
        if (ref.current) ref.current.textContent = Math.round(v).toLocaleString("en-US") + suffix;
      },
    });
    return () => controls.stop();
  }, [inView, value, suffix]);
  return <span ref={ref}>0{suffix}</span>;
}

/** Big animated figures with an infinite marquee underneath. */
export function Stats() {
  return (
    <section className="relative py-24 md:py-32" aria-label="By the numbers">
      <div className="px-5 md:px-10">
      <div className="mx-auto grid max-w-[1500px] grid-cols-2 gap-px overflow-hidden rounded-[28px] border border-white/10 bg-white/10 lg:grid-cols-4">
        {STATS.map((s, i) => (
          <motion.div
            key={s.label}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: i * 0.08, ease: [0.22, 1, 0.36, 1] }}
            className="bg-void/80 p-6 backdrop-blur-xl md:p-10"
          >
            <div className="font-hero text-[clamp(3rem,7vw,6.5rem)] leading-none text-sulphur">
              <Counter value={s.value} suffix={s.suffix} />
            </div>
            <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.25em] text-white/50 md:text-[11px]">{s.label}</p>
          </motion.div>
        ))}
      </div>
      </div>

      <div className="mt-20 overflow-hidden border-y border-white/10 py-5 [mask-image:linear-gradient(90deg,transparent,black_10%,black_90%,transparent)]">
        <div className="marquee flex w-max gap-10 whitespace-nowrap font-hero text-5xl uppercase text-white/85 md:text-7xl">
          {Array.from({ length: 2 }).map((_, k) => (
            <div key={k} className="flex gap-10" aria-hidden={k === 1}>
              {["Liquid", "Fracture", "Orbit", "Vortex", "Portal", "Reform"].map((w, i) => (
                <span key={w} className="flex items-center gap-10">
                  <span className={i % 2 ? "text-outline" : ""}>{w}</span>
                  <span className="text-3xl text-safety md:text-5xl">✺</span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
