"use client";

import { useEffect, useRef } from "react";

export type ScrollMode = "float" | "tilt" | "slide-left" | "slide-right" | "zoom";

type Entry = {
  el: HTMLDivElement;
  mode: ScrollMode;
  speed: number;
};

// Shared singleton 60fps scroll driver with bidirectional velocity physics.
// Tracks scroll direction (down > 0, up < 0) and decays velocity smoothly so cards
// lean, tilt, and spring back naturally in both scroll directions.
const entries = new Set<Entry>();
let rafId = 0;
let listenersAttached = false;
let lastScrollY = 0;
let targetVelocity = 0;
let smoothVelocity = 0;

function updateAll() {
  rafId = 0;

  // Exponential decay toward 0 so cards settle with an elastic spring when scrolling stops.
  smoothVelocity += (targetVelocity - smoothVelocity) * 0.22;
  targetVelocity *= 0.72;
  if (Math.abs(smoothVelocity) < 0.04) smoothVelocity = 0;

  const vh = window.innerHeight || 1;
  const center = vh * 0.5;
  // Clamped velocity factor in [-1, 1] (down positive, up negative)
  const vel = Math.max(-1, Math.min(1, smoothVelocity / 28));

  entries.forEach(({ el, mode, speed }) => {
    const rect = el.getBoundingClientRect();
    if (rect.bottom < -vh * 0.45 || rect.top > vh * 1.45) return;

    const elCenter = rect.top + rect.height * 0.5;
    // Normalized progress: -1 (entering bottom) -> 0 (centered) -> +1 (exiting top)
    const raw = (center - elCenter) / (vh * 0.7);
    const p = Math.max(-1, Math.min(1, raw));
    const focus = Math.max(0, 1 - Math.abs(p)); // 0 at top/bottom edges -> 1 at center

    // Symmetric vertical drift + velocity stretch
    const y = -p * speed + vel * 10;

    let transform = "";
    if (mode === "float") {
      const scale = 0.94 + focus * 0.06;
      const skewY = vel * 1.6;
      transform = `translate3d(0, ${y.toFixed(2)}px, 0) skewY(${skewY.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
    } else if (mode === "tilt") {
      // Tips forward when scrolling down, leans back when scrolling up, flat at center rest.
      const rotX = -p * 7 + vel * 8.5;
      const rotY = p * 2.5 - vel * 2.2;
      const scale = 0.93 + focus * 0.07;
      transform = `perspective(1050px) translate3d(0, ${y.toFixed(2)}px, 0) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
    } else if (mode === "slide-left") {
      const x = -(1 - focus) * 26 - vel * 8;
      const rotZ = -vel * 1.4;
      const scale = 0.95 + focus * 0.05;
      transform = `translate3d(${x.toFixed(2)}px, ${(y * 0.75).toFixed(2)}px, 0) rotateZ(${rotZ.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
    } else if (mode === "slide-right") {
      const x = (1 - focus) * 26 + vel * 8;
      const rotZ = vel * 1.4;
      const scale = 0.95 + focus * 0.05;
      transform = `translate3d(${x.toFixed(2)}px, ${(y * 0.75).toFixed(2)}px, 0) rotateZ(${rotZ.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
    } else if (mode === "zoom") {
      const rotX = vel * 5.5;
      const scale = 0.92 + focus * 0.08 + Math.abs(vel) * 0.012;
      transform = `perspective(1100px) translate3d(0, ${(y * 0.65).toFixed(2)}px, 0) rotateX(${rotX.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
    }

    el.style.transform = transform;
    // Symmetrical softness near both top and bottom edges so scrolling up & down re-animates cleanly.
    const edgeFade = Math.abs(p) > 0.25 ? Math.max(0.58, 1 - (Math.abs(p) - 0.25) * 0.52) : 1;
    el.style.opacity = edgeFade.toFixed(3);
  });

  // Keep ticking while velocity is settling back to rest; go idle once settled.
  if (Math.abs(smoothVelocity) > 0.04 || Math.abs(targetVelocity) > 0.04) {
    rafId = window.requestAnimationFrame(updateAll);
  }
}

function scheduleUpdate() {
  if (rafId) return;
  rafId = window.requestAnimationFrame(updateAll);
}

function onScroll() {
  const y = window.scrollY || 0;
  const delta = y - lastScrollY;
  lastScrollY = y;
  targetVelocity = Math.max(-45, Math.min(45, delta));
  scheduleUpdate();
}

function ensureListeners() {
  if (listenersAttached) return;
  listenersAttached = true;
  lastScrollY = window.scrollY || 0;
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", scheduleUpdate, { passive: true });
}

function cleanupListeners() {
  if (entries.size > 0 || !listenersAttached) return;
  listenersAttached = false;
  if (rafId) {
    window.cancelAnimationFrame(rafId);
    rafId = 0;
  }
  window.removeEventListener("scroll", onScroll);
  window.removeEventListener("resize", scheduleUpdate);
}

export default function ScrollBox({
  children,
  className = "",
  mode = "float",
  speed = 28,
}: {
  children: React.ReactNode;
  className?: string;
  mode?: ScrollMode;
  speed?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (
      typeof window === "undefined" ||
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const entry: Entry = { el, mode, speed };
    entries.add(entry);
    ensureListeners();
    scheduleUpdate();

    return () => {
      entries.delete(entry);
      cleanupListeners();
    };
  }, [mode, speed]);

  return (
    <div ref={ref} className={`will-change-transform ${className}`}>
      {children}
    </div>
  );
}
