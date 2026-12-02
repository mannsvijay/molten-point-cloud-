"use client";

import { useEffect, useState } from "react";
import { EVENT } from "@/lib/content";
import { makeQR } from "@/lib/ticket";
import type { Pass } from "@/store/useStore";
import { cn } from "@/lib/utils";
import { TiltCard } from "./TiltCard";

/** On-screen holographic pass with a live-generated QR code. */
export function PassTicket({ pass, className }: { pass: Pass; className?: string }) {
  const [qr, setQr] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    makeQR(pass, 280).then((url) => alive && setQr(url));
    return () => {
      alive = false;
    };
  }, [pass]);

  return (
    <TiltCard holo max={12} className={cn("rounded-[22px] border border-white/15 bg-gradient-to-br from-[#16161b] to-[#0A0A0C]", className)}>
      <div className="flex flex-col sm:flex-row">
        <div className="flex-1 p-5 sm:p-6">
          <div className="h-1 w-16 rounded-full bg-gradient-to-r from-sulphur via-safety to-[#B9B4FF]" />
          <p className="mt-4 font-mono text-[9px] uppercase tracking-[0.3em] text-white/45">
            Admit {pass.quantity} · Edition {EVENT.edition}
          </p>
          <p className="mt-1 font-hero text-4xl uppercase leading-[0.9] text-sulphur">Chromatic</p>
          <p className="font-hero text-4xl uppercase leading-[0.9] text-white">
            Flux <span className="text-safety">· {pass.tierName}</span>
          </p>
          <dl className="mt-5 grid grid-cols-2 gap-x-4 gap-y-3">
            {[
              ["Holder", pass.holder],
              ["Date", EVENT.dateLabel],
              ["Doors", EVENT.doors],
              ["Venue", EVENT.venue],
            ].map(([k, v]) => (
              <div key={k} className="min-w-0">
                <dt className="font-mono text-[9px] uppercase tracking-[0.25em] text-white/40">{k}</dt>
                <dd className="truncate text-sm font-medium text-white/90">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="relative flex flex-col items-center justify-center gap-3 border-t border-dashed border-white/20 p-5 sm:border-l sm:border-t-0">
          <span className="absolute -left-3 -top-3 hidden h-6 w-6 rounded-full bg-void sm:block" />
          <span className="absolute -bottom-3 -left-3 hidden h-6 w-6 rounded-full bg-void sm:block" />
          <div className="h-32 w-32 overflow-hidden rounded-xl bg-sulphur p-1.5">
            {qr ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={qr} alt={`QR code for pass ${pass.id}`} className="h-full w-full [image-rendering:pixelated]" />
            ) : (
              <div className="h-full w-full animate-pulse rounded-lg bg-void/20" />
            )}
          </div>
          <span className="font-mono text-[10px] tracking-[0.15em] text-white/70">{pass.id}</span>
        </div>
      </div>
    </TiltCard>
  );
}
