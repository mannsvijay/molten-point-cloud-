"use client";

import { ArrowUpRight, Ticket } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Magnetic } from "./Magnetic";
import { scrollToId } from "./ScrollManager";

type BaseProps = {
  children: ReactNode;
  onClick?: () => void;
  className?: string;
  type?: "button" | "submit";
  disabled?: boolean;
  cursor?: string;
};

/** Sulphur pill with a liquid fill that floods in on hover. */
export function PrimaryButton({ children, onClick, className, type = "button", disabled, cursor }: BaseProps) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      data-cursor={cursor}
      className={cn(
        "btn-liquid group relative inline-flex items-center justify-center gap-3 overflow-hidden rounded-full bg-sulphur px-7 py-3.5",
        "font-mono text-[12px] font-semibold uppercase tracking-[0.18em] text-void transition-transform active:scale-[0.97]",
        "disabled:cursor-not-allowed disabled:opacity-50",
        className,
      )}
    >
      <span className="btn-liquid-fill" aria-hidden />
      <span className="relative z-10 inline-flex items-center gap-3">{children}</span>
    </button>
  );
}

export function GhostButton({ children, onClick, className, type = "button", disabled, cursor }: BaseProps) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      data-cursor={cursor}
      className={cn(
        "group relative inline-flex items-center justify-center gap-3 rounded-full border border-white/20 bg-white/[0.04] px-6 py-3.5 backdrop-blur-md",
        "font-mono text-[12px] font-medium uppercase tracking-[0.18em] text-white/85 transition hover:border-sulphur/60 hover:text-sulphur active:scale-[0.97]",
        "disabled:cursor-not-allowed disabled:opacity-40",
        className,
      )}
    >
      {children}
    </button>
  );
}

/** Magnetic “Reserve tickets” call-to-action that glides to the tickets section. */
export function TicketButton({ className, label = "Reserve tickets" }: { className?: string; label?: string }) {
  return (
    <Magnetic strength={0.3}>
      <PrimaryButton onClick={() => scrollToId("tickets")} className={className} cursor="Go">
        <Ticket className="h-4 w-4" strokeWidth={2.2} />
        {label}
        <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
      </PrimaryButton>
    </Magnetic>
  );
}
