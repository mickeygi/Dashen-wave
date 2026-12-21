import type { Prisma } from "@prisma/client";
import { db } from "./db";
import { ensureDatabaseReady } from "./db-init";

export type PublicVideo = {
  id: string;
  youtubeId: string;
  slug: string;
  title: string;
  description: string;
  channelName: string;
  thumbnailUrl: string;
  category: string;
  genre: string;
  mood: string;
  language: string;
  tags: string;
  featured: boolean;
  published: boolean;
  publishedAt: string;
  sortOrder: number;
  siteViews: number;
  license: string;
  embedWarning: string | null;
};

export function serializeVideo(v: {
  id: string;
  youtubeId: string;
  slug: string;
  title: string;
  description: string;
  channelName: string;
  thumbnailUrl: string;
  category: string;
  genre: string;
  mood: string;
  language: string;
  tags: string;
  featured: boolean;
  published: boolean;
  publishedAt: Date;
  sortOrder: number;
  siteViews: number;
  license: string;
  embedWarning: string | null;
}): PublicVideo {
  return {
    ...v,
    publishedAt: v.publishedAt.toISOString(),
  };
}

export async function getPublishedVideos(opts: {
  category?: string;
  q?: string;
  page?: number;
  pageSize?: number;
}) {
  await ensureDatabaseReady();
  const page = Math.max(1, Number.isFinite(opts.page) ? Math.floor(opts.page!) : 1);
  const pageSize = Math.min(24, Math.max(1, opts.pageSize ?? 9));
  const category = opts.category?.trim() || "";
  const q = opts.q?.trim() || "";

  const where: Prisma.VideoWhereInput = {
    published: true,
  };

  if (category && category !== "All") {
    where.category = category;
  }

  if (q) {
    where.OR = [
      { title: { contains: q } },
      { description: { contains: q } },
      { channelName: { contains: q } },
      { genre: { contains: q } },
      { mood: { contains: q } },
      { tags: { contains: q } },
    ];
  }

  const [total, items] = await Promise.all([
    db.video.count({ where }),
    db.video.findMany({
      where,
      orderBy: [{ sortOrder: "asc" }, { publishedAt: "desc" }],
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
  ]);

  return {
    videos: items.map(serializeVideo),
    total,
    page,
    pageSize,
    totalPages: Math.max(1, Math.ceil(total / pageSize)),
  };
}

/**
 * Returns the featured published video for the home/landing pages.
 * Strictly excludes items marked UNVERIFIED.
 */
export async function getFeaturedVideo(): Promise<PublicVideo | null> {
  await ensureDatabaseReady();
  const video = await db.video.findFirst({
    where: {
      published: true,
      featured: true,
      license: { not: "UNVERIFIED" },
    },
    orderBy: [{ sortOrder: "asc" }, { publishedAt: "desc" }],
  });

  if (video) return serializeVideo(video);

  const fallback = await db.video.findFirst({
    where: {
      published: true,
      license: { not: "UNVERIFIED" },
    },
    orderBy: [{ sortOrder: "asc" }, { publishedAt: "desc" }],
  });
  return fallback ? serializeVideo(fallback) : null;
}

export async function getLatestVideos(limit = 6): Promise<PublicVideo[]> {
  await ensureDatabaseReady();
  const items = await db.video.findMany({
    where: { published: true },
    orderBy: [{ sortOrder: "asc" }, { publishedAt: "desc" }],
    take: limit,
  });
  return items.map(serializeVideo);
}

export async function getVideoBySlugOrYoutubeId(param: string): Promise<PublicVideo | null> {
  await ensureDatabaseReady();
  const decoded = decodeURIComponent(param).trim();
  if (!decoded) return null;

  const video = await db.video.findFirst({
    where: {
      published: true,
      OR: [{ slug: decoded }, { youtubeId: decoded }],
    },
  });
  return video ? serializeVideo(video) : null;
}

export async function getRelatedVideos(video: PublicVideo, limit = 4): Promise<PublicVideo[]> {
  await ensureDatabaseReady();
  const items = await db.video.findMany({
    where: {
      published: true,
      id: { not: video.id },
      OR: [{ category: video.category }, ...(video.genre ? [{ genre: video.genre }] : [])],
    },
    orderBy: [{ featured: "desc" }, { sortOrder: "asc" }, { publishedAt: "desc" }],
    take: limit,
  });

  if (items.length < limit) {
    const excludeIds = [video.id, ...items.map((i) => i.id)];
    const more = await db.video.findMany({
      where: {
        published: true,
        id: { notIn: excludeIds },
      },
      orderBy: [{ sortOrder: "asc" }, { publishedAt: "desc" }],
      take: limit - items.length,
    });
    return [...items, ...more].map(serializeVideo);
  }

  return items.map(serializeVideo);
}

export async function getAllPublishedVideoSlugs() {
  await ensureDatabaseReady();
  return db.video.findMany({
    where: { published: true },
    select: { slug: true, updatedAt: true },
    orderBy: { publishedAt: "desc" },
  });
}

export async function getPublishedVideosByCategory(dbCategory: string): Promise<PublicVideo[]> {
  await ensureDatabaseReady();
  const items = await db.video.findMany({
    where: { published: true, category: dbCategory },
    orderBy: [{ sortOrder: "asc" }, { publishedAt: "desc" }],
  });
  return items.map(serializeVideo);
}

export async function getAllPublishedVideos(): Promise<PublicVideo[]> {
  await ensureDatabaseReady();
  const items = await db.video.findMany({
    where: { published: true },
    orderBy: [{ sortOrder: "asc" }, { publishedAt: "desc" }],
  });
  return items.map(serializeVideo);
}

export async function getCategoryCounts(): Promise<Record<string, number>> {
  await ensureDatabaseReady();
  const grouped = await db.video.groupBy({
    by: ["category"],
    where: { published: true },
    _count: { _all: true },
  });
  const counts: Record<string, number> = {};
  for (const row of grouped) {
    counts[row.category] = row._count._all;
  }
  return counts;
}
