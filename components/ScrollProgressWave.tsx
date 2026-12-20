"use client";

import { useEffect, useRef } from "react";

/**
 * Glowing gold-to-teal top scroll progress rail that scales smoothly when scrolling
 * down or up, with a luminous pulse dot tracking the current position.
 */
export default function ScrollProgressWave() {
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const bar = barRef.current;
    if (!bar) return;

    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    let rafId = 0;

    function update() {
      rafId = 0;
      if (!bar) return;
      const doc = document.documentElement;
      const max = Math.max(1, doc.scrollHeight - window.innerHeight);
      const progress = Math.max(0, Math.min(1, window.scrollY / max));
      bar.style.transform = `scaleX(${progress.toFixed(4)})`;
    }

    function onScroll() {
      if (!rafId) rafId = window.requestAnimationFrame(update);
    }

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <div
      className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[3px] overflow-hidden bg-transparent"
      aria-hidden="true"
    >
      <div
        ref={barRef}
        style={{ transform: "scaleX(0)" }}
        className="h-full w-full origin-left bg-gradient-to-r from-gold via-wave to-gold shadow-[0_0_16px_rgba(53,198,209,0.75)] will-change-transform"
      />
    </div>
  );
}
