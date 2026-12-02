"use client";

import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "framer-motion";
import { Menu, Ticket, X } from "lucide-react";
import { useState } from "react";
import { EVENT, NAV_LINKS } from "@/lib/content";
import { getAudio } from "@/lib/audio";
import { useUI } from "@/store/useStore";
import { cn } from "@/lib/utils";
import { Magnetic } from "./Magnetic";
import { scrollToId } from "./ScrollManager";

/** Which nav link is "current" for each scene stage. */
const STAGE_TO_LINK = ["", "manifesto", "journey", "lineup", "tickets", "faq"];

export function Logo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={cn("h-8 w-8", className)} aria-hidden>
      <defs>
        <linearGradient id="logo-g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#E4FF00" />
          <stop offset="1" stopColor="#FF5F1F" />
        </linearGradient>
      </defs>
      <circle cx="20" cy="20" r="9" fill="url(#logo-g)" />
      <g className="origin-center animate-[spin_9s_linear_infinite]" style={{ transformOrigin: "20px 20px" }}>
        <ellipse cx="20" cy="20" rx="18" ry="6.5" fill="none" stroke="white" strokeOpacity="0.7" strokeWidth="1.2" />
        <circle cx="38" cy="20" r="1.8" fill="#E4FF00" />
      </g>
    </svg>
  );
}

export function SoundToggle({ className }: { className?: string }) {
  const soundOn = useUI((s) => s.soundOn);
  const setSoundOn = useUI((s) => s.setSoundOn);

  const toggle = () => {
    const audio = getAudio();
    if (soundOn) {
      audio.stop();
      setSoundOn(false);
    } else {
      audio.start();
      setSoundOn(true);
    }
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={soundOn}
      aria-label={soundOn ? "Mute generative soundtrack" : "Play generative soundtrack"}
      data-cursor={soundOn ? "Mute" : "Play"}
      className={cn(
        "group flex h-11 items-center gap-2.5 rounded-full border border-white/15 bg-white/[0.04] px-4 backdrop-blur-md transition hover:border-sulphur/60",
        className,
      )}
    >
      <span className="flex h-3.5 items-end gap-[3px]">
        {[0, 1, 2, 3].map((i) => (
          <span
            key={i}
            className={cn("w-[2px] rounded-full bg-sulphur", soundOn ? "eq-bar" : "h-[3px] opacity-60")}
            style={{ animationDelay: `${i * 0.13}s` }}
          />
        ))}
      </span>
      <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-white/70">
        {soundOn ? "Sound on" : "Sound off"}
      </span>
    </button>
  );
}

