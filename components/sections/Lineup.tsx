"use client";

import { AnimatePresence, LayoutGroup, motion, useMotionValue, useSpring } from "framer-motion";
import { Plus, Star } from "lucide-react";
import { useMemo, useState } from "react";
import { LINEUP, ROOMS, type Artist } from "@/lib/content";
import { useUI } from "@/store/useStore";
import { cn } from "@/lib/utils";

type Filter = "All" | (typeof ROOMS)[number] | "Saved";

function ArtistArt({ artist, className }: { artist: Artist; className?: string }) {
  const h = artist.hue;
  const initials = artist.name
    .replace(/[^A-Za-z ]/g, " ")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join("");
  return (
    <div
      className={cn("relative overflow-hidden", className)}
      style={{
        background: `conic-gradient(from ${h * 3}deg at 35% 60%, hsl(${h} 100% 55%), hsl(${(h + 40) % 360} 100% 50%), #0A0A0C 40%, hsl(${(h + 200) % 360} 80% 35%), hsl(${h} 100% 55%))`,
      }}
    >
      <div className="absolute inset-0 animate-[spin_14s_linear_infinite] opacity-70 mix-blend-overlay" style={{ background: `radial-gradient(circle at 70% 30%, #fff 0%, transparent 35%)` }} />
      <div className="absolute inset-0 backdrop-blur-[2px]" />
      <div className="art-grain absolute inset-0 opacity-40" />
      <span className="absolute bottom-3 left-4 font-hero text-6xl leading-none text-void/90 mix-blend-multiply">{initials}</span>
      <span className="absolute right-4 top-3 font-mono text-[10px] uppercase tracking-[0.2em] text-void/80">{artist.time}</span>
    </div>
  );
}

