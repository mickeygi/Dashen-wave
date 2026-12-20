import { NextResponse } from "next/server";
const LICENSES = ["original-ai", "public-domain", "licensed", "permission-granted", "unverified"];
// Stub: validates uploads and enforces the rights rules. Connect Prisma/storage here, and protect with auth.
export async function POST(req: Request) {
  const b = await req.json().catch(() => null);
  if (!b || !b.title || !b.mediaUrl || !LICENSES.includes(b.license)) return NextResponse.json({ error: "title, mediaUrl and a valid license are required" }, { status: 400 });
  if (b.license === "unverified" && (b.isDownloadable || b.isPremium)) return NextResponse.json({ error: "Unverified items cannot be premium or downloadable" }, { status: 422 });
  return NextResponse.json({ ok: true, saved: false, note: "Validation passed. Database not connected yet.", item: b }, { status: 202 });
}
