"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";

export default function LoginForm({ googleEnabled }: { googleEnabled: boolean }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") || "/admin";
  const urlError = searchParams.get("error");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(
    urlError === "forbidden"
      ? "Your account does not have admin access."
      : urlError === "AccessDenied"
      ? "Only authorized admin accounts can sign in."
      : ""
  );

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await signIn("credentials", {
        email,
        password,
        redirect: false,
        callbackUrl,
      });

      if (!res || res.error) {
        setError("Invalid email or password, or account is not an admin.");
        setLoading(false);
        return;
      }

      router.push(callbackUrl);
      router.refresh();
    } catch {
      setError("Sign-in failed. Please try again.");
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
            className="mx-auto h-36 w-auto object-contain sm:h-44"
          />
          <p className="mt-4 text-xs font-semibold uppercase tracking-widest text-teal-300">
            Admin Console
          </p>
          <h1 className="mt-1 font-display text-3xl font-extrabold text-mist">
            Sign in
          </h1>
          <p className="mt-2 text-sm text-dim">
            Restricted to authorized Dashen Wave administrators.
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

          <label className="block text-sm font-medium text-mist/90">
            Password
            <input
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="mt-1.5 w-full rounded-xl border border-white/15 bg-ink/80 px-4 py-3 text-sm text-mist placeholder:text-dim/60 focus:border-[#E9B440] focus:outline-none"
            />
          </label>

          <div className="flex justify-end">
            <Link
              href="/admin/forgot-password"
              className="text-xs font-medium text-[#38C7B2] transition-colors hover:text-[#E9B440] hover:underline"
            >
              Forgot password?
            </Link>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-full bg-[#E9B440] px-6 py-3.5 text-sm font-bold text-[#0F1623] transition-all hover:-translate-y-0.5 hover:shadow-[0_0_24px_rgba(233,180,64,0.45)] disabled:opacity-60 disabled:hover:translate-y-0"
          >
            {loading ? "Signing in…" : "Sign in to Admin"}
          </button>
        </form>

        {googleEnabled && (
          <div className="mt-5">
            <div className="relative flex items-center py-2">
              <div className="flex-grow border-t border-white/10" />
              <span className="mx-3 text-xs uppercase text-dim">or</span>
              <div className="flex-grow border-t border-white/10" />
            </div>
            <button
              type="button"
              onClick={() => signIn("google", { callbackUrl })}
              className="w-full rounded-full border border-white/20 bg-white/5 px-6 py-3 text-sm font-medium text-mist transition-colors hover:border-[#38C7B2] hover:bg-white/10"
            >
              Continue with Google
            </button>
          </div>
        )}

        <p className="mt-6 text-center text-xs text-dim">
          <Link href="/" className="underline transition-colors hover:text-[#E9B440]">
            ← Back to public website
          </Link>
        </p>
      </div>
    </div>
  );
}
