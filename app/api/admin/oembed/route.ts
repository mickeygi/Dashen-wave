import { NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { ensureDatabaseReady } from "@/lib/db-init";
import { rateLimit } from "@/lib/rate-limit";
import { oembedRequestSchema } from "@/lib/validators";
import { extractYouTubeId, fetchYouTubeOEmbed } from "@/lib/youtube";

export async function POST(req: Request) {
  const session = await requireAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const rl = rateLimit(req, "admin-oembed", 60, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many preview requests. Please wait a moment." },
      { status: 429 }
    );
  }

  const body = await req.json().catch(() => null);
  const parsed = oembedRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid request." },
      { status: 400 }
    );
  }

  const youtubeId = extractYouTubeId(parsed.data.url);
  if (!youtubeId) {
    return NextResponse.json(
      {
        error:
          "Could not find a valid 11-character YouTube video ID. Supported formats: watch?v=, youtu.be/, shorts/, and embed/.",
      },
      { status: 400 }
    );
  }

  await ensureDatabaseReady();
  const existing = await db.video.findUnique({
    where: { youtubeId },
    select: { id: true, title: true, slug: true },
  });

  const oembed = await fetchYouTubeOEmbed(youtubeId);
  if (!oembed.ok) {
    return NextResponse.json(
      { error: oembed.error, youtubeId, duplicate: Boolean(existing), existing },
      { status: 422 }
    );
  }

  return NextResponse.json({
    ...oembed,
    duplicate: Boolean(existing),
    existing,
  });
}
