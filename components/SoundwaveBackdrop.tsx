"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { useTheme } from "./ThemeProvider";

type WaveDef = {
  freq: number;
  amp: number;
  speed: number;
  phase: number;
  yRatio: number;
  width: number;
  colorKey: "cyan" | "teal" | "gold" | "navy" | "amber";
  alpha: number;
  fillAlpha: number;
};

const WAVES: WaveDef[] = [
  { freq: 0.0042, amp: 58, speed: 0.00085, phase: 0.0, yRatio: 0.44, width: 2.4, colorKey: "teal", alpha: 0.55, fillAlpha: 0.09 },
  { freq: 0.0061, amp: 44, speed: -0.00105, phase: 1.4, yRatio: 0.49, width: 2.0, colorKey: "gold", alpha: 0.52, fillAlpha: 0.06 },
  { freq: 0.0033, amp: 70, speed: 0.00062, phase: 2.8, yRatio: 0.54, width: 1.6, colorKey: "cyan", alpha: 0.36, fillAlpha: 0.05 },
  { freq: 0.0078, amp: 34, speed: 0.00135, phase: 4.1, yRatio: 0.59, width: 1.5, colorKey: "amber", alpha: 0.38, fillAlpha: 0.04 },
  { freq: 0.0049, amp: 52, speed: -0.00074, phase: 5.2, yRatio: 0.66, width: 2.1, colorKey: "navy", alpha: 0.34, fillAlpha: 0.07 },
  { freq: 0.0092, amp: 24, speed: 0.0016, phase: 0.9, yRatio: 0.41, width: 1.2, colorKey: "gold", alpha: 0.28, fillAlpha: 0.02 },
];

type Particle = {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  phase: number;
  isGold: boolean;
};

/**
 * Full-screen, theme-adaptive animated soundwave canvas backdrop for the Landing Page.
 * Renders multi-harmonic sine waves with subtle cursor resonance, bottom horizon
 * equalizer bars, and drifting glowing sound particles in both Dark and Light mode.
 */
