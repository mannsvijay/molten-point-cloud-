"use client";

import Lenis from "lenis";
import { useEffect } from "react";
import { runtime, stageIndex, useUI } from "@/store/useStore";

let lenis: Lenis | null = null;

export function scrollToId(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  if (lenis) lenis.scrollTo(el, { offset: id === "top" ? 0 : -10, duration: 1.8 });
  else el.scrollIntoView({ behavior: "smooth" });
}

export function lockScroll(locked: boolean) {
  if (lenis) {
    if (locked) lenis.stop();
    else lenis.start();
  }
  document.documentElement.style.overflow = locked ? "hidden" : "";
}

/**
 * Owns smooth scrolling (Lenis) and converts the page position into the
 * continuous scene stage. Sections declare their stage with `data-stage`.
 * Inside a section the stage holds steady; it morphs to the next one during
 * the final viewport-height of the section.
 */
export function ScrollManager() {
  const setActiveStage = useUI((s) => s.setActiveStage);
  const loaded = useUI((s) => s.loaded);
  const blocking = useUI((s) => !!s.checkoutTier || s.passesOpen || s.menuOpen);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!reduced) {
      lenis = new Lenis({ autoRaf: true, lerp: 0.085, wheelMultiplier: 0.9, touchMultiplier: 1.4 });
    }
    history.scrollRestoration = "manual";
    window.scrollTo(0, 0);

    let tops: number[] = [];
    const measure = () => {
      const els = Array.from(document.querySelectorAll<HTMLElement>("[data-stage]"));
      els.sort((a, b) => Number(a.dataset.stage) - Number(b.dataset.stage));
      tops = els.map((el) => el.getBoundingClientRect().top + window.scrollY);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(document.body);
    window.addEventListener("resize", measure);

    const onPointer = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      runtime.pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      runtime.pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
    };
    window.addEventListener("pointermove", onPointer, { passive: true });

    let lastY = window.scrollY;
    let lastActive = -1;
    let raf = 0;
    const tick = () => {
      const y = window.scrollY;
      const vh = window.innerHeight;
      const max = Math.max(1, document.documentElement.scrollHeight - vh);

      let stage = 0;
      for (let k = 0; k < tops.length; k++) {
        const top = tops[k];
        const next = k + 1 < tops.length ? tops[k + 1] : Infinity;
        if (y >= top - 1 && y < next) {
          const zone = Math.min(vh, next - top);
          const f = next === Infinity ? 0 : Math.min(1, Math.max(0, (y - (next - zone)) / zone));
          stage = k + f;
          break;
        }
      }
      // Last stage is reached a little early so the footer shows the reformed orb.
      if (tops.length && y >= max - 2) stage = tops.length - 1;
      runtime.stageTarget = stage;
      runtime.progress = y / max;
      const v = lenis ? lenis.velocity : y - lastY;
      runtime.scrollVelocity = runtime.scrollVelocity * 0.8 + v * 0.2;
      lastY = y;

      const active = stageIndex(stage);
      if (active !== lastActive) {
        lastActive = active;
        setActiveStage(active);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener("resize", measure);
      window.removeEventListener("pointermove", onPointer);
      lenis?.destroy();
      lenis = null;
    };
  }, [setActiveStage]);

  useEffect(() => {
    lockScroll(!loaded || blocking);
  }, [loaded, blocking]);

  return null;
}
