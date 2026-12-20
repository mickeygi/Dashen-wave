"use client";

import { useState } from "react";
import Link from "next/link";

export default function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Could not process request. Please try again.");
        return;
      }

      setSuccess(
        data.message ||
          "If an admin account exists for that email, a temporary password has been sent."
      );
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto flex min-h-[70vh] max-w-md flex-col justify-center py-12">
      <div className="glass rounded-3xl p-8 shadow-2xl">
        <div className="text-center">
          <img
            src="/admin-logo.png"
            alt="Dashen Wave Admin Panel"
            className="mx-auto h-32 w-auto object-contain sm:h-40"
          />
          <p className="mt-4 text-xs font-semibold uppercase tracking-widest text-wave">
            Password Recovery
          </p>
          <h1 className="mt-1 font-display text-3xl font-extrabold text-mist">
            Forgot password
          </h1>
          <p className="mt-2 text-sm text-dim">
            Enter your admin email to receive a temporary password (valid for 30 minutes).
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="mt-6 rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-200"
          >
            {error}
          </div>
        )}

        {success ? (
          <div className="mt-6 space-y-5">
            <div
              role="status"
              className="rounded-xl border border-[#38C7B2]/40 bg-[#38C7B2]/15 px-4 py-4 text-sm text-mist"
            >
              {success}
            </div>
            <Link
              href="/admin/login"
              className="block w-full rounded-full bg-[#E9B440] px-6 py-3.5 text-center text-sm font-bold text-[#0F1623] transition-all hover:-translate-y-0.5 hover:shadow-[0_0_24px_rgba(233,180,64,0.45)]"
            >
              Return to Sign In →
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <label className="block text-sm font-medium text-mist/90">
              Admin Email
              <input
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="dashenwave@gmail.com"
                className="mt-1.5 w-full rounded-xl border border-white/15 bg-ink/80 px-4 py-3 text-sm text-mist placeholder:text-dim/60 focus:border-[#E9B440] focus:outline-none"
              />
            </label>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-full bg-[#E9B440] px-6 py-3.5 text-sm font-bold text-[#0F1623] transition-all hover:-translate-y-0.5 hover:shadow-[0_0_24px_rgba(233,180,64,0.45)] disabled:opacity-60 disabled:hover:translate-y-0"
            >
              {loading ? "Sending…" : "Send Temporary Password"}
            </button>
          </form>
        )}

        <p className="mt-6 text-center text-xs text-dim">
          <Link href="/admin/login" className="underline transition-colors hover:text-[#E9B440]">
            ← Back to Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}
