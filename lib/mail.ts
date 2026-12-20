import crypto from "node:crypto";
import nodemailer from "nodemailer";

const UPPER = "ABCDEFGHJKLMNPQRSTUVWXYZ";
const LOWER = "abcdefghijkmnopqrstuvwxyz";
const DIGITS = "23456789";
const ALL = UPPER + LOWER + DIGITS;

function randomChar(alphabet: string): string {
  const idx = crypto.randomInt(0, alphabet.length);
  return alphabet[idx]!;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function getSmtpConfig() {
  const host = process.env.SMTP_HOST?.trim();
  const port = Number(process.env.SMTP_PORT || "465");
  const user = process.env.SMTP_USER?.trim();
  const rawPass = process.env.SMTP_PASS?.trim();
  const pass =
    rawPass && host?.toLowerCase().includes("gmail.com")
      ? rawPass.replace(/\s+/g, "")
      : rawPass;
  const from =
    process.env.SMTP_FROM?.trim() ||
    (user ? `Dashen Wave <${user}>` : "Dashen Wave <dashenwave@gmail.com>");

  if (!host || !user || !pass) return null;
  return { host, port, user, pass, from };
}

/**
 * Generates a strong, easy-to-type temporary password (format: DW-XXXX-XXXX)
 * guaranteed to include uppercase, lowercase, and numeric characters while
 * avoiding visually ambiguous characters (0, O, 1, l, I).
 */
export function generateTemporaryPassword(): string {
  const chars = [
    randomChar(UPPER),
    randomChar(LOWER),
    randomChar(DIGITS),
    randomChar(ALL),
    randomChar(UPPER),
    randomChar(LOWER),
    randomChar(DIGITS),
    randomChar(ALL),
  ];

  for (let i = chars.length - 1; i > 0; i -= 1) {
    const j = crypto.randomInt(0, i + 1);
    const tmp = chars[i]!;
    chars[i] = chars[j]!;
    chars[j] = tmp;
  }

  return `DW-${chars.slice(0, 4).join("")}-${chars.slice(4, 8).join("")}`;
}

export type SendEmailResult = {
  delivered: boolean;
  mode: "smtp" | "dev-console";
};

/**
 * Sends a temporary admin password email via configured SMTP credentials.
 */
export async function sendTempPasswordEmail(opts: {
  to: string;
  tempPassword: string;
  loginUrl: string;
}): Promise<SendEmailResult> {
  const smtp = getSmtpConfig();

  if (!smtp) {
    if (process.env.NODE_ENV === "production") {
      throw new Error(
        "SMTP email is not configured. Set SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, and SMTP_FROM."
      );
    }

    console.log(
      [
        "",
        "============================================================",
        "  DASHEN WAVE ADMIN — TEMPORARY PASSWORD (DEV CONSOLE)      ",
        "============================================================",
        `  To:                 ${opts.to}`,
        `  Temporary Password: ${opts.tempPassword}`,
        `  Expires in:         30 minutes`,
        `  Login URL:          ${opts.loginUrl}`,
        "  (Configure SMTP_* in .env to send real emails.)",
        "============================================================",
        "",
      ].join("\n")
    );
    return { delivered: false, mode: "dev-console" };
  }

  const transporter = nodemailer.createTransport({
    host: smtp.host,
    port: smtp.port,
    secure: smtp.port === 465,
    auth: { user: smtp.user, pass: smtp.pass },
  });

  const text = [
    "Dashen Wave Admin — Temporary Password",
    "",
    "A password reset was requested for your admin account.",
    "",
    `Temporary password: ${opts.tempPassword}`,
    "This temporary password expires in 30 minutes.",
    "",
    `Sign in here: ${opts.loginUrl}`,
    "You will be prompted to set a new permanent password right after signing in.",
    "",
    "If you did not request this reset, please change your password immediately.",
  ].join("\n");

  const html = `
    <div style="font-family:Inter,Arial,sans-serif;background:#060f1f;color:#f2f6fb;padding:32px;border-radius:16px;max-width:520px;margin:0 auto;">
      <h2 style="margin:0 0 12px;color:#f5b83d;">Dashen Wave Admin</h2>
      <p style="margin:0 0 16px;color:#a9b8c8;line-height:1.5;">
        A password reset was requested for your admin account. Use the temporary password below to sign in, then set a new permanent password immediately.
      </p>
      <div style="background:#0b2545;border:1px solid #35c6d1;border-radius:12px;padding:18px;text-align:center;margin:20px 0;">
        <div style="font-size:11px;letter-spacing:0.12em;text-transform:uppercase;color:#a9b8c8;margin-bottom:6px;">Temporary Password</div>
        <div style="font-family:monospace;font-size:22px;font-weight:700;letter-spacing:0.08em;color:#f5b83d;">${escapeHtml(opts.tempPassword)}</div>
        <div style="font-size:12px;color:#a9b8c8;margin-top:8px;">Expires in 30 minutes</div>
      </div>
      <p style="margin:20px 0 0;">
        <a href="${escapeHtml(opts.loginUrl)}" style="display:inline-block;background:#f5b83d;color:#060f1f;text-decoration:none;font-weight:700;padding:12px 24px;border-radius:999px;">Sign in to Admin Console</a>
      </p>
      <p style="margin:20px 0 0;font-size:12px;color:#8D9BB2;">
        If you did not request this reset, please sign in and update your password right away.
      </p>
    </div>
  `;

  await transporter.sendMail({
    from: smtp.from,
    to: opts.to,
    subject: "Dashen Wave Admin — Your Temporary Password",
    text,
    html,
  });

  return { delivered: true, mode: "smtp" };
}

/**
 * Sends a Contact Us message from the public website to the Dashen Wave inbox.
 */
export async function sendContactEmail(opts: {
  name: string;
  email: string;
  subject: string;
  message: string;
}): Promise<SendEmailResult> {
  const to = (process.env.ADMIN_EMAIL || "dashenwave@gmail.com").trim();
  const smtp = getSmtpConfig();

  if (!smtp) {
    if (process.env.NODE_ENV === "production") {
      throw new Error(
        "SMTP email is not configured. Set SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, and SMTP_FROM."
      );
    }

    console.log(
      [
        "",
        "============================================================",
        "  DASHEN WAVE CONTACT FORM MESSAGE (DEV CONSOLE)            ",
        "============================================================",
        `  To:      ${to}`,
        `  From:    ${opts.name} <${opts.email}>`,
        `  Subject: ${opts.subject}`,
        `  Message: ${opts.message}`,
        "============================================================",
        "",
      ].join("\n")
    );
    return { delivered: false, mode: "dev-console" };
  }

  const transporter = nodemailer.createTransport({
    host: smtp.host,
    port: smtp.port,
    secure: smtp.port === 465,
    auth: { user: smtp.user, pass: smtp.pass },
  });

  const text = [
    `New contact message on Dashen Wave`,
    "",
    `Name: ${opts.name}`,
    `Email: ${opts.email}`,
    `Subject: ${opts.subject}`,
    "",
    "Message:",
    opts.message,
  ].join("\n");

  const html = `
    <div style="font-family:Inter,Arial,sans-serif;background:#060f1f;color:#f2f6fb;padding:32px;border-radius:16px;max-width:580px;margin:0 auto;">
      <h2 style="margin:0 0 8px;color:#f5b83d;">New Contact Message</h2>
      <p style="margin:0 0 20px;color:#a9b8c8;font-size:13px;">Sent via the Dashen Wave Contact Us form</p>
      <div style="background:#0b2545;border:1px solid #35c6d1;border-radius:12px;padding:18px;margin-bottom:20px;font-size:14px;line-height:1.6;">
        <div><strong style="color:#35c6d1;">Name:</strong> ${escapeHtml(opts.name)}</div>
        <div><strong style="color:#35c6d1;">Email:</strong> <a href="mailto:${escapeHtml(opts.email)}" style="color:#f5b83d;">${escapeHtml(opts.email)}</a></div>
        <div><strong style="color:#35c6d1;">Subject:</strong> ${escapeHtml(opts.subject)}</div>
      </div>
      <div style="background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.12);border-radius:12px;padding:18px;white-space:pre-line;line-height:1.6;color:#f2f6fb;">${escapeHtml(opts.message)}</div>
    </div>
  `;

  await transporter.sendMail({
    from: smtp.from,
    to,
    replyTo: opts.email,
    subject: `[Dashen Wave Contact] ${opts.subject}`,
    text,
    html,
  });

  return { delivered: true, mode: "smtp" };
}
