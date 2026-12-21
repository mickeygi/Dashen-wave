import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { db } from "@/lib/db";
import { ensureDatabaseReady } from "@/lib/db-init";
import { generateTemporaryPassword, sendTempPasswordEmail } from "@/lib/mail";
import { rateLimit } from "@/lib/rate-limit";
import { forgotPasswordSchema } from "@/lib/validators";

const GENERIC_MESSAGE =
  "If an admin account exists for that email, a temporary password has been sent. Sign in with it within 30 minutes to set a new password.";

export async function POST(req: Request) {
  const rl = rateLimit(req, "forgot-password", 5, 15 * 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many reset requests. Please wait 15 minutes and try again." },
      { status: 429 }
    );
  }

  const body = await req.json().catch(() => null);
  const parsed = forgotPasswordSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Enter a valid email address." },
      { status: 400 }
    );
  }

  await ensureDatabaseReady();
  const email = parsed.data.email.toLowerCase();
  const user = await db.user.findUnique({ where: { email } });

  // Return identical generic response if no admin matches to prevent email enumeration.
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ ok: true, message: GENERIC_MESSAGE });
  }

  const tempPassword = generateTemporaryPassword();
  const newHash = await bcrypt.hash(tempPassword, 10);
  const expiresAt = new Date(Date.now() + 30 * 60_000);

  const prev = {
    passwordHash: user.passwordHash,
    mustChangePassword: user.mustChangePassword,
    tempPasswordExpiresAt: user.tempPasswordExpiresAt,
  };

  await db.user.update({
    where: { id: user.id },
    data: {
      passwordHash: newHash,
      mustChangePassword: true,
      tempPasswordExpiresAt: expiresAt,
    },
  });

  const baseUrl = (
    process.env.NEXTAUTH_URL ||
    process.env.NEXT_PUBLIC_SITE_URL ||
    "http://localhost:4300"
  ).replace(/\/+$/, "");

  try {
    await sendTempPasswordEmail({
      to: user.email,
      tempPassword,
      loginUrl: `${baseUrl}/admin/login`,
    });
  } catch (err) {
    // Restore previous credentials if email delivery fails so the admin isn't locked out.
    await db.user.update({
      where: { id: user.id },
      data: prev,
    });
    console.error("Failed to send temporary password email:", err);
    return NextResponse.json(
      {
        error:
          "Email delivery is not configured yet. Please configure SMTP settings in your environment variables.",
      },
      { status: 500 }
    );
  }

  return NextResponse.json({ ok: true, message: GENERIC_MESSAGE });
}
