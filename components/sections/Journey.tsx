"use client";

import { motion, useScroll, useSpring, useTransform, useVelocity } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { CHAPTERS } from "@/lib/content";
import { TiltCard } from "@/components/ui/TiltCard";

function Glyph({ index }: { index: number }) {
  const common = "h-full w-full";
  if (index === 0)
    return (
      <svg viewBox="0 0 200 120" className={common} aria-hidden>
        {[0, 1, 2, 3, 4].map((i) => (
          <path
            key={i}
            className="glyph-wave"
            style={{ animationDelay: `${i * -0.6}s` }}
            d={`M0 ${40 + i * 10} Q 50 ${20 + i * 10} 100 ${40 + i * 10} T 200 ${40 + i * 10}`}
            fill="none"
            stroke={i === 2 ? "#E4FF00" : "rgba(255,255,255,0.35)"}
            strokeWidth={i === 2 ? 2 : 1}
          />
        ))}
      </svg>
    );
  if (index === 1)
    return (
      <svg viewBox="0 0 200 120" className={common} aria-hidden>
        {[
          "60,20 100,10 90,60",
          "100,10 150,30 110,55",
          "90,60 110,55 120,100 70,95",
          "40,70 90,60 70,95",
          "110,55 150,30 160,80 120,100",
        ].map((pts, i) => (
          <polygon
            key={i}
            points={pts}
            className="glyph-shard"
            style={{ animationDelay: `${i * 0.18}s` }}
            fill={i === 2 ? "rgba(255,95,31,0.85)" : "rgba(255,255,255,0.06)"}
            stroke={i === 2 ? "#FF5F1F" : "rgba(255,255,255,0.45)"}
          />
        ))}
      </svg>
    );
  if (index === 2)
    return (
      <svg viewBox="0 0 200 120" className={common} aria-hidden>
        {Array.from({ length: 70 }).map((_, i) => {
          const a = i * 2.39996;
          const r = Math.sqrt(i) * 6.2;
          return (
            <circle
              key={i}
              cx={(100 + Math.cos(a) * r).toFixed(2)}
              cy={(60 + Math.sin(a) * r * 0.9).toFixed(2)}
              r={i % 9 === 0 ? 2.2 : 1.2}
              fill={i % 9 === 0 ? "#E4FF00" : "rgba(255,255,255,0.7)"}
              className="glyph-dot"
              style={{ animationDelay: `${(i % 12) * 0.12}s` }}
            />
          );
        })}
      </svg>
    );
  return (
    <svg viewBox="0 0 200 120" className={common} aria-hidden>
      <circle cx="100" cy="60" r="34" fill="none" stroke="rgba(255,255,255,0.15)" />
      <circle cx="100" cy="60" r="34" fill="none" stroke="#E4FF00" strokeWidth="2" strokeDasharray="214" className="glyph-ring" />
      <circle cx="100" cy="60" r="18" fill="url(#reform-g)" className="glyph-core" />
      <defs>
        <radialGradient id="reform-g">
          <stop offset="0" stopColor="#fff" />
          <stop offset="0.5" stopColor="#E4FF00" />
          <stop offset="1" stopColor="#FF5F1F" stopOpacity="0" />
        </radialGradient>
      </defs>
    </svg>
  );
}

/** Pinned horizontal journey through the four states of the night. */
export function Journey() {
  const ref = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const [distance, setDistance] = useState(0);

  useEffect(() => {
    const measure = () => {
      if (!track.current) return;
      setDistance(Math.max(0, track.current.scrollWidth - window.innerWidth));
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (track.current) ro.observe(track.current);
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);

  const { scrollYProgress, scrollY } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const raw = useTransform(scrollYProgress, [0.04, 0.9], [0, -distance]);
  const x = useSpring(raw, { stiffness: 120, damping: 26, mass: 0.4 });
  const bar = useTransform(scrollYProgress, [0.04, 0.9], [0, 1]);
  const velocity = useSpring(useVelocity(scrollY), { stiffness: 90, damping: 30 });
  const skew = useTransform(velocity, [-2500, 0, 2500], [4, 0, -4], { clamp: true });

  return (
    <section ref={ref} id="journey" data-stage={2} className="relative h-[460vh]">
      <div className="sticky top-0 flex h-[100svh] flex-col justify-center overflow-hidden">
        <motion.div ref={track} style={{ x, skewX: skew }} className="flex w-max items-stretch gap-5 px-5 md:gap-8 md:px-10">
          {/* Intro panel */}
          <div className="flex w-[86vw] shrink-0 flex-col justify-center md:w-[42vw]">
            <div className="mb-8 flex items-center gap-4 font-mono text-[11px] uppercase tracking-[0.3em] text-white/45">
              <span className="text-sulphur">(02)</span>
              <span className="h-px w-16 bg-white/25" />
              The journey
            </div>
            <h2 className="font-hero text-[clamp(3.5rem,8vw,8.5rem)] uppercase leading-[0.86] text-white">
              The night in
              <br />
              <span className="text-sulphur">four states</span>
            </h2>
            <p className="mt-6 max-w-md text-lg leading-relaxed text-white/60">
              Each room is tuned to a phase of matter. Lighting, sound design and the visuals above your head
              evolve together as the night moves from liquid to light and back.
            </p>
          </div>

          {CHAPTERS.map((c, i) => (
            <TiltCard
              key={c.code}
              max={7}
              className="glass-card flex h-[68svh] min-h-[440px] w-[82vw] shrink-0 flex-col rounded-[28px] md:w-[30vw] md:min-w-[400px]"
            >
              <div className="flex h-full flex-col p-7 md:p-9">
                <div className="flex items-start justify-between">
                  <span className="font-hero text-[6.5rem] leading-[0.8] text-white/10">{c.code}</span>
                  <span className="rounded-full border border-white/15 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.25em] text-white/60">
                    {c.time}
                  </span>
                </div>
                <div className="my-auto h-32 py-4 md:h-36">
                  <Glyph index={i} />
                </div>
                <h3 className="font-hero text-6xl uppercase leading-none text-white md:text-7xl">{c.title}</h3>
                <p className="mt-4 text-[15px] leading-relaxed text-white/60">{c.body}</p>
                <div className="mt-6 flex flex-wrap gap-2">
                  {c.tags.map((t) => (
                    <span key={t} className="rounded-full bg-white/[0.06] px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-white/55">
                      {t}
                    </span>
                  ))}
                </div>
              </div>
            </TiltCard>
          ))}

          <div className="flex w-[70vw] shrink-0 items-center md:w-[28vw]">
            <p className="font-hero text-[clamp(3rem,6vw,6rem)] uppercase leading-[0.9] text-white/90">
              Then the <span className="text-outline">orb</span> wakes up
              <span className="text-safety">.</span>
            </p>
          </div>
        </motion.div>

        <div className="absolute inset-x-5 bottom-8 flex items-center gap-4 md:inset-x-10">
          <span className="font-mono text-[10px] uppercase tracking-[0.3em] text-white/40">Liquid</span>
          <div className="relative h-px flex-1 bg-white/10">
            <motion.div style={{ scaleX: bar }} className="absolute inset-0 origin-left bg-gradient-to-r from-sulphur to-safety" />
          </div>
          <span className="font-mono text-[10px] uppercase tracking-[0.3em] text-white/40">Reform</span>
        </div>
      </div>
    </section>
  );
}
