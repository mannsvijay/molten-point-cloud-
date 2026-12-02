"use client";

import {
  motion,
  useAnimationFrame,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
  AnimatePresence,
} from "framer-motion";
import { ArrowUp, ArrowUpRight, Check } from "lucide-react";
import { useRef, useState, type FormEvent } from "react";
import { EVENT, NAV_LINKS } from "@/lib/content";
import { useUI } from "@/store/useStore";
import { Logo } from "@/components/ui/Nav";
import { Magnetic } from "@/components/ui/Magnetic";
import { scrollToId } from "@/components/ui/ScrollManager";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Marquee whose speed and direction follow scroll velocity. */
function VelocityMarquee({ text }: { text: string }) {
  const base = useMotionValue(0);
  const { scrollY } = useScroll();
  const velocity = useSpring(useVelocity(scrollY), { damping: 50, stiffness: 400 });
  const factor = useTransform(velocity, [-1500, 0, 1500], [-5, 0, 5], { clamp: false });
  const skew = useTransform(velocity, [-2000, 2000], [8, -8], { clamp: true });
  const dir = useRef(1);
  const x = useTransform(base, (v) => `${(((v % 50) + 50) % 50) - 50}%`);

  useAnimationFrame((_, delta) => {
    const f = factor.get();
    if (f < 0) dir.current = -1;
    else if (f > 0) dir.current = 1;
    base.set(base.get() + dir.current * -1.6 * (delta / 1000) * (1 + Math.abs(f)));
  });

  return (
    <div className="overflow-hidden py-4">
      <motion.div style={{ x, skewX: skew }} className="flex w-max whitespace-nowrap">
        {[0, 1].map((k) => (
          <span key={k} aria-hidden={k === 1} className="flex shrink-0 items-center pr-[4vw] font-hero text-[22vw] uppercase leading-[0.85] text-white md:text-[16vw]">
            {text}
            <span className="mx-[3vw] text-safety">✺</span>
            <span className="text-outline">{text}</span>
            <span className="mx-[3vw] text-sulphur">✺</span>
          </span>
        ))}
      </motion.div>
    </div>
  );
}

export function Footer() {
  const subscribed = useUI((s) => s.subscribed);
  const setSubscribed = useUI((s) => s.setSubscribed);
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!EMAIL_RE.test(email.trim())) {
      setError("That email looks off — try again.");
      return;
    }
    setError("");
    setSubscribed(email.trim());
    setEmail("");
  };

  return (
    <footer className="relative overflow-hidden pt-24">
      <VelocityMarquee text={EVENT.name} />

      <div className="mx-auto grid max-w-[1500px] gap-14 px-5 pb-10 pt-16 md:px-10 lg:grid-cols-[1.3fr_1fr_1fr]">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-white/45">Signal list</p>
          <h3 className="mt-3 max-w-md font-hero text-5xl uppercase leading-[0.9] text-white md:text-6xl">
            Be first when the <span className="text-sulphur">next drop</span> melts
          </h3>
          <AnimatePresence mode="wait">
            {subscribed ? (
              <motion.div
                key="ok"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-8 flex items-center gap-3 rounded-full border border-sulphur/40 bg-sulphur/10 px-5 py-4 text-sulphur"
              >
                <Check className="h-4 w-4" />
                <span className="font-mono text-[11px] uppercase tracking-[0.2em]">On the list as {subscribed}</span>
              </motion.div>
            ) : (
              <motion.form key="form" onSubmit={submit} noValidate className="mt-8" exit={{ opacity: 0, y: -10 }}>
                <div className="flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.03] p-1.5 pl-5 backdrop-blur-md focus-within:border-sulphur/60">
                  <label htmlFor="newsletter" className="sr-only">
                    Email address
                  </label>
                  <input
                    id="newsletter"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@domain.com"
                    autoComplete="email"
                    className="min-w-0 flex-1 bg-transparent text-base text-white placeholder:text-white/30 focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="flex items-center gap-2 rounded-full bg-sulphur px-5 py-3 font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-void transition hover:bg-white"
                  >
                    Join <ArrowUpRight className="h-4 w-4" />
                  </button>
                </div>
                {error && (
                  <p role="alert" className="mt-3 pl-5 font-mono text-[10px] uppercase tracking-[0.2em] text-safety">
                    {error}
                  </p>
                )}
              </motion.form>
            )}
          </AnimatePresence>
        </div>

        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-white/45">Navigate</p>
          <ul className="mt-5 space-y-2">
            {NAV_LINKS.map((l) => (
              <li key={l.id}>
                <button
                  type="button"
                  onClick={() => scrollToId(l.id)}
                  className="group flex items-center gap-2 text-2xl text-white/80 transition-colors hover:text-sulphur"
                >
                  <span className="h-px w-0 bg-sulphur transition-all duration-300 group-hover:w-6" />
                  {l.label}
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex flex-col justify-between gap-10">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-white/45">The night</p>
            <p className="mt-5 text-2xl text-white/85">{EVENT.dateLabel}</p>
            <p className="text-2xl text-white/85">
              {EVENT.venue} · Doors {EVENT.doors}
            </p>
            <p className="mt-3 max-w-xs text-sm text-white/45">{EVENT.venueNote}</p>
          </div>
          <Magnetic strength={0.4} className="self-start">
            <button
              type="button"
              onClick={() => scrollToId("top")}
              data-cursor="Top"
              className="flex h-20 w-20 items-center justify-center rounded-full border border-white/20 text-white transition hover:border-sulphur hover:bg-sulphur hover:text-void"
              aria-label="Back to top"
            >
              <ArrowUp className="h-6 w-6" />
            </button>
          </Magnetic>
        </div>
      </div>

      <div className="mx-auto flex max-w-[1500px] flex-wrap items-center justify-between gap-4 border-t border-white/10 px-5 py-6 font-mono text-[10px] uppercase tracking-[0.25em] text-white/35 md:px-10">
        <span className="flex items-center gap-3">
          <Logo className="h-6 w-6" /> © {new Date(EVENT.startsAt).getFullYear()} {EVENT.name}
        </span>
        <span>Liquid chrome · Point cloud · WebGL</span>
      </div>
    </footer>
  );
}
