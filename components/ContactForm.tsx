"use client";

import { useState } from "react";

const inputCls =
  "mt-1.5 w-full rounded-xl border border-white/15 bg-ink/80 px-4 py-3 text-sm text-mist placeholder:text-dim/60 focus:border-gold focus:outline-none";

export default function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState(""); // honeypot
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setSuccess("");
    setSending(true);

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, subject, message, website }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Could not send your message.");
        return;
      }

      setSuccess(data.message || "Thank you! Your message has been sent.");
      setName("");
      setEmail("");
      setSubject("");
      setMessage("");
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Hidden honeypot field for basic spam protection */}
      <div className="hidden" aria-hidden="true">
        <label>
          Website
          <input
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
          />
        </label>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-200"
        >
          {error}
        </div>
      )}

      {success && (
        <div
          role="status"
          className="rounded-xl border border-wave/40 bg-wave/15 px-4 py-3 text-sm font-medium text-mist"
        >
          {success}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm font-medium text-mist/90">
          Your Name *
          <input
            type="text"
            required
            minLength={2}
            maxLength={100}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your full name"
            className={inputCls}
          />
        </label>

        <label className="block text-sm font-medium text-mist/90">
          Your Email *
          <input
            type="email"
            required
            maxLength={200}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className={inputCls}
          />
        </label>
      </div>

      <label className="block text-sm font-medium text-mist/90">
        Subject *
        <input
          type="text"
          required
          minLength={2}
          maxLength={160}
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          placeholder="Collaboration, licensing, feedback, or question"
          className={inputCls}
        />
      </label>

      <label className="block text-sm font-medium text-mist/90">
        Message *
        <textarea
          rows={5}
          required
          minLength={10}
          maxLength={3000}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Write your message here (at least 10 characters)…"
          className={inputCls}
        />
      </label>

      <button
        type="submit"
        disabled={sending}
        className="w-full rounded-full bg-gold px-7 py-3.5 text-sm font-bold text-[#060f1f] shadow-[0_0_24px_rgba(245,184,61,0.35)] transition-all hover:-translate-y-0.5 hover:shadow-[0_0_32px_rgba(245,184,61,0.55)] disabled:opacity-60 disabled:hover:translate-y-0 sm:w-auto"
      >
        {sending ? "Sending…" : "Send Message"}
      </button>
    </form>
  );
}
