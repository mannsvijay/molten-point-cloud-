"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Download, Trash2, X } from "lucide-react";
import { useEffect, useState } from "react";
import { formatPrice } from "@/lib/content";
import { downloadPass } from "@/lib/ticket";
import { useUI } from "@/store/useStore";
import { PassTicket } from "./PassTicket";
import { scrollToId } from "./ScrollManager";

/** Slide-over wallet listing every pass forged on this device. */
export function PassesDrawer() {
  const open = useUI((s) => s.passesOpen);
  const setOpen = useUI((s) => s.setPassesOpen);
  const passes = useUI((s) => s.passes);
  const removePass = useUI((s) => s.removePass);
  const [confirm, setConfirm] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, setOpen]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[110]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} role="dialog" aria-modal="true" aria-label="My passes">
          <button type="button" aria-label="Close passes" className="absolute inset-0 bg-black/55 backdrop-blur-sm" onClick={() => setOpen(false)} />
          <motion.aside
            data-lenis-prevent
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 240, damping: 30 }}
            className="absolute bottom-0 right-0 top-0 flex w-full max-w-xl flex-col border-l border-white/10 bg-[#0b0b0e]/95 backdrop-blur-2xl"
          >
            <div className="flex items-center justify-between border-b border-white/10 px-6 py-5">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-white/45">Wallet</p>
                <h2 className="font-hero text-4xl uppercase leading-none text-white">My passes</h2>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 text-white/70 hover:text-white"
                aria-label="Close"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 space-y-8 overflow-y-auto px-6 py-6">
              {passes.length === 0 && (
                <div className="flex h-full flex-col items-center justify-center text-center">
                  <div className="h-24 w-24 rounded-full bg-[radial-gradient(circle_at_35%_30%,#fff,#E4FF00_30%,#FF5F1F_70%,transparent_72%)] opacity-80 blur-[1px]" />
                  <p className="mt-6 font-hero text-3xl uppercase text-white">No passes yet</p>
                  <p className="mt-2 max-w-xs text-white/50">Forge one in the tickets section and it will appear here with its QR code.</p>
                  <button
                    type="button"
                    onClick={() => {
                      setOpen(false);
                      window.setTimeout(() => scrollToId("tickets"), 350);
                    }}
                    className="mt-6 rounded-full bg-sulphur px-6 py-3 font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-void"
                  >
                    See passes
                  </button>
                </div>
              )}
              <AnimatePresence initial={false}>
                {passes.map((p) => (
                  <motion.div
                    key={p.id}
                    layout
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: 80, height: 0, marginTop: 0 }}
                    transition={{ duration: 0.4 }}
                  >
                    <PassTicket pass={p} />
                    <div className="mt-3 flex items-center justify-between gap-3">
                      <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-white/40">
                        {new Date(p.createdAt).toLocaleDateString()} · {formatPrice(p.total)}
                      </span>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => downloadPass(p)}
                          className="flex items-center gap-2 rounded-full border border-white/15 px-3.5 py-2 font-mono text-[10px] uppercase tracking-[0.2em] text-white/75 transition hover:border-sulphur hover:text-sulphur"
                        >
                          <Download className="h-3.5 w-3.5" /> PNG
                        </button>
                        {confirm === p.id ? (
                          <button
                            type="button"
                            onClick={() => {
                              removePass(p.id);
                              setConfirm(null);
                            }}
                            className="rounded-full bg-safety px-3.5 py-2 font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-void"
                          >
                            Confirm delete
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirm(p.id)}
                            className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 text-white/50 transition hover:border-safety hover:text-safety"
                            aria-label={`Delete pass ${p.id}`}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
