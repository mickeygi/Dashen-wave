"use client";

import Link from "next/link";
import VideoCard from "@/components/VideoCard";
import { useFavs, useRecentVideos } from "@/components/Favs";
import type { PublicVideo } from "@/lib/videos";

export default function FavoritesClient({ videos }: { videos: PublicVideo[] }) {
  const { ids, clearFavs } = useFavs();
  const { ids: recentIds, clearRecent } = useRecentVideos();

  // Preserve user's saved order (most recently favorited first).
  const byId = new Map(videos.map((v) => [v.id, v]));
  const list = ids.map((id) => byId.get(id)).filter((v): v is PublicVideo => Boolean(v));
  const recentList = recentIds
    .map((id) => byId.get(id))
    .filter((v): v is PublicVideo => Boolean(v));

  return (
    <div className="space-y-14 py-10">
      <section className="space-y-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-gold">
              Saved Collection
            </p>
            <h1 className="mt-1 font-display text-4xl font-extrabold sm:text-5xl">Favorites</h1>
            <p className="mt-2 text-dim">
              Your saved YouTube music videos, cached on this device.
            </p>
          </div>
          {list.length > 0 && (
            <button
              type="button"
              onClick={clearFavs}
              className="self-start rounded-full border border-white/20 bg-white/5 px-4 py-2 text-xs font-medium text-dim transition-colors hover:border-red-400/50 hover:text-red-300"
            >
              Clear all ({list.length})
            </button>
          )}
        </div>

        {list.length > 0 ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {list.map((v) => (
              <VideoCard key={v.id} video={v} />
            ))}
          </div>
        ) : (
          <div className="glass rounded-3xl p-12 text-center">
            <p className="font-display text-xl font-bold text-mist">No favorite videos yet</p>
            <p className="mt-2 text-sm text-dim">
              Tap the heart icon on any YouTube video card or watch page to save it here.
            </p>
            <Link
              href="/videos"
              className="mt-5 inline-block rounded-full bg-gold px-6 py-2.5 text-sm font-bold text-[#060f1f]"
            >
              Explore Videos
            </Link>
          </div>
        )}
      </section>

      {recentList.length > 0 && (
        <section aria-labelledby="recent-heading" className="space-y-5">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-wave">
                Local History
              </p>
              <h2 id="recent-heading" className="font-display text-2xl font-bold text-mist">
                Recently Watched
              </h2>
            </div>
            <button
              type="button"
              onClick={clearRecent}
              className="text-xs text-dim underline transition-colors hover:text-gold"
            >
              Clear history
            </button>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {recentList.map((v) => (
              <VideoCard key={v.id} video={v} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
