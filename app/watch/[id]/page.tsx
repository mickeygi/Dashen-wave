import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import YouTubeFacade from "@/components/YouTubeFacade";
import VideoCard from "@/components/VideoCard";
import { getRelatedVideos, getVideoBySlugOrYoutubeId } from "@/lib/videos";
import { YOUTUBE_SUBSCRIBE_URL } from "@/lib/data";
import { getEmbedUrl, parseTags } from "@/lib/youtube";

export const dynamic = "force-dynamic";

function siteBaseUrl() {
  return (process.env.NEXT_PUBLIC_SITE_URL || "https://dashenwave.com").replace(/\/+$/, "");
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const video = await getVideoBySlugOrYoutubeId(id);
  if (!video) {
    return { title: "Video Not Found" };
  }

  const description =
    video.description ||
    `Watch "${video.title}" (${video.category}) by ${video.channelName || "Dashen Wave"} on Dashen Wave.`;
  const canonical = `${siteBaseUrl()}/watch/${video.slug}`;

  return {
    title: video.title,
    description,
    alternates: { canonical },
    openGraph: {
      title: `${video.title} | Dashen Wave`,
      description,
      type: "video.other",
      url: canonical,
      images: [{ url: video.thumbnailUrl, width: 480, height: 360, alt: video.title }],
    },
    twitter: {
      card: "summary_large_image",
      title: video.title,
      description,
      images: [video.thumbnailUrl],
    },
  };
}

export default async function WatchPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const video = await getVideoBySlugOrYoutubeId(id);
  if (!video) notFound();

  const related = await getRelatedVideos(video, 4);
  const tags = parseTags(video.tags);
  const shareUrl = `${siteBaseUrl()}/watch/${video.slug}`;

  const formattedDate = new Date(video.publishedAt).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  // JSON-LD VideoObject structured data for SEO
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "VideoObject",
    name: video.title,
    description: video.description || video.title,
    thumbnailUrl: [video.thumbnailUrl],
    uploadDate: video.publishedAt,
    embedUrl: getEmbedUrl(video.youtubeId, false),
    url: shareUrl,
    publisher: {
      "@type": "Organization",
      name: "Dashen Wave",
      url: siteBaseUrl(),
    },
  };

  return (
    <div className="space-y-12 py-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div>
        <Link
          href="/videos"
          className="inline-flex items-center gap-1.5 text-sm text-dim transition-colors hover:text-[#E9B440]"
        >
          ← Back to all videos
        </Link>

        <div className="mt-4">
          <YouTubeFacade
            videoId={video.id}
            youtubeId={video.youtubeId}
            title={video.title}
            thumbnailUrl={video.thumbnailUrl}
            shareUrl={shareUrl}
          />
        </div>

        <div className="mt-6 flex flex-col gap-4 border-b border-white/10 pb-6">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full border border-[#38C7B2]/40 bg-[#38C7B2]/10 px-3 py-0.5 text-xs font-semibold text-[#38C7B2]">
              {video.category}
            </span>
            {video.genre && (
              <span className="rounded-full border border-white/15 bg-white/5 px-3 py-0.5 text-xs text-mist/80">
                {video.genre}
              </span>
            )}
            {video.mood && (
              <span className="rounded-full border border-white/15 bg-white/5 px-3 py-0.5 text-xs text-mist/80">
                {video.mood}
              </span>
            )}
            {video.featured && (
              <span className="rounded-full bg-[#E9B440]/20 px-3 py-0.5 text-xs font-semibold text-[#E9B440]">
                ★ Featured
              </span>
            )}
          </div>

          <h1 className="font-display text-3xl font-extrabold text-mist sm:text-4xl">
            {video.title}
          </h1>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-dim">
            <span className="font-medium text-mist/90">{video.channelName || "Dashen Wave"}</span>
            <span>·</span>
            <span>{formattedDate}</span>
            <span>·</span>
            <span className="tabular-nums">
              {video.siteViews.toLocaleString()} {video.siteViews === 1 ? "site view" : "site views"}
            </span>
            <a
              href={YOUTUBE_SUBSCRIBE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-red-500/45 bg-red-500/15 px-3 py-1 text-xs font-semibold text-red-300 transition-colors hover:bg-red-500/25"
            >
              <span aria-hidden="true">▶</span>
              <span>Subscribe @dashenwave ↗</span>
            </a>
          </div>

          {video.description && (
            <p className="mt-2 max-w-3xl whitespace-pre-line text-base leading-relaxed text-mist/85">
              {video.description}
            </p>
          )}

          {tags.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-2">
              {tags.map((tag) => (
                <Link
                  key={tag}
                  href={`/videos?q=${encodeURIComponent(tag)}`}
                  className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-dim transition-colors hover:border-[#E9B440]/60 hover:text-[#E9B440]"
                >
                  #{tag}
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Related Videos */}
      {related.length > 0 && (
        <section aria-labelledby="related-heading">
          <h2 id="related-heading" className="font-display text-2xl font-bold text-mist">
            Related videos
          </h2>
          <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((rv) => (
              <VideoCard key={rv.id} video={rv} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
