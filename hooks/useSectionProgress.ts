"use client";

import { useScroll, useTransform } from "framer-motion";
import { useEffect, useRef, type RefObject } from "react";

/**
 * 0→1 progress of a section, measured from the global scroll position:
 * 0 when the section's top reaches the bottom of the viewport,
 * 1 when its bottom reaches the bottom of the viewport.
 */
export function useSectionProgress(ref: RefObject<HTMLElement | null>) {
  const { scrollY } = useScroll();
  const bounds = useRef({ top: 0, height: 1, vh: 1 });

  useEffect(() => {
    const measure = () => {
      const el = ref.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      bounds.current = { top: r.top + window.scrollY, height: r.height, vh: window.innerHeight };
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(document.body);
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [ref]);

  return useTransform(scrollY, (y) => {
    const b = bounds.current;
    const start = b.top - b.vh;
    const end = b.top + b.height - b.vh;
    return Math.min(1, Math.max(0, (y - start) / Math.max(1, end - start)));
  });
}