export default function SoundwaveBackdrop() {
  const pathname = usePathname();
  const isLanding = pathname === "/";
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { theme } = useTheme();
  const themeRef = useRef(theme);
  themeRef.current = theme;

  useEffect(() => {
    if (!isLanding) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let rafId = 0;
    let hidden = document.hidden;

    // Damped mouse pointer state for smooth wave resonance
    const pointer = {
      x: width * 0.5,
      y: height * 0.5,
      tx: width * 0.5,
      ty: height * 0.5,
      active: 0,
      tActive: 0,
    };

    // Bidirectional scroll-velocity state so waves surge down/up smoothly
    let lastScrollY = window.scrollY || 0;
    let scrollTargetVel = 0;
    let scrollSmoothVel = 0;
    let scrollPhaseOffset = 0;

    const particles: Particle[] = Array.from({ length: 34 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 1.2 + Math.random() * 2.4,
      vx: (Math.random() - 0.5) * 0.24,
      vy: -0.18 - Math.random() * 0.28,
      phase: Math.random() * Math.PI * 2,
      isGold: Math.random() > 0.45,
    }));

    function resize() {
      if (!canvas || !ctx) return;
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function getPalette(isLight: boolean) {
      if (isLight) {
        return {
          cyan: [14, 124, 134] as const,
          teal: [10, 99, 107] as const,
          gold: [196, 128, 10] as const,
          amber: [184, 114, 12] as const,
          navy: [11, 37, 69] as const,
          eqBarA: "rgba(14, 124, 134, 0.24)",
          eqBarB: "rgba(196, 128, 10, 0.26)",
          shadowBoost: 0,
          alphaScale: 0.72,
          fillScale: 0.85,
        };
      }
      return {
        cyan: [127, 227, 234] as const,
        teal: [53, 198, 209] as const,
        gold: [245, 184, 61] as const,
        amber: [232, 163, 23] as const,
        navy: [88, 138, 230] as const,
        eqBarA: "rgba(53, 198, 209, 0.22)",
        eqBarB: "rgba(245, 184, 61, 0.26)",
        shadowBoost: 14,
        alphaScale: 1,
        fillScale: 1,
      };
    }

    function rgb(c: readonly [number, number, number], a: number) {
      return `rgba(${c[0]}, ${c[1]}, ${c[2]}, ${a.toFixed(3)})`;
    }

    function drawFrame(time: number) {
      if (!ctx) return;
      const isLight = themeRef.current === "light";
      const pal = getPalette(isLight);

      ctx.clearRect(0, 0, width, height);

      // Smoothly interpolate pointer position & resonance
      pointer.x += (pointer.tx - pointer.x) * 0.06;
      pointer.y += (pointer.ty - pointer.y) * 0.06;
      pointer.active += (pointer.tActive - pointer.active) * 0.05;

      // Update bidirectional scroll surge (down = positive, up = negative)
      scrollSmoothVel += (scrollTargetVel - scrollSmoothVel) * 0.14;
      scrollTargetVel *= 0.85;
      scrollPhaseOffset += scrollSmoothVel * 0.008;
      const scrollEnergy = Math.min(1, Math.abs(scrollSmoothVel) / 28);

      // 1. Multi-harmonic soundwave ribbons
      const step = Math.max(8, Math.floor(width / 110));
      for (let wi = 0; wi < WAVES.length; wi++) {
        const w = WAVES[wi]!;
        const baseY = height * w.yRatio - scrollSmoothVel * (0.45 + wi * 0.08);
        const c = pal[w.colorKey];

        ctx.beginPath();
        const pts: Array<[number, number]> = [];
        for (let x = -step; x <= width + step; x += step) {
          const norm = x / width;
          // Smooth envelope peaking across the center of the viewport
          const envelope = Math.sin(Math.max(0, Math.min(1, norm)) * Math.PI);
          const dx = x - pointer.x;
          const mouseBoost =
            1 +
            pointer.active *
              0.75 *
              Math.exp(-(dx * dx) / (width * width * 0.045));

          const y =
            baseY +
            (Math.sin(x * w.freq + time * w.speed + w.phase + scrollPhaseOffset * (wi % 2 === 0 ? 1 : -1)) * w.amp +
              Math.sin(x * w.freq * 2.15 - time * w.speed * 1.4 + w.phase * 1.3 - scrollPhaseOffset) * (w.amp * 0.34)) *
              (0.32 + envelope * 0.85) *
              mouseBoost *
              (1 + scrollEnergy * 0.45);

          pts.push([x, y]);
          if (pts.length === 1) {
            ctx.moveTo(x, y);
          } else {
            const prev = pts[pts.length - 2]!;
            const mx = (prev[0] + x) * 0.5;
            const my = (prev[1] + y) * 0.5;
            ctx.quadraticCurveTo(prev[0], prev[1], mx, my);
          }
        }

        // Stroke glowing wave line
        ctx.save();
        ctx.strokeStyle = rgb(c, w.alpha * pal.alphaScale);
        ctx.lineWidth = w.width;
        if (pal.shadowBoost > 0) {
          ctx.shadowBlur = pal.shadowBoost;
          ctx.shadowColor = rgb(c, 0.55);
        }
        ctx.stroke();
        ctx.restore();

        // Soft vertical gradient fill beneath wave
        ctx.lineTo(width + step, height);
        ctx.lineTo(-step, height);
        ctx.closePath();
        const grad = ctx.createLinearGradient(0, baseY - w.amp, 0, height);
        grad.addColorStop(0, rgb(c, w.fillAlpha * pal.fillScale));
        grad.addColorStop(0.65, rgb(c, w.fillAlpha * 0.25 * pal.fillScale));
        grad.addColorStop(1, rgb(c, 0));
        ctx.fillStyle = grad;
        ctx.fill();
      }

      // 2. Subtle horizon equalizer spectrum bars along the bottom
      const barCount = Math.min(72, Math.max(28, Math.floor(width / 22)));
      const barGap = width / barCount;
      const barW = Math.max(2.5, Math.min(6, barGap * 0.38));
      for (let i = 0; i < barCount; i++) {
        const bx = i * barGap + (barGap - barW) * 0.5;
        const norm = i / (barCount - 1);
        const centerWeight = 0.35 + Math.sin(norm * Math.PI) * 0.85;
        const waveVal =
          Math.abs(Math.sin(time * 0.0018 + i * 0.34)) * 0.65 +
          Math.abs(Math.cos(time * 0.0011 - i * 0.21)) * 0.35;
        const bh = (10 + waveVal * 68) * centerWeight;
        ctx.fillStyle = i % 3 === 0 ? pal.eqBarB : pal.eqBarA;
        ctx.beginPath();
        ctx.roundRect(bx, height - bh, barW, bh, 3);
        ctx.fill();
      }

      // 3. Drifting glowing sound particles
      for (const p of particles) {
        if (!prefersReduced) {
          p.x += p.vx;
          p.y += p.vy;
          if (p.y < -12) {
            p.y = height + 12;
            p.x = Math.random() * width;
          }
          if (p.x < -12) p.x = width + 12;
          if (p.x > width + 12) p.x = -12;
        }
        const twinkle = 0.45 + 0.55 * Math.sin(time * 0.002 + p.phase);
        const color = p.isGold ? pal.gold : pal.teal;
        ctx.fillStyle = rgb(color, (isLight ? 0.35 : 0.55) * twinkle);
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    function loop(now: number) {
      if (!hidden) {
        drawFrame(now);
      }
      rafId = window.requestAnimationFrame(loop);
    }

    function onMove(e: PointerEvent) {
      pointer.tx = e.clientX;
      pointer.ty = e.clientY;
      pointer.tActive = 1;
    }

    function onLeave() {
      pointer.tActive = 0;
    }

    function onScroll() {
      const y = window.scrollY || 0;
      const delta = y - lastScrollY;
      lastScrollY = y;
      scrollTargetVel = Math.max(-42, Math.min(42, delta));
    }

    function onVisibility() {
      hidden = document.hidden;
    }

    resize();
    if (prefersReduced) {
      drawFrame(0);
    } else {
      rafId = window.requestAnimationFrame(loop);
    }

    window.addEventListener("resize", resize);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [isLanding]);

  if (!isLanding) return null;

  return (
    <div
      className="pointer-events-none fixed inset-0 -z-[5] overflow-hidden"
      aria-hidden="true"
    >
      {/* Subtle theme-adaptive radial resonance glow behind waves */}
      <div
        className={`absolute left-1/2 top-1/2 h-[65vh] w-[95vw] -translate-x-1/2 -translate-y-1/2 rounded-full blur-[120px] transition-opacity duration-500 ${
          theme === "light"
            ? "bg-[radial-gradient(ellipse,rgba(14,124,134,0.16),rgba(196,128,10,0.10)_55%,transparent_80%)]"
            : "bg-[radial-gradient(ellipse,rgba(53,198,209,0.18),rgba(245,184,61,0.11)_55%,transparent_80%)]"
        }`}
      />
      <canvas ref={canvasRef} className="block h-full w-full" />
    </div>
  );
}
