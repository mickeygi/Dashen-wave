import Link from "next/link";
import { notFound } from "next/navigation";
import VideoCard from "@/components/VideoCard";
import { categories, findCategoryBySlug } from "@/lib/data";
import { getPublishedVideosByCategory } from "@/lib/videos";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const c = findCategoryBySlug(slug);
  if (!c) return { title: "Category Not Found" };
  return {
    title: c.name,
    description: c.desc,
  };
}

export default async function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const c = findCategoryBySlug(slug);
  if (!c) notFound();

  const videos = await getPublishedVideosByCategory(c.dbCategory);

  return (
    <div className="space-y-8 py-10">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-wave">
            YouTube Channel
          </p>
          <h1 className="mt-1 font-display text-4xl font-extrabold sm:text-5xl">
            {c.name}
          </h1>
          <p className="mt-2 max-w-2xl text-dim">{c.desc}</p>
        </div>
        <span className="text-xs text-dim tabular-nums">
          {videos.length} {videos.length === 1 ? "video" : "videos"}
        </span>
      </div>

      {/* Category Switcher */}
      <nav aria-label="Video categories" className="flex flex-wrap gap-2">
        {categories.map((item) => {
          const active = item.slug === c.slug;
          return (
            <Link
              key={item.slug}
              href={`/category/${item.slug}`}
              className={`rounded-full px-4 py-2 text-xs font-semibold transition-all ${
                active
                  ? "bg-wave text-[#060f1f] shadow-[0_0_20px_rgba(53,198,209,0.35)]"
                  : "border border-white/15 bg-white/5 text-mist hover:border-wave/60"
              }`}
            >
              {item.name}
            </Link>
          );
        })}
        <Link
          href="/videos"
          className="rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs font-medium text-dim hover:border-gold/60 hover:text-gold"
        >
          All Videos →
        </Link>
      </nav>

      {videos.length > 0 ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {videos.map((v) => (
            <VideoCard key={v.id} video={v} />
          ))}
        </div>
      ) : (
        <div className="glass rounded-3xl p-12 text-center">
          <p className="font-display text-xl font-bold text-mist">
            No videos in {c.name} yet
          </p>
          <p className="mt-2 text-sm text-dim">
            Add a YouTube link for this category from the Admin Console, or explore all published videos.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href="/videos"
              className="rounded-full bg-gold px-6 py-2.5 text-sm font-bold text-[#060f1f] transition-all hover:shadow-[0_0_20px_rgba(245,184,61,0.4)]"
            >
              Browse All Videos
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
