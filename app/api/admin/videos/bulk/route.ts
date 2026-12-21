import { NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { ensureDatabaseReady } from "@/lib/db-init";
import { rateLimit } from "@/lib/rate-limit";
import { revalidateVideoPaths } from "@/lib/revalidate";
import { bulkImportSchema } from "@/lib/validators";
import { extractYouTubeId, fetchYouTubeOEmbed, slugify } from "@/lib/youtube";

const MAX_BATCH = 30;

export async function POST(req: Request) {
  const session = await requireAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const rl = rateLimit(req, "admin-videos-bulk", 10, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Bulk import rate limit reached. Please wait a minute." },
      { status: 429 }
    );
  }

  const body = await req.json().catch(() => null);
  const parsed = bulkImportSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid bulk import request." },
      { status: 400 }
    );
  }

  const lines = parsed.data.urls
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  if (lines.length === 0) {
    return NextResponse.json({ error: "No links found." }, { status: 400 });
  }
  if (lines.length > MAX_BATCH) {
    return NextResponse.json(
      { error: `Maximum ${MAX_BATCH} links per import batch.` },
      { status: 400 }
    );
  }

  const results: Array<{
    url: string;
    youtubeId: string | null;
    status: "added" | "duplicate" | "invalid" | "error";
    title?: string;
    message: string;
  }> = [];

  await ensureDatabaseReady();
  const seenInBatch = new Set<string>();
  const first = await db.video.findFirst({ orderBy: { sortOrder: "asc" }, select: { sortOrder: true } });
  let nextSortOrder = first ? first.sortOrder - 1 : 0;
  let addedCount = 0;

  for (const url of lines) {
    const youtubeId = extractYouTubeId(url);
    if (!youtubeId) {
      results.push({ url, youtubeId: null, status: "invalid", message: "Invalid YouTube URL." });
      continue;
    }

    if (seenInBatch.has(youtubeId)) {
      results.push({ url, youtubeId, status: "duplicate", message: "Repeated in this batch." });
      continue;
    }
    seenInBatch.add(youtubeId);

    const existing = await db.video.findUnique({ where: { youtubeId }, select: { title: true } });
    if (existing) {
      results.push({
        url,
        youtubeId,
        status: "duplicate",
        title: existing.title,
        message: "Already exists in catalog.",
      });
      continue;
    }

    const oembed = await fetchYouTubeOEmbed(youtubeId);
    if (!oembed.ok) {
      results.push({ url, youtubeId, status: "error", message: oembed.error });
      continue;
    }

    const baseSlug = slugify(oembed.title, youtubeId);
    const conflict = await db.video.findUnique({ where: { slug: baseSlug } });
    const slug = conflict ? `${baseSlug}-${Date.now().toString(36).slice(-4)}` : baseSlug;

    await db.video.create({
      data: {
        youtubeId,
        slug,
        title: oembed.title,
        description: "",
        channelName: oembed.channelName,
        thumbnailUrl: oembed.thumbnailUrl,
        category: parsed.data.category,
        language: parsed.data.language,
        license: parsed.data.license,
        featured: false,
        published: parsed.data.published,
        sortOrder: nextSortOrder,
        embedWarning: oembed.warning ?? null,
      },
    });

    nextSortOrder -= 1;
    addedCount += 1;
    results.push({
      url,
      youtubeId,
      status: "added",
      title: oembed.title,
      message: oembed.warning ? `Imported with warning: ${oembed.warning}` : "Imported successfully.",
    });
  }

  if (addedCount > 0) {
    revalidateVideoPaths();
  }

  return NextResponse.json({ addedCount, total: lines.length, results });
}
