import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { requireAdminSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { ensureDatabaseReady } from "@/lib/db-init";
import { rateLimit } from "@/lib/rate-limit";
import { changePasswordSchema } from "@/lib/validators";

export async function POST(req: Request) {
  const session = await requireAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const rl = rateLimit(req, "admin-change-password", 10, 15 * 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many password change attempts. Please wait and try again." },
      { status: 429 }
    );
  }

  const body = await req.json().catch(() => null);
  const parsed = changePasswordSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid password details." },
      { status: 400 }
    );
  }

  await ensureDatabaseReady();
  const user = session.user.id
    ? await db.user.findUnique({ where: { id: session.user.id } })
    : session.user.email
    ? await db.user.findUnique({ where: { email: session.user.email.toLowerCase() } })
    : null;

  if (!user || user.role !== "ADMIN" || !user.passwordHash) {
    return NextResponse.json({ error: "Admin account not found." }, { status: 404 });
  }

  const matches = await bcrypt.compare(parsed.data.currentPassword, user.passwordHash);
  if (!matches) {
    return NextResponse.json(
      { error: "Current password is incorrect." },
      { status: 400 }
    );
  }

  const newHash = await bcrypt.hash(parsed.data.newPassword, 10);
  await db.user.update({
    where: { id: user.id },
    data: {
      passwordHash: newHash,
      mustChangePassword: false,
      tempPasswordExpiresAt: null,
    },
  });

  return NextResponse.json({
    ok: true,
    message: "Password updated successfully.",
  });
}
