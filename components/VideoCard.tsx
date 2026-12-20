"use client";

import Link from "next/link";
import type { PublicVideo } from "@/lib/videos";
import { useFavs } from "./Favs";

export default function VideoCard({ video }: { video: PublicVideo }) {
  const { ids, toggle } = useFavs();
  const fav = ids.includes(video.id);

  return (
    <Link
      href={`/watch/${video.slug}`}
      className="glass glass-hover group flex flex-col overflow-hidden rounded-2xl"
    >
      <div className="relative aspect-video w-full overflow-hidden bg-black">
        <img
          src={video.thumbnailUrl}
          alt={video.title}
          loading="lazy"
          className="h-full w-full object-cover opacity-85 transition-transform duration-500 group-hover:scale-105 group-hover:opacity-100"
        />
        <div className="absolute inset-0 flex items-center justify-center bg-black/25 transition-colors group-hover:bg-black/10">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#E9B440] text-base font-bold text-[#0F1623] shadow-[0_0_24px_rgba(233,180,64,0.6)] transition-transform duration-300 group-hover:scale-110">
            ▶
          </span>
        </div>
        <span className="absolute left-3 top-3 rounded-full border border-white/15 bg-black/75 px-2.5 py-0.5 text-[11px] font-semibold text-[#38C7B2] backdrop-blur">
          {video.category}
        </span>
        {video.featured && (
          <span className="absolute right-3 top-3 rounded-full bg-[#E9B440] px-2.5 py-0.5 text-[11px] font-bold text-[#0F1623]">
            ★ Featured
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-4">
        <h3 className="line-clamp-2 font-display text-lg font-semibold text-mist transition-colors group-hover:text-[#E9B440]">
          {video.title}
        </h3>
        <div className="mt-auto flex items-center justify-between gap-2 pt-3 text-xs text-dim">
          <span className="truncate">{video.channelName || "Dashen Wave"}</span>
          <div className="flex shrink-0 items-center gap-2">
            {video.siteViews > 0 && (
              <span className="tabular-nums">
                {video.siteViews.toLocaleString()} {video.siteViews === 1 ? "view" : "views"}
              </span>
            )}
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                toggle(video.id);
              }}
              aria-pressed={fav}
              aria-label={
                fav ? `Remove ${video.title} from favorites` : `Save ${video.title} to favorites`
              }
              title={fav ? "Remove from favorites" : "Save to favorites"}
              className={`rounded-full p-1 text-base leading-none transition-transform duration-200 hover:scale-125 active:scale-95 ${
                fav ? "text-[#E9B440]" : "text-dim hover:text-mist"
              }`}
            >
              {fav ? "♥" : "♡"}
            </button>
          </div>
        </div>
      </div>
    </Link>
  );
}
