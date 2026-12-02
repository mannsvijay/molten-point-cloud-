"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { runtime, useUI } from "@/store/useStore";
import { EVENT } from "@/lib/content";

const MIN_DURATION = 2200;

/**
 * Counts to 100 while fonts load and the WebGL scene renders its first
 * frame, then splits open like molten metal to reveal the page.
 */
export function Preloader() {
  const setLoaded = useUI((s) => s.setLoaded);
  const [done, setDone] = useState(false);
  const countRef = useRef<HTMLSpanElement>(null);
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let fontsReady = false;
    document.fonts?.ready.then(() => (fontsReady = true)).catch(() => (fontsReady = true));
    const start = performance.now();
    let shown = 0;
    let raf = 0;

    const tick = () => {
      const elapsed = performance.now() - start;
      const ready = fontsReady && runtime.sceneReady;
      // Time-based curve that waits at 90% until everything is ready.
      const timeP = Math.min(1, elapsed / MIN_DURATION);
      const eased = 1 - Math.pow(1 - timeP, 3);
      const target = ready || elapsed > 9000 ? eased : Math.min(0.9, eased);
      shown += (target - shown) * 0.12;
      if (target >= 1 && shown > 0.97) shown = 1;
      const pct = Math.round(shown * 100);
      if (countRef.current) countRef.current.textContent = String(pct).padStart(3, "0");
      if (barRef.current) barRef.current.style.transform = `scaleX(${shown})`;
      if (pct >= 100) {
        setDone(true);
        window.setTimeout(() => setLoaded(true), 450);
        return;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [setLoaded]);

  return (
    <AnimatePresence>
      {!done && (
        <motion.div
          key="preloader"
          className="fixed inset-0 z-[150] flex flex-col"
          exit={{ pointerEvents: "none" }}
          transition={{ duration: 1.2 }}
          aria-live="polite"
          aria-label="Loading experience"
        >
          <motion.div
            className="relative flex-1 bg-void"
            exit={{ y: "-100%" }}
            transition={{ duration: 1.05, ease: [0.76, 0, 0.24, 1] }}
          >
            <div className="absolute inset-x-6 top-6 flex justify-between font-mono text-[11px] uppercase tracking-[0.3em] text-white/40 md:inset-x-10 md:top-10">
              <span>{EVENT.name}</span>
              <span>Edition {EVENT.edition}</span>
            </div>
          </motion.div>
          <motion.div
            className="relative flex-1 bg-void"
            exit={{ y: "100%" }}
            transition={{ duration: 1.05, ease: [0.76, 0, 0.24, 1] }}
          >
            <div className="absolute inset-x-6 bottom-6 flex items-end justify-between md:inset-x-10 md:bottom-10">
              <span className="max-w-[16rem] font-mono text-[11px] uppercase leading-relaxed tracking-[0.25em] text-white/40">
                Heating chrome
                <br />
                to melting point
              </span>
              <span className="font-hero text-[22vw] leading-[0.78] text-sulphur md:text-[13vw]">
                <span ref={countRef}>000</span>
              </span>
            </div>
          </motion.div>
          {/* Molten seam */}
          <motion.div
            className="pointer-events-none absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-white/10"
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            <div
              ref={barRef}
              className="h-full origin-left bg-gradient-to-r from-safety via-sulphur to-white shadow-[0_0_24px_rgba(228,255,0,0.8)]"
              style={{ transform: "scaleX(0)" }}
            />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
