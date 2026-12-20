"use client";

import { useState } from "react";
import { getEmbedUrl, getWatchUrl } from "@/lib/youtube";
import { useFavs, useRecentVideos } from "./Favs";

type Props = {
  videoId: string;
  youtubeId: string;
  title: string;
  thumbnailUrl: string;
  shareUrl: string;
};

/**
 * Click-to-load privacy-enhanced YouTube embed (youtube-nocookie.com).
 * Shows the thumbnail first to keep page load fast and only mounts the iframe
 * after the user clicks play. Fires a one-time view increment to /api/videos/[id]/view
 * and records the video in the local Recently Watched cache.
 */
export default function YouTubeFacade({
  videoId,
  youtubeId,
  title,
  thumbnailUrl,
  shareUrl,
}: Props) {
  const [loaded, setLoaded] = useState(false);
  const [copied, setCopied] = useState(false);
  const { ids: favIds, toggle: toggleFav } = useFavs();
  const { recordWatch } = useRecentVideos();
  const fav = favIds.includes(videoId);

  function handlePlay() {
    setLoaded(true);
    recordWatch(videoId);
    fetch(`/api/videos/${videoId}/view`, { method: "POST" }).catch(() => {});
  }

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  }

  const encodedUrl = encodeURIComponent(shareUrl);
  const encodedTitle = encodeURIComponent(`${title} — Dashen Wave`);

  return (
    <div className="space-y-4">
      <div className="relative aspect-video w-full overflow-hidden rounded-2xl border border-white/15 bg-black shadow-2xl">
        {loaded ? (
          <iframe
            className="h-full w-full"
            src={getEmbedUrl(youtubeId, true)}
            title={title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
          />
        ) : (
          <button
            type="button"
            onClick={handlePlay}
            aria-label={`Play ${title}`}
            className="group relative flex h-full w-full items-center justify-center bg-black focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E9B440]"
          >
            <img
              src={thumbnailUrl}
              alt={title}
              className="h-full w-full object-cover opacity-85 transition-transform duration-500 group-hover:scale-105 group-hover:opacity-100"
            />
            <span className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-black/25 transition-colors group-hover:from-black/50" />
            <span className="relative flex h-20 w-20 items-center justify-center rounded-full bg-[#E9B440] text-2xl font-bold text-[#0F1623] shadow-[0_0_40px_rgba(233,180,64,0.65)] transition-transform duration-300 group-hover:scale-110">
              ▶
            </span>
            <span className="absolute bottom-4 left-4 rounded-full border border-white/20 bg-black/65 px-3.5 py-1 text-xs font-medium text-mist backdrop-blur">
              Click to load YouTube player
            </span>
          </button>
        )}
      </div>

      {/* Save, share & external link bar */}
      <div className="flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={() => toggleFav(videoId)}
          aria-pressed={fav}
          className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-semibold transition-all ${
            fav
              ? "border-[#E9B440]/60 bg-[#E9B440]/20 text-[#E9B440]"
              : "border-white/15 bg-white/5 text-mist hover:border-[#E9B440] hover:text-[#E9B440]"
          }`}
        >
          <span aria-hidden="true">{fav ? "♥" : "♡"}</span>
          <span>{fav ? "Saved" : "Save"}</span>
        </button>

        <button
          type="button"
          onClick={handleCopy}
          className="rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs font-medium text-mist transition-colors hover:border-[#E9B440] hover:text-[#E9B440]"
        >
          {copied ? "✓ Link copied" : "Copy link"}
        </button>

        <a
          href={`https://wa.me/?text=${encodedTitle}%20${encodedUrl}`}
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs font-medium text-mist transition-colors hover:border-[#38C7B2] hover:text-[#38C7B2]"
        >
          Share on WhatsApp
        </a>

        <a
          href={`https://twitter.com/intent/tweet?text=${encodedTitle}&url=${encodedUrl}`}
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs font-medium text-mist transition-colors hover:border-[#38C7B2] hover:text-[#38C7B2]"
        >
          Share on X
        </a>

        <a
          href={getWatchUrl(youtubeId)}
          target="_blank"
          rel="noopener noreferrer"
          className="ml-auto inline-flex items-center gap-1.5 rounded-full border border-red-500/40 bg-red-500/15 px-4 py-2 text-xs font-semibold text-red-200 transition-colors hover:bg-red-500/25"
        >
          Watch on YouTube ↗
        </a>
      </div>
    </div>
  );
}
