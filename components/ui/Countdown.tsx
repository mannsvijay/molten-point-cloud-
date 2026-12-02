"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { EVENT } from "@/lib/content";
import { cn } from "@/lib/utils";

function split(ms: number) {
  const s = Math.max(0, Math.floor(ms / 1000));
  return {
    d: Math.floor(s / 86400),
    h: Math.floor((s % 86400) / 3600),
    m: Math.floor((s % 3600) / 60),
    s: s % 60,
  };
}

function Digit({ value }: { value: string }) {
  return (
    <span className="relative inline-block h-[1em] w-[0.62em] overflow-hidden align-top">
      <AnimatePresence initial={false} mode="popLayout">
        <motion.span
          key={value}
          className="absolute inset-0 text-center"
          initial={{ y: "100%", filter: "blur(4px)" }}
          animate={{ y: "0%", filter: "blur(0px)" }}
          exit={{ y: "-100%", filter: "blur(4px)" }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        >
          {value}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

/** Live countdown to doors, with rolling digits. */
export function Countdown({ className }: { className?: string }) {
  const target = new Date(EVENT.startsAt).getTime();
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    setNow(Date.now());
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  if (now === null) return <div className={cn("h-[52px]", className)} />;
  const left = target - now;

  if (left <= 0) {
    return (
      <div className={cn("flex items-center gap-2 font-mono text-xs uppercase tracking-[0.3em] text-sulphur", className)}>
        <span className="h-2 w-2 animate-pulse rounded-full bg-safety" /> Live now
      </div>
    );
  }

  const t = split(left);
  const units: [string, number, number][] = [
    ["Days", t.d, String(t.d).length < 2 ? 2 : String(t.d).length],
    ["Hrs", t.h, 2],
    ["Min", t.m, 2],
    ["Sec", t.s, 2],
  ];

  return (
    <div className={cn("flex items-start gap-4 md:gap-6", className)} role="timer" aria-label="Time until doors open">
      {units.map(([label, v, len], i) => (
        <div key={label} className="flex items-start gap-4 md:gap-6">
          <div className="flex flex-col items-start">
            <span className="font-mono text-2xl font-medium tabular-nums leading-none text-white md:text-3xl">
              {String(v)
                .padStart(len, "0")
                .split("")
                .map((ch, j) => (
                  <Digit key={j} value={ch} />
                ))}
            </span>
            <span className="mt-2 font-mono text-[9px] uppercase tracking-[0.3em] text-white/40">{label}</span>
          </div>
          {i < units.length - 1 && <span className="font-mono text-2xl leading-none text-white/20 md:text-3xl">:</span>}
        </div>
      ))}
    </div>
  );
}
