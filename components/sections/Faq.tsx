"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Plus } from "lucide-react";
import { useState } from "react";
import { FAQ } from "@/lib/content";
import { cn } from "@/lib/utils";

export function Faq() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section id="faq" data-stage={5} className="relative px-5 pb-24 pt-32 md:px-10 md:pt-44">
      <div className="mx-auto grid max-w-[1500px] gap-12 lg:grid-cols-[1fr_1.4fr]">
        <div>
          <div className="mb-6 flex items-center gap-4 font-mono text-[11px] uppercase tracking-[0.3em] text-white/45">
            <span className="text-sulphur">(05)</span>
            <span className="h-px w-16 bg-white/25" />
            Before you come
          </div>
          <h2 className="font-hero text-[clamp(4rem,10vw,10rem)] uppercase leading-[0.82] text-white lg:sticky lg:top-32">
            Good
            <br />
            to <span className="text-sulphur">know</span>
          </h2>
        </div>
        <ul className="border-t border-white/10">
          {FAQ.map((f, i) => {
            const isOpen = open === i;
            return (
              <li key={f.q} className="border-b border-white/10">
                <button
                  type="button"
                  onClick={() => setOpen(isOpen ? null : i)}
                  aria-expanded={isOpen}
                  className="group flex w-full items-center justify-between gap-6 py-6 text-left"
                >
                  <span className={cn("text-xl font-medium transition-colors md:text-2xl", isOpen ? "text-sulphur" : "text-white group-hover:text-sulphur")}>
                    {f.q}
                  </span>
                  <span
                    className={cn(
                      "flex h-10 w-10 shrink-0 items-center justify-center rounded-full border transition-all duration-500",
                      isOpen ? "rotate-[135deg] border-sulphur bg-sulphur text-void" : "border-white/20 text-white/70",
                    )}
                  >
                    <Plus className="h-4 w-4" />
                  </span>
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                      className="overflow-hidden"
                    >
                      <p className="max-w-2xl pb-7 text-lg leading-relaxed text-white/60">{f.a}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
