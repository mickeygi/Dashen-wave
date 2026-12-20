import { NextResponse } from "next/server";
import { sendContactEmail } from "@/lib/mail";
import { rateLimit } from "@/lib/rate-limit";
import { contactSchema } from "@/lib/validators";

export async function POST(req: Request) {
  const rl = rateLimit(req, "contact-form", 5, 15 * 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many messages sent. Please wait a few minutes and try again." },
      { status: 429 }
    );
  }

  const body = await req.json().catch(() => null);
  const parsed = contactSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Please check your form details." },
      { status: 400 }
    );
  }

  // Silently ignore bot submissions that fill the hidden honeypot field.
  if (parsed.data.website && parsed.data.website.trim() !== "") {
    return NextResponse.json({
      ok: true,
      message: "Thank you! Your message has been sent to Dashen Wave.",
    });
  }

  try {
    await sendContactEmail({
      name: parsed.data.name,
      email: parsed.data.email,
      subject: parsed.data.subject,
      message: parsed.data.message,
    });
  } catch (err) {
    console.error("Failed to send contact email:", err);
    return NextResponse.json(
      { error: "Could not send your message right now. Please email dashenwave@gmail.com directly." },
      { status: 500 }
    );
  }

  return NextResponse.json({
    ok: true,
    message: "Thank you! Your message has been sent to Dashen Wave.",
  });
}
