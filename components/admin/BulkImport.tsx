"use client";

import { useState } from "react";
import { VIDEO_CATEGORIES, VIDEO_LICENSES } from "@/lib/validators";

type BulkResult = {
  url: string;
  youtubeId: string | null;
  status: "added" | "duplicate" | "invalid" | "error";
  title?: string;
  message: string;
};

export default function BulkImport({ onImported }: { onImported: (count: number) => void }) {
  const [urls, setUrls] = useState("");
  const [category, setCategory] = useState<string>("Music Video");
  const [license, setLicense] = useState<string>("MY_OWN");
  const [language, setLanguage] = useState("en");
  const [published, setPublished] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [results, setResults] = useState<BulkResult[] | null>(null);
  const [summary, setSummary] = useState("");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setResults(null);
    setSummary("");
    setLoading(true);

    try {
      const res = await fetch("/api/admin/videos/bulk", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ urls, category, license, language, published }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Bulk import failed.");
        return;
      }

      setResults(data.results || []);
      setSummary(`Imported ${data.addedCount} of ${data.total} links.`);
      if (data.addedCount > 0) {
        onImported(data.addedCount);
      }
    } catch {
      setError("Network error during bulk import.");
    } finally {
      setLoading(false);
    }
  }

  const inputCls =
    "mt-1.5 w-full rounded-xl border border-white/15 bg-ink/80 px-3.5 py-2.5 text-sm text-mist focus:border-[#E9B440] focus:outline-none";

  return (
    <div className="space-y-6">
      <form onSubmit={handleSubmit} className="space-y-5">
        <label className="block text-sm font-semibold text-mist">
          Paste YouTube links (one per line, max 30 per batch)
          <textarea
            rows={7}
            required
            value={urls}
            onChange={(e) => setUrls(e.target.value)}
            placeholder={
              "https://www.youtube.com/watch?v=...\nhttps://youtu.be/...\nhttps://www.youtube.com/shorts/..."
            }
            className="mt-2 w-full rounded-xl border border-white/20 bg-ink/90 p-4 font-mono text-xs text-mist placeholder:text-dim/60 focus:border-[#E9B440] focus:outline-none sm:text-sm"
          />
        </label>

        <div className="grid gap-4 sm:grid-cols-3">
          <label className="block text-sm font-medium text-mist/90">
            Default Category
            <select value={category} onChange={(e) => setCategory(e.target.value)} className={inputCls}>
              {VIDEO_CATEGORIES.map((c) => (
                <option key={c} value={c} className="bg-ink text-mist">
                  {c}
                </option>
              ))}
            </select>
          </label>

          <label className="block text-sm font-medium text-mist/90">
            Default Rights Status
            <select value={license} onChange={(e) => setLicense(e.target.value)} className={inputCls}>
              {VIDEO_LICENSES.map((l) => (
                <option key={l.value} value={l.value} className="bg-ink text-mist">
                  {l.label}
                </option>
              ))}
            </select>
          </label>

          <label className="block text-sm font-medium text-mist/90">
            Default Language
            <select value={language} onChange={(e) => setLanguage(e.target.value)} className={inputCls}>
              <option value="en" className="bg-ink">English (en)</option>
              <option value="am" className="bg-ink">Amharic (am)</option>
              <option value="om" className="bg-ink">Afaan Oromoo (om)</option>
              <option value="ti" className="bg-ink">Tigrigna (ti)</option>
              <option value="fr" className="bg-ink">French (fr)</option>
              <option value="ar" className="bg-ink">Arabic (ar)</option>
              <option value="es" className="bg-ink">Spanish (es)</option>
            </select>
          </label>
        </div>

        <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm text-mist">
          <input
            type="checkbox"
            checked={published}
            onChange={(e) => setPublished(e.target.checked)}
            className="h-4 w-4 rounded accent-[#38C7B2]"
          />
          <span>Publish immediately (uncheck to import as drafts)</span>
        </label>

        {error && (
          <div role="alert" className="rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-200">
            {error}
          </div>
        )}

        <div>
          <button
            type="submit"
            disabled={loading || !urls.trim()}
            className="rounded-full bg-[#38C7B2] px-7 py-3 text-sm font-bold text-[#0F1623] transition-all hover:-translate-y-0.5 hover:shadow-[0_0_24px_rgba(56,199,178,0.45)] disabled:opacity-50"
          >
            {loading ? "Importing from YouTube…" : "Import All Links"}
          </button>
        </div>
      </form>

      {summary && (
        <div role="status" className="rounded-xl border border-[#38C7B2]/40 bg-[#38C7B2]/10 px-4 py-3 text-sm font-medium text-[#38C7B2]">
          {summary}
        </div>
      )}

      {results && results.length > 0 && (
        <div className="overflow-x-auto rounded-2xl border border-white/10">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-white/10 bg-ink/70 text-xs uppercase text-dim">
              <tr>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Title / Link</th>
                <th className="px-4 py-3">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {results.map((r, i) => (
                <tr key={`${r.url}-${i}`} className="bg-slate2/30">
                  <td className="px-4 py-3 whitespace-nowrap">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        r.status === "added"
                          ? "bg-[#38C7B2]/15 text-[#38C7B2]"
                          : r.status === "duplicate"
                          ? "bg-[#E9B440]/15 text-[#E9B440]"
                          : "bg-red-500/15 text-red-300"
                      }`}
                    >
                      {r.status}
                    </span>
                  </td>
                  <td className="max-w-xs truncate px-4 py-3 text-mist">
                    {r.title || r.url}
                  </td>
                  <td className="px-4 py-3 text-xs text-dim">{r.message}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
