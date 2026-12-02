"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowDown } from "lucide-react";
import { useRef } from "react";
import { EVENT } from "@/lib/content";
import { useUI } from "@/store/useStore";
import { Countdown } from "@/components/ui/Countdown";
import { GhostButton, TicketButton } from "@/components/ui/TicketButton";
import { scrollToId } from "@/components/ui/ScrollManager";

const EASE = [0.22, 1, 0.36, 1] as const;

function Letters({ text, delay, className }: { text: string; delay: number; className?: string }) {
  const loaded = useUI((s) => s.loaded);
  return (
    <span className={className} aria-hidden>
      {text.split("").map((ch, i) => (
        <span key={i} className="inline-block overflow-hidden pb-[0.04em] align-bottom">
          <motion.span
            className="inline-block will-change-transform"
            initial={{ y: "105%", rotate: 8, filter: "blur(12px)" }}
            animate={loaded ? { y: "0%", rotate: 0, filter: "blur(0px)" } : undefined}
            transition={{ duration: 1.1, ease: EASE, delay: delay + i * 0.045 }}
          >
            {ch}
          </motion.span>
        </span>
      ))}
    </span>
  );
}

export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const loaded = useUI((s) => s.loaded);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const titleY = useTransform(scrollYProgress, [0, 1], ["0%", "-38%"]);
  const fade = useTransform(scrollYProgress, [0, 0.7], [1, 0]);
  const spread = useTransform(scrollYProgress, [0, 1], ["-0.02em", "0.12em"]);

  const reveal = (d: number) => ({
    initial: { opacity: 0, y: 24 },
    animate: loaded ? { opacity: 1, y: 0 } : undefined,
    transition: { duration: 0.9, ease: EASE, delay: d },
  });

  return (
    <section
      ref={ref}
      id="top"
      data-stage={0}
      className="relative flex h-[100svh] min-h-[620px] flex-col justify-between px-5 pb-8 pt-28 md:px-10 md:pb-10 md:pt-32"
      aria-label="Chromatic Flux"
    >
      <motion.div className="flex flex-wrap items-start justify-between gap-6" style={{ opacity: fade }}>
        <motion.div {...reveal(1.0)} className="space-y-3">
          <p className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.3em] text-white/60">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-safety opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-safety" />
            </span>
            Live A/V night — Edition {EVENT.edition}
          </p>
          <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-white/35">
            {EVENT.dateLabel} · {EVENT.venue} · Doors {EVENT.doors}
          </p>
        </motion.div>
        <motion.div {...reveal(1.15)} className="hidden md:block">
          <Countdown />
        </motion.div>
      </motion.div>

      <div>
        <motion.h1
          className="hero-title select-none font-hero uppercase leading-[0.8] text-sulphur mix-blend-difference"
          style={{ y: titleY, letterSpacing: spread }}
        >
          <span className="sr-only">Chromatic Flux</span>
          <Letters text="CHROMATIC" delay={0.15} className="block text-[19.6vw]" />
        </motion.h1>

        <div className="mt-2 flex flex-col gap-6 md:mt-0 md:flex-row md:items-end md:justify-between">
          <motion.div style={{ y: titleY }} className="mix-blend-difference">
            <Letters text="FLUX" delay={0.45} className="text-outline block font-hero text-[19.6vw] uppercase leading-[0.8]" />
          </motion.div>

          <motion.div style={{ opacity: fade }} className="max-w-md pb-2 md:pb-[1.2vw]">
            <motion.p {...reveal(1.2)} className="text-balance text-lg leading-snug text-white/80 md:text-xl">
              {EVENT.tagline} Nine hours. Three rooms. One orb of molten light.
            </motion.p>
            <motion.div {...reveal(1.35)} className="mt-6 flex flex-wrap gap-3">
              <TicketButton />
              <GhostButton onClick={() => scrollToId("manifesto")} cursor="Melt">
                Watch it melt
              </GhostButton>
            </motion.div>
            <motion.div {...reveal(1.45)} className="mt-6 md:hidden">
              <Countdown />
            </motion.div>
          </motion.div>
        </div>
      </div>

      <motion.button
        type="button"
        onClick={() => scrollToId("manifesto")}
        className="absolute bottom-8 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-3 md:flex"
        style={{ opacity: fade }}
        initial={{ opacity: 0 }}
        animate={loaded ? { opacity: 1 } : undefined}
        transition={{ delay: 1.8 }}
        aria-label="Scroll to manifesto"
      >
        <span className="font-mono text-[10px] uppercase tracking-[0.35em] text-white/45">Scroll to melt</span>
        <span className="relative h-12 w-px overflow-hidden bg-white/15">
          <span className="scroll-cue absolute inset-x-0 top-0 h-1/2 bg-sulphur" />
        </span>
        <ArrowDown className="sr-only" />
      </motion.button>
    </section>
  );
}
