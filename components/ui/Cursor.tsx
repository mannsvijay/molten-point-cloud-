"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Two-part cursor: a precise dot and a lagging ring that swells over
 * interactive elements and can show a label from `data-cursor`.
 */
export function Cursor() {
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const fine = window.matchMedia("(pointer: fine)").matches;
    setEnabled(fine);
    if (!fine) return;
    document.documentElement.classList.add("has-custom-cursor");

    const pos = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    const ringPos = { ...pos };
    let scale = 1;
    let targetScale = 1;
    let visible = false;
    let raf = 0;

    const onMove = (e: PointerEvent) => {
      pos.x = e.clientX;
      pos.y = e.clientY;
      if (!visible) {
        visible = true;
        ringPos.x = pos.x;
        ringPos.y = pos.y;
        dot.current?.classList.add("opacity-100");
        ring.current?.classList.add("opacity-100");
      }
      const target = (e.target as HTMLElement | null)?.closest<HTMLElement>("[data-cursor], a, button, [role='button'], input, textarea, select, label");
      const text = target?.dataset.cursor ?? "";
      const isField = !!target && /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName);
      targetScale = target ? (text ? 3.4 : isField ? 0.6 : 1.9) : 1;
      if (label.current) {
        label.current.textContent = text;
        label.current.style.opacity = text ? "1" : "0";
      }
      ring.current?.classList.toggle("cursor-active", !!target);
    };
    const onLeave = () => {
      visible = false;
      dot.current?.classList.remove("opacity-100");
      ring.current?.classList.remove("opacity-100");
    };
    const onDown = () => (targetScale *= 0.8);
    const onUp = () => (targetScale /= 0.8);

    const loop = () => {
      ringPos.x += (pos.x - ringPos.x) * 0.18;
      ringPos.y += (pos.y - ringPos.y) * 0.18;
      scale += (targetScale - scale) * 0.16;
      if (dot.current) dot.current.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0) translate(-50%, -50%)`;
      if (ring.current) ring.current.style.transform = `translate3d(${ringPos.x}px, ${ringPos.y}px, 0) translate(-50%, -50%) scale(${scale})`;
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("pointerup", onUp);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      document.documentElement.classList.remove("has-custom-cursor");
    };
  }, []);

  if (!enabled) return null;

  return (
    <>
      <div
        ref={ring}
        aria-hidden
        className="cursor-ring pointer-events-none fixed left-0 top-0 z-[200] flex h-9 w-9 items-center justify-center rounded-full border border-white/70 opacity-0 mix-blend-difference transition-[opacity,background-color,border-color] duration-300"
      >
        <span
          ref={label}
          className="font-mono text-[4px] font-semibold uppercase tracking-[0.12em] text-void opacity-0 transition-opacity"
        />
      </div>
      <div
        ref={dot}
        aria-hidden
        className="pointer-events-none fixed left-0 top-0 z-[201] h-1.5 w-1.5 rounded-full bg-sulphur opacity-0 transition-opacity duration-300"
      />
    </>
  );
}
