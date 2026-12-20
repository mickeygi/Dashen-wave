import Link from "next/link";
import ContactForm from "@/components/ContactForm";
import { YOUTUBE_CHANNEL_URL } from "@/lib/data";

export const metadata = {
  title: "Contact Us",
  description: "Get in touch with Dashen Wave for music collaborations, YouTube inquiries, licensing, or feedback.",
};

export default function ContactPage() {
  return (
    <div className="space-y-10 py-10">
      <div className="max-w-2xl">
        <p className="text-xs font-semibold uppercase tracking-widest text-wave">Get in Touch</p>
        <h1 className="mt-1 font-display text-4xl font-extrabold sm:text-5xl">Contact Us</h1>
        <p className="mt-3 text-base leading-relaxed text-dim">
          Have a question, video submission idea, sponsorship inquiry, or copyright request? Send us a message directly using the form below.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-[1.4fr_0.9fr]">
        <div className="glass rounded-3xl p-6 sm:p-8">
          <ContactForm />
        </div>

        <aside className="space-y-5">
          <div className="keep-dark glass rounded-3xl p-6 sm:p-7">
            <p className="text-xs font-semibold uppercase tracking-widest text-gold">Direct Email</p>
            <h2 className="mt-2 font-display text-xl font-bold text-mist">Reach Dashen Wave</h2>
            <p className="mt-2 text-sm leading-relaxed text-dim">
              Messages submitted through the form go straight to our official inbox.
            </p>
            <div className="mt-4 flex flex-col items-start gap-2.5">
              <a
                href="mailto:dashenwave@gmail.com"
                className="inline-flex items-center gap-2 rounded-full border border-gold/40 bg-gold/15 px-4 py-2 text-sm font-semibold text-gold transition-colors hover:bg-gold/25"
              >
                ✉ dashenwave@gmail.com
              </a>
              <a
                href={YOUTUBE_CHANNEL_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-red-500/45 bg-red-500/15 px-4 py-2 text-sm font-semibold text-red-200 transition-colors hover:bg-red-500/25"
              >
                ▶ youtube.com/@dashenwave ↗
              </a>
            </div>
          </div>

          <div className="glass rounded-3xl p-6 sm:p-7">
            <p className="text-xs font-semibold uppercase tracking-widest text-wave">Rights &amp; Licensing</p>
            <p className="mt-2 text-sm leading-relaxed text-dim">
              For takedown or permission requests regarding any embedded YouTube video, review our policy page first.
            </p>
            <Link
              href="/rights"
              className="mt-4 inline-block text-sm font-semibold text-gold underline hover:text-wave"
            >
              Copyright &amp; takedown →
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