export function Nav() {
  const activeStage = useUI((s) => s.activeStage);
  const loaded = useUI((s) => s.loaded);
  const menuOpen = useUI((s) => s.menuOpen);
  const setMenuOpen = useUI((s) => s.setMenuOpen);
  const passes = useUI((s) => s.passes);
  const setPassesOpen = useUI((s) => s.setPassesOpen);
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { scrollY } = useScroll();

  useMotionValueEvent(scrollY, "change", (y) => {
    const prev = scrollY.getPrevious() ?? 0;
    setHidden(y > prev && y > 300);
    setScrolled(y > 40);
  });

  const current = STAGE_TO_LINK[activeStage];
  const go = (id: string) => {
    setMenuOpen(false);
    window.setTimeout(() => scrollToId(id), menuOpen ? 350 : 0);
  };
  const passCount = passes.reduce((n, p) => n + p.quantity, 0);

  return (
    <>
      <motion.header
        className="fixed inset-x-0 top-0 z-[90] px-4 pt-4 md:px-8 md:pt-6"
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: loaded && !hidden ? 0 : -110, opacity: loaded ? 1 : 0 }}
        transition={{ type: "spring", stiffness: 140, damping: 22, delay: loaded && !scrolled ? 0.9 : 0 }}
      >
        <div
          className={cn(
            "mx-auto flex max-w-[1600px] items-center justify-between gap-4 rounded-full py-2 pl-3 pr-2 transition-[background-color,border-color,backdrop-filter] duration-500",
            scrolled ? "border border-white/10 bg-void/55 backdrop-blur-2xl" : "border border-transparent",
          )}
        >
          <button type="button" onClick={() => go("top")} className="flex items-center gap-3" aria-label="Back to top">
            <Logo />
            <span className="hidden font-hero text-xl uppercase tracking-wide text-white sm:block">
              {EVENT.name}
            </span>
          </button>

          <nav className="hidden items-center gap-1 lg:flex" aria-label="Sections">
            {NAV_LINKS.map((l) => (
              <Magnetic key={l.id} strength={0.25}>
                <button
                  type="button"
                  onClick={() => go(l.id)}
                  className={cn(
                    "relative rounded-full px-4 py-2 font-mono text-[11px] uppercase tracking-[0.22em] transition-colors",
                    current === l.id ? "text-void" : "text-white/65 hover:text-white",
                  )}
                >
                  {current === l.id && (
                    <motion.span
                      layoutId="nav-pill"
                      className="absolute inset-0 rounded-full bg-sulphur"
                      transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    />
                  )}
                  <span className="relative">{l.label}</span>
                </button>
              </Magnetic>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <SoundToggle className="hidden sm:flex" />
            <button
              type="button"
              onClick={() => setPassesOpen(true)}
              className="relative flex h-11 items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-4 backdrop-blur-md transition hover:border-sulphur/60"
              aria-label={`My passes (${passCount})`}
              data-cursor="Passes"
            >
              <Ticket className="h-4 w-4 text-sulphur" />
              <span className="hidden font-mono text-[10px] uppercase tracking-[0.22em] text-white/70 md:inline">My passes</span>
              <AnimatePresence>
                {passCount > 0 && (
                  <motion.span
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    exit={{ scale: 0 }}
                    className="flex h-5 min-w-5 items-center justify-center rounded-full bg-safety px-1 font-mono text-[10px] font-bold text-void"
                  >
                    {passCount}
                  </motion.span>
                )}
              </AnimatePresence>
            </button>
            <button
              type="button"
              onClick={() => go("tickets")}
              className="hidden h-11 items-center rounded-full bg-sulphur px-5 font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-void transition hover:bg-white md:flex"
            >
              Get tickets
            </button>
            <button
              type="button"
              onClick={() => setMenuOpen(!menuOpen)}
              className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-white/[0.04] backdrop-blur-md lg:hidden"
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
            >
              {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </motion.header>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            className="fixed inset-0 z-[85] flex flex-col justify-between bg-void/80 px-6 pb-10 pt-28 backdrop-blur-2xl lg:hidden"
            initial={{ clipPath: "circle(0% at 100% 0%)" }}
            animate={{ clipPath: "circle(150% at 100% 0%)" }}
            exit={{ clipPath: "circle(0% at 100% 0%)" }}
            transition={{ duration: 0.7, ease: [0.76, 0, 0.24, 1] }}
          >
            <ul className="space-y-1">
              {NAV_LINKS.map((l, i) => (
                <motion.li
                  key={l.id}
                  initial={{ y: 60, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.2 + i * 0.06, type: "spring", stiffness: 200, damping: 24 }}
                >
                  <button
                    type="button"
                    onClick={() => go(l.id)}
                    className={cn(
                      "flex w-full items-baseline gap-4 py-1 text-left font-hero text-[15vw] uppercase leading-none sm:text-7xl",
                      current === l.id ? "text-sulphur" : "text-white",
                    )}
                  >
                    <span className="font-mono text-xs text-white/40">0{i + 1}</span>
                    {l.label}
                  </button>
                </motion.li>
              ))}
            </ul>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }} className="flex items-center justify-between gap-4">
              <SoundToggle />
              <span className="font-mono text-[10px] uppercase tracking-[0.25em] text-white/40">
                {EVENT.dateLabel}
              </span>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
