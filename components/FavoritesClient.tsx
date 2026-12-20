"use client";

import Link from "next/link";
import VideoCard from "@/components/VideoCard";
import { useFavs } from "@/components/Favs";
import type { PublicVideo } from "@/lib/videos";

export default function FavoritesClient({ videos }: { videos: PublicVideo[] }) {
  const { ids } = useFavs();
  const list = videos.filter((v) => ids.includes(v.id));

  return (
    <div className="space-y-8 py-10">
      <div>
        <p className="text-xs font-semibold uppercase tracking-widest text-gold">Saved Collection</p>
        <h1 className="mt-1 font-display text-4xl font-extrabold sm:text-5xl">Favorites</h1>
        <p className="mt-2 text-dim">
          Your saved YouTube music videos, stored on this device.
        </p>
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
            Tap the heart icon on any YouTube video card to save it here.
          </p>
          <Link
            href="/videos"
            className="mt-5 inline-block rounded-full bg-gold px-6 py-2.5 text-sm font-bold text-[#060f1f]"
          >
            Explore Videos
          </Link>
        </div>
      )}
    </div>
  );
}
