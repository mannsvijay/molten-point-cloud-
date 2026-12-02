"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef } from "react";
import { runtime, STAGES, useUI } from "@/store/useStore";
import { cn } from "@/lib/utils";

/**
 * Instrument-panel overlay that lives in the page margins:
 * a vertical "state of matter" readout on the left edge with live telemetry,
 * and a scroll gauge on the right edge. Telemetry is written straight to the
 * DOM each frame, so it never triggers React renders.
 */
export function Hud() {
  const activeStage = useUI((s) => s.activeStage);
  const loaded = useUI((s) => s.loaded);
  const telemetry = useRef<HTMLSpanElement>(null);
  const gauge = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const stage = STAGES[activeStage];

  useEffect(() => {
    let raf = 0;
    let frames = 0;
    let last = performance.now();
    let fps = 60;
    const loop = (now: number) => {
      frames++;
      if (now - last > 500) {
        fps = Math.round((frames * 1000) / (now - last));
        frames = 0;
        last = now;
      }
      if (telemetry.current) {
        const energy = Math.min(999, Math.round(runtime.pointerSpeed * 100 + runtime.audioLevel * 120));
        telemetry.current.textContent = `T ${runtime.stage.toFixed(2)} · E ${String(energy).padStart(3, "0")} · ${fps} FPS`;
      }
      if (gauge.current) gauge.current.style.transform = `scaleY(${runtime.progress})`;
      if (bar.current) bar.current.style.transform = `scaleX(${runtime.progress})`;
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <motion.div
      className="pointer-events-none fixed inset-0 z-[60]"
      initial={{ opacity: 0 }}
      animate={{ opacity: loaded ? 1 : 0 }}
      transition={{ delay: 1.4, duration: 1 }}
      aria-hidden
    >
      {/* Left edge — vertical readout */}
      <div className="absolute bottom-0 left-0 top-0 hidden w-10 items-center justify-center xl:flex">
        <div className="flex -rotate-90 items-center gap-4 whitespace-nowrap font-mono text-[10px] uppercase tracking-[0.3em]">
          <span className="text-white/30">State {stage.code}/06</span>
          <span className="flex gap-1">
            {STAGES.map((s, i) => (
              <span
                key={s.key}
                className={cn(
                  "h-[3px] rounded-full transition-all duration-500",
                  i === activeStage ? "w-5 bg-sulphur" : i < activeStage ? "w-1.5 bg-white/50" : "w-1.5 bg-white/15",
                )}
              />
            ))}
          </span>
          <span className="relative inline-block h-[14px] w-24 overflow-hidden text-sulphur">
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span
                key={stage.key}
                className="absolute inset-0"
                initial={{ y: 14, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: -14, opacity: 0 }}
                transition={{ duration: 0.4 }}
              >
                {stage.label}
              </motion.span>
            </AnimatePresence>
          </span>
          <span ref={telemetry} className="text-white/25" />
        </div>
      </div>

      {/* Right edge — scroll gauge */}
      <div className="absolute right-[19px] top-1/2 hidden h-44 w-px -translate-y-1/2 bg-white/10 xl:block">
        <div ref={gauge} className="h-full w-full origin-top bg-gradient-to-b from-sulphur to-safety" style={{ transform: "scaleY(0)" }} />
      </div>

      {/* Mobile progress bar */}
      <div className="absolute inset-x-0 bottom-0 h-[2px] bg-white/5 xl:hidden">
        <div ref={bar} className="h-full origin-left bg-gradient-to-r from-sulphur to-safety" style={{ transform: "scaleX(0)" }} />
      </div>
    </motion.div>
  );
}
