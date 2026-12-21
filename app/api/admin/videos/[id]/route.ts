import { NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { ensureDatabaseReady } from "@/lib/db-init";
import { rateLimit } from "@/lib/rate-limit";
import { revalidateVideoPaths } from "@/lib/revalidate";
import { updateVideoSchema } from "@/lib/validators";
import { serializeVideo } from "@/lib/videos";

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await requireAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const rl = rateLimit(req, "admin-videos-patch", 60, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Too many requests." }, { status: 429 });
  }

  const { id } = await params;
  await ensureDatabaseReady();
  const current = await db.video.findUnique({ where: { id } });
  if (!current) {
    return NextResponse.json({ error: "Video not found." }, { status: 404 });
  }

  const body = await req.json().catch(() => null);
  const parsed = updateVideoSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid update payload." },
      { status: 400 }
    );
  }

  const data = parsed.data;

  // Handle up/down reordering cleanly by swapping sortOrder with neighbor
  if (data.direction) {
    const ordered = await db.video.findMany({
      orderBy: [{ sortOrder: "asc" }, { publishedAt: "desc" }],
      select: { id: true, sortOrder: true },
    });
    const idx = ordered.findIndex((v) => v.id === current.id);
    const swapIdx = data.direction === "up" ? idx - 1 : idx + 1;

    if (idx !== -1 && swapIdx >= 0 && swapIdx < ordered.length) {
      // Normalize sequential sortOrder values so swapping always moves by 1 position
      const reordered = [...ordered];
      const [moved] = reordered.splice(idx, 1);
      reordered.splice(swapIdx, 0, moved);

      await db.$transaction(
        reordered.map((item, i) =>
          db.video.update({
            where: { id: item.id },
            data: { sortOrder: i },
          })
        )
      );
    }

    const refreshed = await db.video.findUnique({ where: { id: current.id } });
    revalidateVideoPaths(current.slug);
    return NextResponse.json({ video: refreshed ? serializeVideo(refreshed) : serializeVideo(current) });
  }

  const nextLicense = data.license ?? current.license;
  const nextFeatured = data.featured ?? current.featured;

  if (nextLicense === "UNVERIFIED" && data.featured === true) {
    return NextResponse.json(
      { error: "Unverified videos cannot be featured on the home page." },
      { status: 422 }
    );
  }

  const safePublishedAt =
    data.publishedAt && !Number.isNaN(new Date(data.publishedAt).getTime())
      ? new Date(data.publishedAt)
      : undefined;

  const updated = await db.video.update({
    where: { id: current.id },
    data: {
      ...(data.title !== undefined && { title: data.title }),
      ...(data.description !== undefined && { description: data.description }),
      ...(data.channelName !== undefined && { channelName: data.channelName }),
      ...(data.category !== undefined && { category: data.category }),
      ...(data.genre !== undefined && { genre: data.genre }),
      ...(data.mood !== undefined && { mood: data.mood }),
      ...(data.language !== undefined && { language: data.language }),
      ...(data.tags !== undefined && { tags: data.tags }),
      ...(data.published !== undefined && { published: data.published }),
      ...(data.license !== undefined && { license: data.license }),
      ...(safePublishedAt !== undefined && { publishedAt: safePublishedAt }),
      // Automatically unfeature when changing license to UNVERIFIED
      featured: nextLicense === "UNVERIFIED" ? false : nextFeatured,
    },
  });

  revalidateVideoPaths(updated.slug);
  return NextResponse.json({ video: serializeVideo(updated) });
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await requireAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const rl = rateLimit(req, "admin-videos-delete", 30, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Too many requests." }, { status: 429 });
  }

  const { id } = await params;
  await ensureDatabaseReady();
  const existing = await db.video.findUnique({ where: { id }, select: { id: true, slug: true } });
  if (!existing) {
    return NextResponse.json({ error: "Video not found." }, { status: 404 });
  }

  await db.video.delete({ where: { id: existing.id } });
  revalidateVideoPaths(existing.slug);

  return NextResponse.json({ ok: true, id: existing.id });
}
