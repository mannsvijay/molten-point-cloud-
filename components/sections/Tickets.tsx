"use client";

import { motion } from "framer-motion";
import { ArrowUpRight, Check } from "lucide-react";
import { TIERS, formatPrice } from "@/lib/content";
import { useUI } from "@/store/useStore";
import { TiltCard } from "@/components/ui/TiltCard";
import { cn } from "@/lib/utils";

/** Three holographic pass tiers that open the checkout. */
export function Tickets() {
  const openCheckout = useUI((s) => s.openCheckout);

  return (
    <section id="tickets" data-stage={4} className="relative px-5 pb-32 pt-32 md:px-10 md:pb-48 md:pt-44">
      <div className="mx-auto max-w-[1500px]">
        <div className="mx-auto max-w-3xl text-center">
          <div className="mb-6 flex items-center justify-center gap-4 font-mono text-[11px] uppercase tracking-[0.3em] text-white/45">
            <span className="text-sulphur">(04)</span>
            <span className="h-px w-16 bg-white/25" />
            Passes
          </div>
          <motion.h2
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
            className="font-hero text-[clamp(3.5rem,9vw,9rem)] uppercase leading-[0.85] text-white"
          >
            Choose your <span className="text-sulphur">state</span> of matter
          </motion.h2>
          <p className="mx-auto mt-6 max-w-xl text-lg text-white/55">
            Step through the portal. Every pass is generated with a unique QR code you can download or keep in your browser.
          </p>
        </div>

        <div className="mt-16 grid gap-6 lg:grid-cols-3">
          {TIERS.map((t, i) => (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, y: 60, rotateX: 20 }}
              whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 1, delay: i * 0.12, ease: [0.22, 1, 0.36, 1] }}
            >
              <TiltCard
                holo
                max={9}
                className={cn(
                  "glass-card h-full rounded-[28px]",
                  t.badge === "Most chosen" && "ring-1 ring-safety/60",
                )}
              >
                <div className="flex h-full flex-col p-7 md:p-9">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-white/45">{t.subtitle}</p>
                      <h3 className="mt-2 font-hero text-6xl uppercase leading-none" style={{ color: t.accent }}>
                        {t.name}
                      </h3>
                    </div>
                    {t.badge && (
                      <span className="rounded-full bg-white px-3 py-1.5 font-mono text-[9px] font-semibold uppercase tracking-[0.2em] text-void">
                        {t.badge}
                      </span>
                    )}
                  </div>

                  <div className="mt-8 flex items-baseline gap-2">
                    <span className="font-hero text-6xl text-white md:text-7xl">{formatPrice(t.price)}</span>
                    <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-white/40">/ person</span>
                  </div>

                  <ul className="mt-8 space-y-3 border-t border-white/10 pt-6">
                    {t.perks.map((p) => (
                      <li key={p} className="flex items-start gap-3 text-[15px] text-white/75">
                        <Check className="mt-0.5 h-4 w-4 shrink-0" style={{ color: t.accent }} />
                        {p}
                      </li>
                    ))}
                  </ul>

                  <div className="mt-auto pt-10">
                    <div className="mb-2 flex justify-between font-mono text-[10px] uppercase tracking-[0.2em] text-white/45">
                      <span>Availability</span>
                      <span>{Math.round((1 - t.sold) * 100)}% left</span>
                    </div>
                    <div className="h-1 overflow-hidden rounded-full bg-white/10">
                      <motion.div
                        className="h-full rounded-full"
                        style={{ background: `linear-gradient(90deg, ${t.accent}, #FF5F1F)` }}
                        initial={{ width: 0 }}
                        whileInView={{ width: `${t.sold * 100}%` }}
                        viewport={{ once: true }}
                        transition={{ duration: 1.6, delay: 0.3 + i * 0.1, ease: [0.22, 1, 0.36, 1] }}
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => openCheckout(t.id)}
                      data-cursor="Select"
                      className="btn-liquid group/btn relative mt-6 flex w-full items-center justify-between overflow-hidden rounded-full px-6 py-4 font-mono text-[12px] font-semibold uppercase tracking-[0.2em] text-void"
                      style={{ backgroundColor: t.accent }}
                    >
                      <span className="btn-liquid-fill" aria-hidden />
                      <span className="relative z-10">Select {t.name}</span>
                      <ArrowUpRight className="relative z-10 h-5 w-5 transition-transform group-hover/btn:-translate-y-0.5 group-hover/btn:translate-x-0.5" />
                    </button>
                  </div>
                </div>
              </TiltCard>
            </motion.div>
          ))}
        </div>

        <p className="mt-10 text-center font-mono text-[10px] uppercase tracking-[0.25em] text-white/35">
          Demo checkout · No payment is taken · Passes are stored on this device
        </p>
      </div>
    </section>
  );
}
