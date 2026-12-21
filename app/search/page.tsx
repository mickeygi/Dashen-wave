import Link from "next/link";
import VideoCard from "@/components/VideoCard";
import SearchHistory from "@/components/SearchHistory";
import { VIDEO_CATEGORIES } from "@/lib/validators";
import { getPublishedVideos } from "@/lib/videos";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Search Videos",
  description: "Search Dashen Wave YouTube music videos, lyric videos, visualizers, and cultural sessions.",
};

const moods = ["calm", "focus", "party", "romantic", "ethio-jazz", "study"];

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string }>;
}) {
  const resolved = await searchParams;
  const q = resolved.q?.trim() || "";
  const category = resolved.category?.trim() || "All";

  const { videos, total } = await getPublishedVideos({
    q,
    category,
    page: 1,
    pageSize: 24,
  });

  return (
    <div className="space-y-8 py-10">
      <div>
        <p className="text-xs font-semibold uppercase tracking-widest text-gold">Library Search</p>
        <h1 className="mt-1 font-display text-4xl font-extrabold sm:text-5xl">Search Videos</h1>
        <p className="mt-2 max-w-xl text-dim">
          Find YouTube music videos, visualizers, channels, genres, moods, and tags.
        </p>
      </div>

      <form action="/search" method="GET" className="flex flex-col gap-3 sm:flex-row">
        <input
          type="search"
          name="q"
          defaultValue={q}
          placeholder="Search title, channel, genre, mood, or tag…"
          aria-label="Search videos"
          className="flex-1 rounded-full border border-white/15 bg-ink/80 px-5 py-3.5 text-sm text-mist placeholder:text-dim/60 focus:border-gold focus:outline-none"
        />
        <select
          name="category"
          defaultValue={category}
          aria-label="Category"
          className="rounded-full border border-white/15 bg-ink/80 px-4 py-3.5 text-sm text-mist focus:border-gold focus:outline-none"
        >
          <option value="All" className="bg-ink">All Categories</option>
          {VIDEO_CATEGORIES.map((c) => (
            <option key={c} value={c} className="bg-ink">{c}</option>
          ))}
        </select>
        <button
          type="submit"
          className="rounded-full bg-gold px-7 py-3.5 text-sm font-bold text-[#060f1f] transition-all hover:shadow-[0_0_24px_rgba(245,184,61,0.45)]"
        >
          Search
        </button>
      </form>

      {/* Quick mood/tag chips */}
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <span className="text-dim">Try:</span>
        {moods.map((m) => (
          <Link
            key={m}
            href={`/search?q=${encodeURIComponent(m)}`}
            className="rounded-full border border-white/15 bg-white/5 px-3 py-1.5 font-medium text-mist/85 capitalize transition-colors hover:border-wave hover:text-wave"
          >
            {m}
          </Link>
        ))}
        {(q || category !== "All") && (
          <Link href="/search" className="ml-2 text-gold underline">
            Clear search
          </Link>
        )}
      </div>

      {/* Cached Recent Searches */}
      <SearchHistory activeQuery={q} />

      <p className="text-xs text-dim tabular-nums">
        {total} {total === 1 ? "result" : "results"}
        {q ? ` for “${q}”` : ""}
      </p>

      {videos.length > 0 ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {videos.map((v) => (
            <VideoCard key={v.id} video={v} />
          ))}
        </div>
      ) : (
        <div className="glass rounded-3xl p-12 text-center">
          <p className="font-display text-xl font-bold text-mist">No videos matched</p>
          <p className="mt-2 text-sm text-dim">
            Try another keyword or browse all published videos.
          </p>
          <Link
            href="/videos"
            className="mt-5 inline-block rounded-full bg-wave px-6 py-2.5 text-sm font-bold text-[#060f1f]"
          >
            Browse All Videos
          </Link>
        </div>
      )}
    </div>
  );
}
