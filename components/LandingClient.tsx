"use client";

import Link from "next/link";
import Ridge from "@/components/Ridge";
import VideoCard from "@/components/VideoCard";
import Reveal from "@/components/Reveal";
import ScrollBox, { type ScrollMode } from "@/components/ScrollBox";
import SpotlightCard from "@/components/SpotlightCard";
import { useLang } from "@/components/Lang";
import { categories, YOUTUBE_CHANNEL_URL, YOUTUBE_SUBSCRIBE_URL } from "@/lib/data";
import type { PublicVideo } from "@/lib/videos";

const marqueeItems = [
  "Tizita · ትዝታ",
  "Ethio-Jazz",
  "Bati · ባቲ",
  "Ambient Soundscapes",
  "Ambassel · አምባሰል",
  "Kirar & Masinko",
  "Anchihoye · አንቺሆዬ",
  "Afrobeat Grooves",
  "Highland Lo-Fi",
];

const marqueeItemsRev = [
  "4,550m Ras Dashen",
  "YouTube Visualizers",
  "24/7 Focus Mixes",
  "Ethiopian Highlands",
  "Studio Originals",
  "Ethiopian Pentatonic",
  "Stream · Enjoy · Inspire",
];

const qenetModes = [
  {
    name: "Tizita",
    am: "ትዝታ",
    tag: "Nostalgia & Memory",
    desc: "Warm, reflective pentatonic intervals that evoke highland sunsets and timeless storytelling.",
    accent: "accent-amber border-gold/30",
    dot: "bg-gold",
  },
  {
    name: "Bati",
    am: "ባቲ",
    tag: "Soul & Warmth",
    desc: "Expressive, lyrical progressions bridging traditional acoustic instruments with modern Ethio-jazz.",
    accent: "accent-teal border-wave/30",
    dot: "bg-wave",
  },
  {
    name: "Ambassel",
    am: "አምባሰል",
    tag: "Mountain Air",
    desc: "Meditative, open-spaced melodies suited for deep focus, ambient textures, and long study mixes.",
    accent: "accent-sky border-amber-300/25",
    dot: "bg-amber-300",
  },
  {
    name: "Anchihoye",
    am: "አንቺሆዬ",
    tag: "Rhythm & Celebration",
    desc: "Vibrant, energetic tonalities driving upbeat Afro-electronic grooves and weekend dance sessions.",
    accent: "accent-violet border-teal-300/25",
    dot: "bg-teal-300",
  },
];

const steps = [
  {
    num: "01",
    title: "Cultural Inspiration",
    desc: "Every composition starts with Ethiopian pentatonic scales, traditional instrument timbres, and highland atmosphere.",
  },
  {
    num: "02",
    title: "Studio Production",
    desc: "Crafted melodies, ambient textures, and hour-long mixes tuned for focus, calm, or celebration.",
  },
  {
    num: "03",
    title: "Seamless Streaming",
    desc: "Every track and visualizer streams directly from YouTube anywhere on desktop or mobile.",
  },
];

const stars = [
  { top: "10%", left: "6%", delay: "0s" },
  { top: "22%", left: "44%", delay: "1.2s" },
  { top: "14%", left: "88%", delay: "2.1s" },
  { top: "68%", left: "12%", delay: "0.8s" },
  { top: "75%", left: "52%", delay: "1.9s" },
];