export function Lineup() {
  const [filter, setFilter] = useState<Filter>("All");
  const [open, setOpen] = useState<string | null>(null);
  const [hovered, setHovered] = useState<Artist | null>(null);
  const favorites = useUI((s) => s.favorites);
  const toggleFavorite = useUI((s) => s.toggleFavorite);

  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const x = useSpring(mx, { stiffness: 260, damping: 26, mass: 0.5 });
  const y = useSpring(my, { stiffness: 260, damping: 26, mass: 0.5 });

  const list = useMemo(() => {
    const items =
      filter === "All" ? LINEUP : filter === "Saved" ? LINEUP.filter((a) => favorites.includes(a.id)) : LINEUP.filter((a) => a.room === filter);
    // Sort by set time across midnight (18:00 → 06:00)
    const key = (t: string) => {
      const [hh, mm] = t.split(":").map(Number);
      return ((hh + 24 - 18) % 24) * 60 + mm;
    };
    return [...items].sort((a, b) => key(a.time) - key(b.time));
  }, [filter, favorites]);

  const filters: Filter[] = ["All", ...ROOMS, "Saved"];

  return (
    <section
      id="lineup"
      data-stage={3}
      className="relative px-5 pb-24 pt-32 md:px-10 md:pb-32 md:pt-40"
      onPointerMove={(e) => {
        mx.set(e.clientX);
        my.set(e.clientY);
      }}
    >
      <div className="mx-auto max-w-[1500px]">
        <div className="flex flex-wrap items-end justify-between gap-8">
          <div>
            <div className="mb-6 flex items-center gap-4 font-mono text-[11px] uppercase tracking-[0.3em] text-white/45">
              <span className="text-sulphur">(03)</span>
              <span className="h-px w-16 bg-white/25" />
              Who&apos;s playing
            </div>
            <h2 className="font-hero text-[clamp(4.5rem,14vw,14rem)] uppercase leading-[0.8] text-white">
              Line<span className="text-outline">up</span>
              <sup className="ml-3 align-top font-mono text-base text-sulphur md:text-2xl">({LINEUP.length})</sup>
            </h2>
          </div>
          <p className="max-w-sm text-white/55">
            Three rooms, eight sets, programmed to follow the orb from liquid to light. Tap the star to build your own schedule.
          </p>
        </div>

        <LayoutGroup>
          <div className="mt-12 flex flex-wrap gap-2" role="tablist" aria-label="Filter by room">
            {filters.map((f) => (
              <button
                key={f}
                role="tab"
                aria-selected={filter === f}
                type="button"
                onClick={() => setFilter(f)}
                className={cn(
                  "relative rounded-full border px-4 py-2 font-mono text-[11px] uppercase tracking-[0.2em] transition-colors",
                  filter === f ? "border-transparent text-void" : "border-white/15 text-white/60 hover:text-white",
                )}
              >
                {filter === f && (
                  <motion.span layoutId="lineup-filter" className="absolute inset-0 rounded-full bg-sulphur" transition={{ type: "spring", stiffness: 380, damping: 30 }} />
                )}
                <span className="relative flex items-center gap-1.5">
                  {f === "Saved" && <Star className="h-3 w-3" fill="currentColor" />}
                  {f === "Saved" ? `My schedule (${favorites.length})` : f}
                </span>
              </button>
            ))}
          </div>

          <motion.ul layout className="mt-8 border-t border-white/10" onPointerLeave={() => setHovered(null)}>
            <AnimatePresence mode="popLayout" initial={false}>
              {list.length === 0 && (
                <motion.li
                  key="empty"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="py-16 text-center font-mono text-xs uppercase tracking-[0.25em] text-white/40"
                >
                  No saved sets yet — tap a star to add one.
                </motion.li>
              )}
              {list.map((a, i) => {
                const fav = favorites.includes(a.id);
                const isOpen = open === a.id;
                return (
                  <motion.li
                    layout
                    key={a.id}
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-40px" }}
                    exit={{ opacity: 0, x: -40 }}
                    transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1], delay: (i % 8) * 0.04 }}
                    className="lineup-row group relative border-b border-white/10"
                    onPointerEnter={() => setHovered(a)}
                  >
                    <div className="relative z-10 flex items-center gap-4 py-5 md:gap-8 md:py-7">
                      <button
                        type="button"
                        onClick={() => setOpen(isOpen ? null : a.id)}
                        aria-expanded={isOpen}
                        data-cursor={isOpen ? "Close" : "Open"}
                        className="flex min-w-0 flex-1 items-center gap-4 text-left md:gap-8"
                      >
                        <span className="w-10 font-mono text-xs text-white/35 transition-colors group-hover:text-void/60">
                          {String(i + 1).padStart(2, "0")}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="flex items-center gap-3">
                            <span className="truncate font-hero text-[clamp(2rem,5.4vw,5.2rem)] uppercase leading-[0.95] text-white transition-[color,transform] duration-500 group-hover:translate-x-3 group-hover:text-void">
                              {a.name}
                            </span>
                            {a.headliner && (
                              <span className="hidden rounded-full bg-safety px-2.5 py-1 font-mono text-[9px] font-semibold uppercase tracking-[0.2em] text-void sm:inline">
                                Headliner
                              </span>
                            )}
                          </span>
                          <span className="mt-1 block font-mono text-[10px] uppercase tracking-[0.2em] text-white/45 transition-colors group-hover:text-void/70 md:hidden">
                            {a.room} · {a.time}
                          </span>
                        </span>
                        <span className="hidden w-56 font-mono text-[11px] uppercase tracking-[0.18em] text-white/50 transition-colors group-hover:text-void/70 lg:block">
                          {a.genre}
                        </span>
                        <span className="hidden w-36 font-mono text-[11px] uppercase tracking-[0.18em] text-white/50 transition-colors group-hover:text-void/70 md:block">
                          {a.room}
                        </span>
                        <span className="hidden w-16 font-mono text-lg tabular-nums text-white transition-colors group-hover:text-void md:block">
                          {a.time}
                        </span>
                        <Plus
                          className={cn(
                            "hidden h-5 w-5 text-white/50 transition-transform duration-500 group-hover:text-void sm:block",
                            isOpen && "rotate-45",
                          )}
                        />
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleFavorite(a.id)}
                        aria-pressed={fav}
                        aria-label={fav ? `Remove ${a.name} from my schedule` : `Add ${a.name} to my schedule`}
                        className={cn(
                          "flex h-10 w-10 shrink-0 items-center justify-center rounded-full border transition-all active:scale-90",
                          fav ? "border-safety bg-safety text-void" : "border-white/20 text-white/60 group-hover:border-void/30 group-hover:text-void",
                        )}
                      >
                        <motion.span key={String(fav)} initial={{ scale: 0.4, rotate: -60 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: "spring", stiffness: 500, damping: 18 }}>
                          <Star className="h-4 w-4" fill={fav ? "currentColor" : "none"} />
                        </motion.span>
                      </button>
                    </div>
                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                          className="relative z-10 overflow-hidden"
                        >
                          <div className="grid gap-6 pb-8 md:grid-cols-[14rem_1fr] md:pl-[4.5rem]">
                            <ArtistArt artist={a} className="h-36 rounded-2xl md:h-40" />
                            <div className="flex flex-col justify-between gap-4">
                              <p className="max-w-2xl text-lg leading-relaxed text-white/75 transition-colors group-hover:text-void/80">{a.bio}</p>
                              <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-white/45 transition-colors group-hover:text-void/60">
                                {a.genre} — {a.room} — Set at {a.time}
                              </p>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.li>
                );
              })}
            </AnimatePresence>
          </motion.ul>
        </LayoutGroup>
      </div>

      {/* Cursor-following artist preview (desktop) */}
      <motion.div
        aria-hidden
        className="pointer-events-none fixed left-0 top-0 z-[70] hidden lg:block"
        style={{ x, y }}
      >
        <AnimatePresence>
          {hovered && !open && (
            <motion.div
              key={hovered.id}
              initial={{ opacity: 0, scale: 0.6, rotate: -8 }}
              animate={{ opacity: 1, scale: 1, rotate: 4 }}
              exit={{ opacity: 0, scale: 0.7, rotate: 10 }}
              transition={{ type: "spring", stiffness: 260, damping: 22 }}
              className="absolute -translate-y-1/2 translate-x-10"
            >
              <ArtistArt artist={hovered} className="h-44 w-64 rounded-2xl shadow-[0_30px_80px_rgba(0,0,0,0.6)]" />
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </section>
  );
}
