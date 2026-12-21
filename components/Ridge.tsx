"use client";

import { useState } from "react";
import Link from "next/link";
import { YOUTUBE_CHANNEL_URL } from "@/lib/data";

// Mountain skyline built from interactive, animated waveform bars: the Dashen + wave idea.
export default function Ridge() {
  const [hovered, setHovered] = useState<number | null>(null);

  const n = 64;
  const bars = Array.from({ length: n }, (_, i) => {
    const x = i / (n - 1);
    const peak =
      Math.exp(-Math.pow((x - 0.68) / 0.16, 2)) * 0.85 +
      Math.exp(-Math.pow((x - 0.28) / 0.12, 2)) * 0.5 +
      0.12;
    const ripple = 0.06 * Math.sin(i * 1.7) + 0.04 * Math.sin(i * 0.6);
    const raw = Math.max(0.08, Math.min(1, peak + ripple));
    return Number(raw.toFixed(4));
  });

  return (
    <div className="relative animate-float-slow">
      {/* Ambient aura behind the mountain */}
      <div className="pointer-events-none absolute -inset-4 rounded-3xl bg-gradient-to-tr from-wave/20 via-gold/15 to-transparent blur-2xl" />

      <div className="keep-dark glass relative overflow-hidden rounded-2xl p-5 shadow-2xl">
        {/* Top status bar */}
        <div className="mb-3 flex items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2">
            <span className="relative flex h-2.5 w-2.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-wave opacity-75" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-wave" />
            </span>
            <span className="font-medium tracking-wide text-mist/90">DASHEN RIDGE · WAVE VISUAL</span>
          </div>
          <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 text-[11px] text-dim">
            4,550m Peak
          </span>
        </div>

        {/* Interactive SVG waveform mountain */}
        <svg
          viewBox="0 0 640 220"
          role="img"
          aria-label="Mountain ridge drawn as animated sound waves"
          className="h-auto w-full cursor-pointer select-none"
          onMouseLeave={() => setHovered(null)}
        >
          <defs>
            <linearGradient id="peakGold" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#F8D26A" />
              <stop offset="100%" stopColor="#E9B440" />
            </linearGradient>
            <linearGradient id="waveTeal" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#5CE5D0" />
              <stop offset="100%" stopColor="#38C7B2" />
            </linearGradient>
          </defs>
          {bars.map((h, i) => {
            const dist = hovered !== null ? Math.abs(hovered - i) : 99;
            const boost = dist < 5 ? (5 - dist) * 0.035 : 0;
            const finalH = Math.min(1, h + boost);
            const barHeight = Number((finalH * 205).toFixed(2));
            const y = Number((218 - barHeight).toFixed(2));
            const opacity = Number((dist < 5 ? 0.95 : 0.38 + finalH * 0.62).toFixed(3));
            const isGold = finalH > 0.68 || dist < 2;
            const delay = `${((i % 12) * 0.11).toFixed(2)}s`;
            const duration = `${(2.4 + (i % 6) * 0.35).toFixed(2)}s`;

            return (
              <rect
                key={i}
                x={i * 10 + 2}
                y={y}
                width={6}
                height={barHeight}
                rx={3}
                fill={isGold ? "url(#peakGold)" : "url(#waveTeal)"}
                opacity={opacity}
                onMouseEnter={() => setHovered(i)}
                style={{
                  transformOrigin: `${i * 10 + 5}px 218px`,
                  animation: `eq-bar ${duration} ease-in-out ${delay} infinite`,
                }}
                className="transition-all duration-200"
              />
            );
          })}
        </svg>

        {/* Bottom video showcase dock */}
        <div className="mt-3 flex items-center justify-between gap-3 border-t border-white/10 pt-3">
          <div className="min-w-0">
            <a
              href={YOUTUBE_CHANNEL_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="block truncate text-sm font-semibold text-mist transition-colors hover:text-gold"
            >
              Dashen Wave · @dashenwave ↗
            </a>
            <p className="truncate text-xs text-dim">
              Music videos, visualizers &amp; cultural releases
            </p>
          </div>
          <Link
            href="/videos"
            className="shrink-0 rounded-full bg-gold px-4 py-1.5 text-xs font-bold text-[#060f1f] transition-all hover:scale-105 hover:shadow-[0_0_18px_rgba(245,184,61,0.5)]"
          >
            ▶ Watch Videos
          </Link>
        </div>
      </div>
    </div>
  );
}
