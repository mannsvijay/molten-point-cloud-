"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Download, Loader2, Minus, Plus, Ticket, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { EVENT, MAX_TICKETS, TIERS, formatPrice } from "@/lib/content";
import { createPassId, downloadPass } from "@/lib/ticket";
import { useUI, type Pass } from "@/store/useStore";
import { cn } from "@/lib/utils";
import { PassTicket } from "./PassTicket";

type Step = "details" | "forging" | "done";
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const FORGE_STEPS = ["Melting chrome", "Encoding your pass", "Cooling the QR", "Pass ready"];

export function CheckoutModal() {
  const tierId = useUI((s) => s.checkoutTier);
  const close = useUI((s) => s.closeCheckout);
  const addPass = useUI((s) => s.addPass);
  const setPassesOpen = useUI((s) => s.setPassesOpen);
  const tier = TIERS.find((t) => t.id === tierId) ?? null;

  const [step, setStep] = useState<Step>("details");
  const [qty, setQty] = useState(1);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [agree, setAgree] = useState(false);
  const [touched, setTouched] = useState(false);
  const [forge, setForge] = useState(0);
  const [pass, setPass] = useState<Pass | null>(null);
  const firstField = useRef<HTMLInputElement>(null);

  // Reset whenever a new tier opens
  useEffect(() => {
    if (!tierId) return;
    setStep("details");
    setQty(1);
    setAgree(false);
    setTouched(false);
    setForge(0);
    setPass(null);
    const id = window.setTimeout(() => firstField.current?.focus(), 450);
    return () => window.clearTimeout(id);
  }, [tierId]);

  useEffect(() => {
    if (!tierId) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && step !== "forging") close();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [tierId, step, close]);

  const errors = useMemo(
    () => ({
      name: name.trim().length < 2 ? "Enter the name on your ID" : "",
      email: !EMAIL_RE.test(email.trim()) ? "Enter a valid email" : "",
      agree: !agree ? "Please confirm you are 18+" : "",
    }),
    [name, email, agree],
  );
  const valid = !errors.name && !errors.email && !errors.agree;
  const total = tier ? tier.price * qty : 0;
  const fee = Math.round(total * 0.04);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    setTouched(true);
    if (!valid || !tier) return;
    setStep("forging");
    const p: Pass = {
      id: createPassId(),
      tierId: tier.id,
      tierName: tier.name,
      holder: name.trim(),
      email: email.trim(),
      quantity: qty,
      total: total + fee,
      createdAt: Date.now(),
    };
    FORGE_STEPS.forEach((_, i) => window.setTimeout(() => setForge(i), i * 650));
    window.setTimeout(() => {
      addPass(p);
      setPass(p);
      setStep("done");
    }, FORGE_STEPS.length * 650);
  };

  return (
    <AnimatePresence>
      {tier && (
        <motion.div
          className="fixed inset-0 z-[120] flex items-end justify-center p-0 sm:items-center sm:p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          role="dialog"
          aria-modal="true"
          aria-labelledby="checkout-title"
        >
          <motion.button
            type="button"
            aria-label="Close checkout"
            className="absolute inset-0 bg-black/60 backdrop-blur-md"
            onClick={() => step !== "forging" && close()}
          />
          <motion.div
            data-lenis-prevent
            initial={{ y: 80, opacity: 0, scale: 0.96 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 60, opacity: 0, scale: 0.97 }}
            transition={{ type: "spring", stiffness: 220, damping: 26 }}
            className="relative max-h-[92svh] w-full max-w-2xl overflow-y-auto rounded-t-[28px] border border-white/15 bg-[#0d0d10]/95 shadow-[0_40px_140px_rgba(0,0,0,0.7)] backdrop-blur-2xl sm:rounded-[28px]"
          >
            <div className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-[radial-gradient(60%_100%_at_50%_0%,rgba(228,255,0,0.14),transparent)]" />
            <div className="relative flex items-center justify-between border-b border-white/10 px-6 py-5 md:px-8">
              <div className="flex items-center gap-3">
                <Ticket className="h-5 w-5" style={{ color: tier.accent }} />
                <h2 id="checkout-title" className="font-mono text-[11px] uppercase tracking-[0.3em] text-white/70">
                  {step === "done" ? "Pass forged" : `${tier.name} pass — ${tier.subtitle}`}
                </h2>
              </div>
              <button
                type="button"
                onClick={close}
                disabled={step === "forging"}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 text-white/70 transition hover:border-white/40 hover:text-white disabled:opacity-30"
                aria-label="Close"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <AnimatePresence mode="wait" initial={false}>
              {step === "details" && (
                <motion.form
                  key="details"
                  onSubmit={submit}
                  noValidate
                  initial={{ opacity: 0, x: 30 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -30 }}
                  transition={{ duration: 0.35 }}
                  className="relative space-y-6 px-6 py-7 md:px-8"
                >
                  <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                    <div>
                      <p className="font-hero text-4xl uppercase leading-none" style={{ color: tier.accent }}>
                        {tier.name}
                      </p>
                      <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.2em] text-white/45">
                        {formatPrice(tier.price)} / person · {EVENT.dateLabel}
                      </p>
                    </div>
                    <div className="flex items-center gap-1 rounded-full border border-white/15 p-1" role="group" aria-label="Quantity">
                      <button
                        type="button"
                        onClick={() => setQty((q) => Math.max(1, q - 1))}
                        disabled={qty <= 1}
                        className="flex h-9 w-9 items-center justify-center rounded-full text-white/80 transition hover:bg-white/10 disabled:opacity-30"
                        aria-label="Fewer tickets"
                      >
                        <Minus className="h-4 w-4" />
                      </button>
                      <span className="w-8 text-center font-mono text-lg tabular-nums" aria-live="polite">
                        {qty}
                      </span>
                      <button
                        type="button"
                        onClick={() => setQty((q) => Math.min(MAX_TICKETS, q + 1))}
                        disabled={qty >= MAX_TICKETS}
                        className="flex h-9 w-9 items-center justify-center rounded-full text-white/80 transition hover:bg-white/10 disabled:opacity-30"
                        aria-label="More tickets"
                      >
                        <Plus className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  <div className="grid gap-5 sm:grid-cols-2">
                    <Field label="Name on ID" error={touched ? errors.name : ""}>
                      <input
                        ref={firstField}
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        autoComplete="name"
                        placeholder="Alex Rivera"
                        className="field"
                      />
                    </Field>
                    <Field label="Email for your pass" error={touched ? errors.email : ""}>
                      <input
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        type="email"
                        autoComplete="email"
                        inputMode="email"
                        placeholder="you@domain.com"
                        className="field"
                      />
                    </Field>
                  </div>

                  <label className="flex cursor-pointer items-start gap-3 text-sm text-white/65">
                    <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} className="peer sr-only" />
                    <span
                      className={cn(
                        "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition peer-focus-visible:ring-2 peer-focus-visible:ring-sulphur",
                        agree ? "border-sulphur bg-sulphur" : touched && errors.agree ? "border-safety" : "border-white/30",
                      )}
                    >
                      {agree && <span className="h-2 w-2 rounded-sm bg-void" />}
                    </span>
                    I&apos;m 18 or older and will bring a valid ID matching the name above.
                  </label>

                  <div className="space-y-2 border-t border-white/10 pt-5 font-mono text-xs uppercase tracking-[0.15em]">
                    <Row label={`${qty} × ${tier.name}`} value={formatPrice(total)} />
                    <Row label="Booking fee (4%)" value={formatPrice(fee)} />
                    <div className="flex items-baseline justify-between pt-2 text-white">
                      <span>Total</span>
                      <motion.span key={total} initial={{ y: -8, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="font-hero text-4xl tracking-normal text-sulphur">
                        {formatPrice(total + fee)}
                      </motion.span>
                    </div>
                  </div>

                  <button
                    type="submit"
                    data-cursor="Forge"
                    className="btn-liquid group relative flex w-full items-center justify-center gap-3 overflow-hidden rounded-full bg-sulphur px-6 py-4 font-mono text-[12px] font-semibold uppercase tracking-[0.2em] text-void"
                  >
                    <span className="btn-liquid-fill" aria-hidden />
                    <span className="relative z-10 flex items-center gap-3">
                      Forge my pass <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </span>
                  </button>
                  <p className="text-center font-mono text-[9px] uppercase tracking-[0.25em] text-white/30">
                    Demo checkout — no payment is taken
                  </p>
                </motion.form>
              )}

              {step === "forging" && (
                <motion.div
                  key="forging"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex flex-col items-center px-6 py-16 text-center md:px-8"
                >
                  <div className="forge-orb relative h-36 w-36">
                    <span className="absolute inset-0 rounded-full bg-[conic-gradient(from_0deg,#E4FF00,#FF5F1F,#B9B4FF,#E4FF00)] blur-xl" />
                    <span className="absolute inset-3 rounded-full bg-[conic-gradient(from_180deg,#E4FF00,#FF5F1F,#fff,#E4FF00)]" />
                    <span className="absolute inset-6 rounded-full bg-void" />
                    <Loader2 className="absolute inset-0 m-auto h-8 w-8 animate-spin text-sulphur" />
                  </div>
                  <div className="mt-10 h-6 overflow-hidden">
                    <AnimatePresence mode="wait">
                      <motion.p
                        key={forge}
                        initial={{ y: 20, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        exit={{ y: -20, opacity: 0 }}
                        className="font-mono text-xs uppercase tracking-[0.3em] text-white/80"
                      >
                        {FORGE_STEPS[forge]}
                      </motion.p>
                    </AnimatePresence>
                  </div>
                  <div className="mt-6 h-1 w-56 overflow-hidden rounded-full bg-white/10">
                    <motion.div
                      className="h-full bg-gradient-to-r from-safety to-sulphur"
                      initial={{ width: "0%" }}
                      animate={{ width: "100%" }}
                      transition={{ duration: (FORGE_STEPS.length * 650) / 1000, ease: "easeInOut" }}
                    />
                  </div>
                </motion.div>
              )}

              {step === "done" && pass && (
                <motion.div
                  key="done"
                  initial={{ opacity: 0, y: 30, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ type: "spring", stiffness: 200, damping: 22 }}
                  className="px-6 py-8 md:px-8"
                >
                  <p className="font-hero text-5xl uppercase leading-none text-white">
                    You&apos;re <span className="text-sulphur">in.</span>
                  </p>
                  <p className="mt-3 text-white/60">
                    Pass for {pass.holder} · {pass.quantity} {pass.quantity > 1 ? "guests" : "guest"}. A copy lives in “My passes” on this device.
                  </p>
                  <PassTicket pass={pass} className="mt-6" />
                  <div className="mt-6 flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={() => downloadPass(pass)}
                      className="flex flex-1 items-center justify-center gap-2 rounded-full bg-sulphur px-5 py-3.5 font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-void transition hover:bg-white"
                    >
                      <Download className="h-4 w-4" /> Download PNG
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        close();
                        setPassesOpen(true);
                      }}
                      className="flex flex-1 items-center justify-center gap-2 rounded-full border border-white/20 px-5 py-3.5 font-mono text-[11px] uppercase tracking-[0.2em] text-white/80 transition hover:border-sulphur hover:text-sulphur"
                    >
                      View my passes
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-2 block font-mono text-[10px] uppercase tracking-[0.25em] text-white/50">{label}</span>
      {children}
      <AnimatePresence>
        {error && (
          <motion.span
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="mt-2 block font-mono text-[10px] uppercase tracking-[0.15em] text-safety"
            role="alert"
          >
            {error}
          </motion.span>
        )}
      </AnimatePresence>
    </label>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between text-white/55">
      <span>{label}</span>
      <span>{value}</span>
    </div>
  );
}
