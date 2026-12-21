import Link from "next/link";
import VideoCard from "@/components/VideoCard";
import { VIDEO_CATEGORIES } from "@/lib/validators";
import { YOUTUBE_SUBSCRIBE_URL } from "@/lib/data";
import { getPublishedVideos } from "@/lib/videos";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Music Videos & Visualizers",
  description:
    "Watch Dashen Wave music videos, lyric videos, visualizers, animations, and traditional Ethiopian sessions hosted on YouTube.",
};

type SearchParams = {
  category?: string;
  q?: string;
  page?: string;
};

export default async function VideosPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const resolved = await searchParams;
  const category = resolved.category?.trim() || "All";
  const q = resolved.q?.trim() || "";
  const page = Number(resolved.page || "1") || 1;

  const { videos, total, totalPages, page: currentPage } = await getPublishedVideos({
    category,
    q,
    page,
    pageSize: 9,
  });

  function buildHref(overrides: Partial<{ category: string; q: string; page: number }>) {
    const params = new URLSearchParams();
    const nextCategory = overrides.category ?? category;
    const nextQ = overrides.q ?? q;
    const nextPage = overrides.page ?? 1;
    if (nextCategory && nextCategory !== "All") params.set("category", nextCategory);
    if (nextQ) params.set("q", nextQ);
    if (nextPage > 1) params.set("page", String(nextPage));
    const qs = params.toString();
    return qs ? `/videos?${qs}` : "/videos";
  }

  const filterCategories = ["All", ...VIDEO_CATEGORIES];

  return (
    <div className="space-y-8 py-10">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-[#38C7B2]">
            YouTube Showcase
          </p>
          <h1 className="mt-1 font-display text-4xl font-extrabold sm:text-5xl">
            Videos &amp; Visualizers
          </h1>
          <p className="mt-2 max-w-xl text-dim">
            Watch Dashen Wave releases, lyric videos, and cultural sessions embedded cleanly from YouTube.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <a
            href={YOUTUBE_SUBSCRIBE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full border border-red-500/45 bg-red-500/15 px-4 py-2 text-xs font-semibold text-red-300 transition-colors hover:bg-red-500/25"
          >
            <span aria-hidden="true">▶</span>
            <span>Subscribe on YouTube ↗</span>
          </a>
          <p className="text-xs text-dim tabular-nums">
            {total} {total === 1 ? "video" : "videos"}
          </p>
        </div>
      </div>

      {/* Search form */}
      <form action="/videos" method="GET" className="flex flex-col gap-3 sm:flex-row">
        {category !== "All" && <input type="hidden" name="category" value={category} />}
        <input
          type="search"
          name="q"
          defaultValue={q}
          placeholder="Search videos by title, channel, genre, or tag…"
          aria-label="Search videos"
          className="flex-1 rounded-full border border-white/15 bg-ink/80 px-5 py-3 text-sm text-mist placeholder:text-dim/60 focus:border-[#E9B440] focus:outline-none"
        />
        <button
          type="submit"
          className="rounded-full bg-[#E9B440] px-6 py-3 text-sm font-bold text-[#0F1623] transition-all hover:shadow-[0_0_24px_rgba(233,180,64,0.4)]"
        >
          Search
        </button>
        {(q || category !== "All") && (
          <Link
            href="/videos"
            className="inline-flex items-center justify-center rounded-full border border-white/20 px-5 py-3 text-sm text-mist hover:bg-white/10"
          >
            Reset
          </Link>
        )}
      </form>

      {/* Category Filter Pills */}
      <div className="flex flex-wrap gap-2" role="navigation" aria-label="Filter videos by category">
        {filterCategories.map((c) => {
          const active = category === c;
          return (
            <Link
              key={c}
              href={buildHref({ category: c, page: 1 })}
              className={`rounded-full px-4 py-2 text-xs font-semibold transition-all ${
                active
                  ? "bg-[#38C7B2] text-[#0F1623] shadow-[0_0_20px_rgba(56,199,178,0.35)]"
                  : "border border-white/15 bg-white/5 text-mist hover:border-[#38C7B2]/60"
              }`}
            >
              {c}
            </Link>
          );
        })}
      </div>

      {/* Responsive Grid */}
      {videos.length === 0 ? (
        <div className="glass rounded-3xl p-12 text-center">
          <p className="font-display text-xl font-bold text-mist">No videos found</p>
          <p className="mt-2 text-sm text-dim">
            Try clearing your search or choosing another category.
          </p>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {videos.map((v) => (
            <VideoCard key={v.id} video={v} />
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <nav aria-label="Pagination" className="flex items-center justify-center gap-3 pt-4">
          {currentPage > 1 ? (
            <Link
              href={buildHref({ page: currentPage - 1 })}
              className="rounded-full border border-white/20 bg-white/5 px-4 py-2 text-sm font-medium text-mist hover:border-[#E9B440]"
            >
              ← Previous
            </Link>
          ) : (
            <span className="rounded-full border border-white/10 px-4 py-2 text-sm text-dim/50">
              ← Previous
            </span>
          )}

          <span className="text-sm text-dim tabular-nums">
            Page {currentPage} of {totalPages}
          </span>

          {currentPage < totalPages ? (
            <Link
              href={buildHref({ page: currentPage + 1 })}
              className="rounded-full border border-white/20 bg-white/5 px-4 py-2 text-sm font-medium text-mist hover:border-[#E9B440]"
            >
              Next →
            </Link>
          ) : (
            <span className="rounded-full border border-white/10 px-4 py-2 text-sm text-dim/50">
              Next →
            </span>
          )}
        </nav>
      )}
    </div>
  );
}
