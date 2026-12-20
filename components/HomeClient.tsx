"use client";

import Link from "next/link";
import VideoCard from "@/components/VideoCard";
import Reveal from "@/components/Reveal";
import ScrollBox, { type ScrollMode } from "@/components/ScrollBox";
import { useFavs, useRecentVideos } from "@/components/Favs";
import { useLang } from "@/components/Lang";
import { categories } from "@/lib/data";
import type { PublicVideo } from "@/lib/videos";

const moods = [
  { name: "Calm", desc: "Pentatonic warmth & slow horizons", accent: "from-wave/30 to-wave/5 border-wave/30", q: "calm" },
  { name: "Focus", desc: "Steady beats for deep work & study", accent: "from-gold/30 to-gold/5 border-gold/30", q: "focus" },
  { name: "Party", desc: "Upbeat Addis nights & dance mixes", accent: "from-amber-400/30 to-rose-500/10 border-amber-400/30", q: "party" },
  { name: "Romantic", desc: "Soft kirar melodies at dusk", accent: "from-teal-300/25 to-indigo-400/10 border-teal-300/30", q: "romantic" },
];

export default function HomeClient({
  featuredVideo,
  latestVideos,
  categoryCounts,
}: {
  featuredVideo: PublicVideo | null;
  latestVideos: PublicVideo[];
  categoryCounts: Record<string, number>;
}) {
  const { t } = useLang();
  const { ids: recentIds, clearRecent } = useRecentVideos();
  useFavs(); // Keep Favorites synced in memory on /home

  const recentVideos = recentIds
    .map((id) => latestVideos.find((v) => v.id === id))
    .filter((v): v is PublicVideo => Boolean(v))
    .slice(0, 4);

  return (
    <div className="space-y-16 py-10">
      {/* Compact Header Banner */}
      <section className="animate-fade-up flex flex-col justify-between gap-6 border-b border-white/10 pb-8 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-gold">{t("hubEyebrow")}</p>
          <h1 className="mt-1 font-display text-4xl font-extrabold tracking-tight sm:text-5xl">
            {t("hubTitle")}
          </h1>
          <p className="mt-2 max-w-xl text-mist/75">{t("hubSub")}</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link
            href="/videos"
            className="rounded-full bg-[#E9B440] px-5 py-2.5 text-sm font-semibold text-[#0F1623] transition-all hover:shadow-[0_0_24px_rgba(233,180,64,0.4)]"
          >
            {t("videos")}
          </Link>
          <Link
            href="/search"
            className="rounded-full border border-white/20 bg-white/5 px-5 py-2.5 text-sm font-medium text-mist transition-all hover:border-gold/50 hover:bg-white/10"
          >
            {t("search")}
          </Link>
          <Link
            href="/favorites"
            className="rounded-full border border-white/20 bg-white/5 px-5 py-2.5 text-sm font-medium text-mist transition-all hover:border-wave/50 hover:bg-white/10"
          >
            {t("favorites")}
          </Link>
        </div>
      </section>

      {/* Featured Video (never UNVERIFIED) */}
      {featuredVideo && (
        <Reveal>
          <section aria-labelledby="featured-video">
            <div className="mb-4 flex items-end justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-widest text-[#E9B440]">
                  ★ Featured
                </p>
                <h2 id="featured-video" className="font-display text-2xl font-bold">
                  Featured music video
                </h2>
              </div>
              <Link href="/videos" className="text-sm text-dim transition-colors hover:text-[#38C7B2]">
                All videos →
              </Link>
            </div>

            <ScrollBox mode="zoom" speed={24}>
              <Link
                href={`/watch/${featuredVideo.slug}`}
                className="keep-dark glass glass-hover group grid overflow-hidden rounded-3xl md:grid-cols-2"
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
                  <span className="inline-block w-fit rounded-full border border-[#38C7B2]/40 bg-[#38C7B2]/10 px-3 py-0.5 text-xs font-semibold text-[#38C7B2]">
                    {featuredVideo.category}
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
                  <span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[#E9B440]">
                    Watch now →
                  </span>
                </div>
              </Link>
            </ScrollBox>
          </section>
        </Reveal>
      )}

      {/* Latest Music Videos Row */}
      {latestVideos.length > 0 && (
        <Reveal delay={40}>
          <section aria-labelledby="latest-videos">
            <div className="flex items-end justify-between gap-4">
              <h2 id="latest-videos" className="font-display text-2xl font-bold">
                Latest music videos
              </h2>
              <Link href="/videos" className="text-sm text-dim transition-colors hover:text-[#38C7B2]">
                Open video gallery →
              </Link>
            </div>
            <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {latestVideos.map((v, idx) => (
                <ScrollBox key={v.id} mode="tilt" speed={16 + (idx % 4) * 8} className="h-full">
                  <VideoCard video={v} />
                </ScrollBox>
              ))}
            </div>
          </section>
        </Reveal>
      )}

      {/* Recently Watched (from device cache) */}
      {recentVideos.length > 0 && (
        <Reveal delay={50}>
          <section aria-labelledby="recent-home">
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-widest text-wave">
                  Jump Back In
                </p>
                <h2 id="recent-home" className="font-display text-2xl font-bold">
                  Recently watched
                </h2>
              </div>
              <button
                type="button"
                onClick={clearRecent}
                className="text-xs text-dim underline transition-colors hover:text-gold"
              >
                Clear
              </button>
            </div>
            <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {recentVideos.map((v, idx) => (
                <ScrollBox key={v.id} mode="float" speed={14 + (idx % 4) * 6} className="h-full">
                  <VideoCard video={v} />
                </ScrollBox>
              ))}
            </div>
          </section>
        </Reveal>
      )}

      {/* Moods */}
      <Reveal delay={60}>
        <section aria-labelledby="moods">
          <div className="flex items-end justify-between gap-4">
            <h2 id="moods" className="font-display text-2xl font-bold">
              {t("moodsTitle")}
            </h2>
            <Link href="/search" className="text-sm text-dim transition-colors hover:text-gold">
              All filters →
            </Link>
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {moods.map((m, idx) => {
              const mode: ScrollMode =
                idx === 0 ? "slide-left" : idx === 3 ? "slide-right" : "float";
              return (
                <ScrollBox key={m.name} mode={mode} speed={16 + (idx % 2) * 8} className="h-full">
                  <Link
                    href={`/videos?q=${m.q}`}
                    className={`group relative block h-full overflow-hidden rounded-2xl border bg-gradient-to-br p-5 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl ${m.accent}`}
                  >
                    <div className="flex items-center justify-between">
                      <h3 className="font-display text-lg font-bold text-mist">{m.name}</h3>
                      <span className="text-sm opacity-70 transition-transform duration-300 group-hover:translate-x-1">→</span>
                    </div>
                    <p className="mt-1.5 text-sm text-mist/75">{m.desc}</p>
                  </Link>
                </ScrollBox>
              );
            })}
          </div>
        </section>
      </Reveal>

      {/* Browse Video Categories */}
      <Reveal delay={80}>
        <section aria-labelledby="browse">
          <h2 id="browse" className="font-display text-2xl font-bold">
            {t("channelsHubTitle")}
          </h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((c, idx) => {
              const count = categoryCounts[c.dbCategory] ?? 0;
              return (
                <ScrollBox key={c.slug} mode="float" speed={16 + (idx % 3) * 10} className="h-full">
                  <Link
                    href={`/category/${c.slug}`}
                    className="glass glass-hover group relative block h-full overflow-hidden rounded-2xl p-6"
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
                    <p className="mt-2 text-sm text-dim">{c.desc}</p>
                  </Link>
                </ScrollBox>
              );
            })}
          </div>
        </section>
      </Reveal>
    </div>
  );
}
