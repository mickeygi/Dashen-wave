import type { Prisma } from "@prisma/client";
import { NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { ensureDatabaseReady } from "@/lib/db-init";
import { rateLimit } from "@/lib/rate-limit";
import { revalidateVideoPaths } from "@/lib/revalidate";
import { createVideoSchema } from "@/lib/validators";
import { serializeVideo } from "@/lib/videos";
import { extractYouTubeId, fetchYouTubeOEmbed, getThumbnailUrl, slugify } from "@/lib/youtube";

export async function GET(req: Request) {
  const session = await requireAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const rl = rateLimit(req, "admin-videos-get", 120, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Rate limit exceeded." }, { status: 429 });
  }

  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q")?.trim() || "";
  const category = searchParams.get("category")?.trim() || "";
  const status = searchParams.get("status")?.trim() || "";

  const where: Prisma.VideoWhereInput = {};
  if (category && category !== "All") where.category = category;
  if (status === "published") where.published = true;
  if (status === "draft") where.published = false;
  if (status === "featured") where.featured = true;
  if (status === "unverified") where.license = "UNVERIFIED";

  if (q) {
    where.OR = [
      { title: { contains: q } },
      { channelName: { contains: q } },
      { youtubeId: { contains: q } },
      { genre: { contains: q } },
      { tags: { contains: q } },
    ];
  }

  await ensureDatabaseReady();
  const items = await db.video.findMany({
    where,
    orderBy: [{ sortOrder: "asc" }, { publishedAt: "desc" }],
  });

  return NextResponse.json({ videos: items.map(serializeVideo) });
}

export async function POST(req: Request) {
  const session = await requireAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const rl = rateLimit(req, "admin-videos-post", 30, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Too many requests. Please slow down." }, { status: 429 });
  }

  const body = await req.json().catch(() => null);
  const parsed = createVideoSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid video data." },
      { status: 400 }
    );
  }

  const data = parsed.data;
  const youtubeId = extractYouTubeId(data.url);
  if (!youtubeId) {
    return NextResponse.json(
      { error: "Invalid YouTube link. Use watch?v=, youtu.be/, shorts/, or embed/." },
      { status: 400 }
    );
  }

  if (data.license === "UNVERIFIED" && data.featured) {
    return NextResponse.json(
      { error: "Videos marked Unverified cannot be featured on the home page." },
      { status: 422 }
    );
  }

  await ensureDatabaseReady();
  const existing = await db.video.findUnique({ where: { youtubeId } });
  if (existing) {
    return NextResponse.json(
      { error: `This YouTube video is already in your catalog ("${existing.title}").` },
      { status: 409 }
    );
  }

  // Server-side verification of embeddability/thumbnail if not provided
  let thumbnailUrl = data.thumbnailUrl || getThumbnailUrl(youtubeId);
  let channelName = data.channelName;
  let embedWarning = data.embedWarning ?? null;

  if (!data.thumbnailUrl || !channelName) {
    const oembed = await fetchYouTubeOEmbed(youtubeId);
    if (!oembed.ok) {
      return NextResponse.json({ error: oembed.error }, { status: 422 });
    }
    thumbnailUrl = data.thumbnailUrl || oembed.thumbnailUrl;
    channelName = channelName || oembed.channelName;
    if (oembed.warning) embedWarning = oembed.warning;
  }

  const publishedAt = data.publishedAt ? new Date(data.publishedAt) : new Date();
  const safePublishedAt = Number.isNaN(publishedAt.getTime()) ? new Date() : publishedAt;

  // Ensure slug uniqueness
  const baseSlug = slugify(data.title, youtubeId);
  const slugConflict = await db.video.findUnique({ where: { slug: baseSlug } });
  const slug = slugConflict ? `${baseSlug}-${Date.now().toString(36).slice(-4)}` : baseSlug;

  // Put newly added videos near the top by using min(sortOrder) - 1
  const first = await db.video.findFirst({ orderBy: { sortOrder: "asc" }, select: { sortOrder: true } });
  const sortOrder = first ? first.sortOrder - 1 : 0;

  const created = await db.video.create({
    data: {
      youtubeId,
      slug,
      title: data.title,
      description: data.description,
      channelName,
      thumbnailUrl,
      category: data.category,
      genre: data.genre,
      mood: data.mood,
      language: data.language,
      tags: data.tags,
      featured: data.license === "UNVERIFIED" ? false : data.featured,
      published: data.published,
      publishedAt: safePublishedAt,
      sortOrder,
      license: data.license,
      embedWarning,
    },
  });

  revalidateVideoPaths(created.slug);

  return NextResponse.json({ video: serializeVideo(created) }, { status: 201 });
}