export default function LandingClient({
  featuredVideo,
  latestVideos,
  categoryCounts,
}: {
  featuredVideo: PublicVideo | null;
  latestVideos: PublicVideo[];
  categoryCounts: Record<string, number>;
}) {
  const { t } = useLang();

  return (
    <div className="space-y-28 pb-10">
      {/* 1. Full-Height Animated Hero */}
      <section className="relative grid min-h-[84vh] items-center gap-12 pt-10 pb-12 lg:grid-cols-[1.08fr_1fr] xl:gap-16">
        <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden" aria-hidden="true">
          {stars.map((s, i) => (
            <span
              key={i}
              style={{ top: s.top, left: s.left, animationDelay: s.delay }}
              className="anim-star-twinkle absolute h-1.5 w-1.5 rounded-full bg-gold/80 shadow-[0_0_10px_#f5b83d]"
            />
          ))}
          <div className="anim-beam-sweep absolute -left-1/4 top-1/3 h-40 w-[140%] bg-gradient-to-r from-transparent via-wave/10 to-transparent blur-2xl" />
        </div>

        <div>
          <div
            className="anim-rise inline-flex items-center gap-2 rounded-full border border-gold/35 bg-gold/10 px-4 py-1.5 text-xs font-semibold tracking-wide text-gold shadow-[0_0_24px_rgba(245,184,61,0.18)]"
            style={{ animationDelay: "40ms" }}
          >
            <span className="h-2 w-2 rounded-full bg-gold animate-pulse" />
            <span>{t("heroBadge")}</span>
          </div>

          <h1 className="mt-6 font-display text-5xl font-extrabold leading-[1.03] tracking-tight sm:text-6xl lg:text-7xl">
            <span className="anim-word inline-block" style={{ animationDelay: "100ms" }}>
              {t("heroTitle1")}{" "}
            </span>
            <span
              className="anim-word text-gradient shimmer-text inline-block"
              style={{ animationDelay: "280ms" }}
            >
              {t("heroTitle2")}
            </span>
          </h1>

          <p
            className="anim-rise mt-6 max-w-2xl text-lg leading-relaxed text-mist/80 sm:text-xl"
            style={{ animationDelay: "420ms" }}
          >
            {t("heroSub")}
          </p>

          <div
            className="anim-rise mt-9 flex flex-wrap items-center gap-4"
            style={{ animationDelay: "540ms" }}
          >
            <Link
              href="/home"
              className="gradient-border group inline-flex items-center gap-2.5 rounded-full bg-gold px-7 py-4 text-base font-bold text-ink shadow-[0_0_32px_rgba(245,184,61,0.4)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_0_50px_rgba(245,184,61,0.7)] active:scale-95"
            >
              <span>{t("ctaLaunch")}</span>
              <span className="transition-transform duration-300 group-hover:translate-x-1.5">→</span>
            </Link>
            <Link
              href="/videos"
              className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-7 py-4 text-base font-medium text-mist backdrop-blur transition-all duration-300 hover:-translate-y-1 hover:border-wave/60 hover:bg-white/10"
            >
              <span>{t("ctaExplore")}</span>
            </Link>
          </div>

          <div
            className="anim-rise mt-12 grid grid-cols-3 gap-4 border-t border-white/10 pt-7"
            style={{ animationDelay: "660ms" }}
          >
            <a
              href={YOUTUBE_CHANNEL_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="block transition-transform duration-300 hover:-translate-y-0.5"
            >
              <p className="font-display text-2xl font-bold text-gold hover:underline">YouTube ↗</p>
              <p className="text-xs text-dim">{t("statYouTube")}</p>
            </a>
            <div className="transition-transform duration-300 hover:-translate-y-0.5">
              <p className="font-display text-2xl font-bold text-wave">4 Qenet</p>
              <p className="text-xs text-dim">{t("statQenet")}</p>
            </div>
            <div className="transition-transform duration-300 hover:-translate-y-0.5">
              <p className="font-display text-2xl font-bold text-mist">{t("statFree")}</p>
              <p className="text-xs text-dim">{t("statFreeSub")}</p>
            </div>
          </div>
        </div>

        <div className="anim-rise relative" style={{ animationDelay: "280ms" }}>
          <svg
            viewBox="0 0 400 400"
            aria-hidden="true"
            className="pointer-events-none absolute -inset-8 -z-10 h-[calc(100%+4rem)] w-[calc(100%+4rem)] opacity-35"
          >
            <circle
              cx="200"
              cy="200"
              r="180"
              fill="none"
              stroke="#35c6d1"
              strokeWidth="1"
              strokeDasharray="6 10"
              className="anim-orbit"
            />
            <circle
              cx="200"
              cy="200"
              r="145"
              fill="none"
              stroke="#f5b83d"
              strokeWidth="1"
              strokeDasharray="4 14"
              className="anim-orbit-rev"
            />
          </svg>
          <Ridge />
        </div>

        <a
          href="#latest-releases"
          aria-label="Scroll to latest videos"
          className="anim-bounce-y absolute bottom-0 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-1 text-xs text-dim transition-colors hover:text-gold md:flex"
        >
          <span>Scroll</span>
          <span>↓</span>
        </a>
      </section>

      {/* 2. Full-Bleed Dual Kinetic Marquee */}
      <section
        aria-label="Featured scales and genres"
        className="keep-dark marquee-group marquee-mask relative left-1/2 w-screen -translate-x-1/2 space-y-2.5 overflow-hidden border-y border-white/10 bg-[#081830]/95 py-4 backdrop-blur"
      >
        <div className="anim-marquee flex w-max items-center gap-10 whitespace-nowrap text-sm font-medium tracking-wide text-dim">
          {[...marqueeItems, ...marqueeItems].map((item, idx) => (
            <span key={idx} className="flex items-center gap-10">
              <span className="transition-colors hover:text-gold">{item}</span>
              <span className="text-gold/60">✦</span>
            </span>
          ))}
        </div>
        <div className="anim-marquee-rev flex w-max items-center gap-10 whitespace-nowrap text-xs font-medium tracking-widest uppercase text-wave/80">
          {[...marqueeItemsRev, ...marqueeItemsRev].map((item, idx) => (
            <span key={idx} className="flex items-center gap-10">
              <span className="transition-colors hover:text-mist">{item}</span>
              <span className="text-wave/50">◈</span>
            </span>
          ))}
        </div>
      </section>

      {/* 3. Featured & Latest Music Videos (from DB) */}
      {(featuredVideo || latestVideos.length > 0) && (
        <Reveal>
          <section id="latest-releases" aria-labelledby="hear-heading" className="space-y-8">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="text-xs font-semibold uppercase tracking-widest text-gold">
                  {t("previewEyebrow")}
                </p>
                <h2 id="hear-heading" className="mt-1.5 font-display text-3xl font-bold sm:text-4xl">
                  Latest music videos
                </h2>
                <p className="mt-2 max-w-xl text-dim">
                  Watch official YouTube releases straight from Dashen Wave.
                </p>
              </div>
              <Link
                href="/videos"
                className="inline-flex items-center gap-2 self-start rounded-full border border-white/15 bg-white/5 px-5 py-2.5 text-sm font-medium text-mist transition-all hover:-translate-y-0.5 hover:border-gold/50 hover:text-gold"
              >
                {t("openLibrary")}
              </Link>
            </div>

            {featuredVideo && (
              <ScrollBox mode="zoom" speed={24}>
                <Link
                  href={`/watch/${featuredVideo.slug}`}
                  className="glass glass-hover group grid overflow-hidden rounded-3xl md:grid-cols-2"
                >
                  <div className="relative aspect-video w-full overflow-hidden bg-black md:aspect-auto md:min-h-[260px]">
                    <img
                      src={featuredVideo.thumbnailUrl}
                      alt={featuredVideo.title}
                      className="h-full w-full object-cover opacity-90 transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 flex items-center justify-center bg-black/25 transition-colors group-hover:bg-black/10">
                      <span className="flex h-16 w-16 items-center justify-center rounded-full bg-[#E9B440] text-xl font-bold text-[#0F1623] shadow-[0_0_32px_rgba(233,180,64,0.65)] transition-transform duration-300 group-hover:scale-110">
                        ▶
                      </span>
                    </div>
                  </div>
                  <div className="flex flex-col justify-center p-6 sm:p-8">
                    <span className="inline-block w-fit rounded-full bg-[#E9B440]/20 px-3 py-0.5 text-xs font-semibold text-[#E9B440]">
                      ★ Featured · {featuredVideo.category}
                    </span>
                    <h3 className="mt-3 font-display text-2xl font-bold text-mist transition-colors group-hover:text-[#E9B440] sm:text-3xl">
                      {featuredVideo.title}
                    </h3>
                    <p className="mt-1 text-sm text-dim">
                      {featuredVideo.channelName || "Dashen Wave"}
                    </p>
                    {featuredVideo.description && (
                      <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-mist/80">
                        {featuredVideo.description}
                      </p>
                    )}
                    <span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[#38C7B2]">
                      Watch on Dashen Wave →
                    </span>
                  </div>
                </Link>
              </ScrollBox>
            )}

            {latestVideos.length > 0 && (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {latestVideos.map((v, idx) => (
                  <ScrollBox key={v.id} mode="tilt" speed={18 + (idx % 4) * 8} className="h-full">
                    <VideoCard video={v} />
                  </ScrollBox>
                ))}
              </div>
            )}
          </section>
        </Reveal>
      )}

      {/* 5. Qenet Modes */}
      <Reveal delay={60}>
        <section aria-labelledby="qenet">
          <div className="text-center">
            <p className="text-xs font-semibold uppercase tracking-widest text-wave">{t("qenetEyebrow")}</p>
            <h2 id="qenet" className="mt-2 font-display text-3xl font-bold sm:text-4xl">
              {t("qenetTitle")}
            </h2>
            <p className="mx-auto mt-3 max-w-2xl text-dim">{t("qenetSub")}</p>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {qenetModes.map((q, idx) => {
              const mode: ScrollMode =
                idx === 0 ? "slide-left" : idx === 3 ? "slide-right" : "tilt";
              return (
                <ScrollBox key={q.name} mode={mode} speed={18 + (idx % 2) * 10} className="h-full">
                  <SpotlightCard className={`glass glass-hover group h-full rounded-2xl p-6 ${q.accent}`}>
                    <div className="flex items-center justify-between">
                      <span className={`h-2.5 w-2.5 rounded-full transition-transform duration-300 group-hover:scale-150 ${q.dot}`} />
                      <span className="font-display text-lg font-bold text-mist/60 transition-colors group-hover:text-gold">
                        {q.am}
                      </span>
                    </div>
                    <h3 className="mt-4 font-display text-2xl font-bold text-mist">{q.name}</h3>
                    <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-gold/90">{q.tag}</p>
                    <p className="mt-3 text-sm leading-relaxed text-mist/75">{q.desc}</p>
                  </SpotlightCard>
                </ScrollBox>
              );
            })}
          </div>
        </section>
      </Reveal>

      {/* 6. Studio Pipeline */}
      <Reveal delay={80}>
        <section aria-labelledby="how" className="keep-dark glass relative overflow-hidden rounded-3xl p-8 sm:p-12">
          <div className="anim-float pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-wave/15 blur-3xl" />
          <div className="anim-float-slow pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-gold/10 blur-3xl" />
          <div className="text-center">
            <p className="text-xs font-semibold uppercase tracking-widest text-gold">{t("pipelineEyebrow")}</p>
            <h2 id="how" className="mt-2 font-display text-3xl font-bold sm:text-4xl">
              {t("pipelineTitle")}
            </h2>
          </div>

          <div className="relative mt-10 grid gap-8 md:grid-cols-3">
            {steps.map((s, idx) => (
              <ScrollBox key={s.num} mode="tilt" speed={16 + idx * 10} className="h-full">
                <SpotlightCard
                  className="accent-teal h-full rounded-2xl border border-white/10 bg-ink/60 p-6 transition-all duration-300 hover:-translate-y-1 hover:border-gold/40"
                >
                  <span className="text-gradient shimmer-text inline-block font-display text-3xl font-extrabold">
                    {s.num}
                  </span>
                  <h3 className="mt-3 font-display text-xl font-bold text-mist">{s.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-dim">{s.desc}</p>
                </SpotlightCard>
              </ScrollBox>
            ))}
          </div>
        </section>
      </Reveal>

      {/* 7. Channels */}
      <Reveal delay={90}>
        <section aria-labelledby="channels">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-wave">{t("channelsEyebrow")}</p>
              <h2 id="channels" className="mt-1.5 font-display text-3xl font-bold sm:text-4xl">
                {t("channelsTitle")}
              </h2>
            </div>
            <Link href="/videos" className="text-sm font-medium text-wave hover:underline">
              {t("watchVis")}
            </Link>
          </div>

          <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((c, idx) => {
              const count = categoryCounts[c.dbCategory] ?? 0;
              return (
                <ScrollBox key={c.slug} mode="float" speed={16 + (idx % 3) * 10} className="h-full">
                  <Link
                    href={`/category/${c.slug}`}
                    className="glass glass-hover spotlight accent-teal group relative block h-full overflow-hidden rounded-2xl p-6"
                  >
                    <div
                      className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${
                        idx % 2 === 0 ? "from-gold to-wave" : "from-wave to-gold"
                      } opacity-60 transition-opacity duration-300 group-hover:opacity-100`}
                    />
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-display text-lg font-semibold text-mist transition-colors group-hover:text-gold">
                        {c.name}
                      </h3>
                      <span className="shrink-0 rounded-full border border-white/15 bg-white/5 px-2.5 py-0.5 text-[11px] font-medium text-wave tabular-nums">
                        {count} {count === 1 ? "video" : "videos"}
                      </span>
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-dim">{c.desc}</p>
                  </Link>
                </ScrollBox>
              );
            })}
          </div>
        </section>
      </Reveal>

      {/* 8. Membership */}
      <Reveal delay={100}>
        <section aria-labelledby="tiers">
          <div className="text-center">
            <p className="text-xs font-semibold uppercase tracking-widest text-gold">{t("tiersEyebrow")}</p>
            <h2 id="tiers" className="mt-2 font-display text-3xl font-bold sm:text-4xl">
              {t("tiersTitle")}
            </h2>
          </div>

          <div className="mt-8 grid gap-6 md:grid-cols-2">
            <ScrollBox mode="slide-left" speed={22} className="h-full">
              <SpotlightCard className="glass glass-hover accent-teal h-full rounded-3xl p-8">
                <p className="text-xs font-semibold uppercase tracking-wider text-dim">Free Listener</p>
                <p className="mt-2 font-display text-3xl font-extrabold text-mist">
                  $0 <span className="text-sm font-normal text-dim">/ forever</span>
                </p>
                <ul className="mt-6 space-y-3 text-sm text-mist/80">
                  <li>✓ Full access to YouTube music videos &amp; visualizers</li>
                  <li>✓ Ethiopian traditional &amp; cultural releases</li>
                  <li>✓ Light &amp; dark mode + local favorites</li>
                </ul>
                <Link
                  href="/home"
                  className="mt-8 inline-block rounded-full border border-white/20 px-6 py-3 text-sm font-semibold text-mist transition-all hover:-translate-y-0.5 hover:border-gold hover:text-gold"
                >
                  Start listening free
                </Link>
              </SpotlightCard>
            </ScrollBox>

            <ScrollBox mode="slide-right" speed={22} className="h-full">
              <div className="keep-dark keep-dark-surface gradient-border relative h-full overflow-hidden rounded-3xl bg-gradient-to-br from-slate2 via-slate2/90 to-ink p-8 shadow-[0_0_45px_-12px_rgba(245,184,61,0.35)] transition-transform duration-300 hover:-translate-y-1">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-semibold uppercase tracking-wider text-gold">Dashen Wave+</p>
                  <span className="rounded-full bg-gold/20 px-3 py-0.5 text-xs font-semibold text-gold animate-pulse">
                    Coming Soon
                  </span>
                </div>
                <p className="mt-2 font-display text-3xl font-extrabold text-mist">Studio Tier</p>
                <ul className="mt-6 space-y-3 text-sm text-mist/85">
                  <li>✦ Lossless FLAC &amp; extended 2-hour focus sessions</li>
                  <li>✦ Offline downloads &amp; high-res visualizers</li>
                  <li>✦ Early access to new Qenet studio packs</li>
                </ul>
                <Link
                  href="/premium"
                  className="mt-8 inline-block rounded-full bg-gold px-6 py-3 text-sm font-bold text-ink transition-all hover:-translate-y-0.5 hover:shadow-[0_0_24px_rgba(245,184,61,0.55)]"
                >
                  View Premium details →
                </Link>
              </div>
            </ScrollBox>
          </div>
        </section>
      </Reveal>

      {/* 9. Grand Finale CTA */}
      <Reveal delay={120}>
        <ScrollBox mode="zoom" speed={24}>
          <section className="keep-dark glass relative overflow-hidden rounded-3xl p-10 text-center sm:p-14">
          <div className="anim-float pointer-events-none absolute -left-20 -top-20 h-72 w-72 rounded-full bg-gold/15 blur-3xl" />
          <div className="anim-float-slow pointer-events-none absolute -bottom-20 -right-20 h-72 w-72 rounded-full bg-wave/15 blur-3xl" />
          <svg
            viewBox="0 0 1200 120"
            preserveAspectRatio="none"
            aria-hidden="true"
            className="anim-wave-sway pointer-events-none absolute inset-x-0 bottom-0 h-20 w-[104%] opacity-20"
          >
            <path
              d="M0,60 C240,120 480,0 720,60 C960,120 1080,20 1200,50 L1200,120 L0,120 Z"
              fill="url(#waveGrad)"
            />
            <defs>
              <linearGradient id="waveGrad" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#f5b83d" />
                <stop offset="100%" stopColor="#35c6d1" />
              </linearGradient>
            </defs>
          </svg>

          <div className="relative mx-auto max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-widest text-wave">{t("finaleEyebrow")}</p>
            <h2 className="mt-3 font-display text-3xl font-extrabold sm:text-5xl">
              {t("finaleTitlePrefix")}{" "}
              <span className="text-gradient shimmer-text">Dashen Wave</span> {t("finaleTitleSuffix")}
            </h2>
            <p className="mt-4 text-base text-mist/80 sm:text-lg">{t("finaleSub")}</p>
            <div className="mt-8 flex flex-wrap justify-center gap-4">
              <Link
                href="/home"
                className="gradient-border rounded-full bg-gold px-8 py-4 text-base font-bold text-ink shadow-[0_0_32px_rgba(245,184,61,0.4)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_0_48px_rgba(245,184,61,0.7)]"
              >
                {t("enterHome")}
              </Link>
              <a
                href={YOUTUBE_SUBSCRIBE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-red-500/45 bg-red-500/15 px-7 py-4 text-base font-semibold text-red-200 transition-all hover:-translate-y-0.5 hover:bg-red-500/25"
              >
                <span aria-hidden="true">▶</span>
                <span>Subscribe on YouTube ↗</span>
              </a>
              <Link
                href="/rights"
                className="rounded-full border border-white/20 bg-white/5 px-7 py-4 text-base font-medium text-mist transition-all hover:-translate-y-0.5 hover:border-white/40 hover:bg-white/10"
              >
                {t("rightsLink")}
              </Link>
            </div>
          </div>
        </section>
        </ScrollBox>
      </Reveal>
    </div>
  );
}
