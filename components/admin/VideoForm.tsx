"use client";

import { useEffect, useState } from "react";
import type { PublicVideo } from "@/lib/videos";
import { VIDEO_CATEGORIES, VIDEO_LICENSES } from "@/lib/validators";

type Preview = {
  youtubeId: string;
  title: string;
  channelName: string;
  thumbnailUrl: string;
  embeddable: boolean;
  warning?: string;
  duplicate?: boolean;
  existing?: { id: string; title: string; slug: string } | null;
};

type Props = {
  mode: "create" | "edit";
  initialVideo?: PublicVideo;
  onSuccess: (video: PublicVideo, message: string) => void;
  onCancel?: () => void;
};

const inputCls =
  "mt-1.5 w-full rounded-xl border border-white/15 bg-ink/80 px-3.5 py-2.5 text-sm text-mist placeholder:text-dim/60 focus:border-[#E9B440] focus:outline-none";

function toDateInput(iso?: string): string {
  const d = iso ? new Date(iso) : new Date();
  if (Number.isNaN(d.getTime())) return new Date().toISOString().slice(0, 10);
  return d.toISOString().slice(0, 10);
}

export default function VideoForm({ mode, initialVideo, onSuccess, onCancel }: Props) {
  const [url, setUrl] = useState(
    initialVideo ? `https://www.youtube.com/watch?v=${initialVideo.youtubeId}` : ""
  );
  const [title, setTitle] = useState(initialVideo?.title ?? "");
  const [description, setDescription] = useState(initialVideo?.description ?? "");
  const [channelName, setChannelName] = useState(initialVideo?.channelName ?? "");
  const [thumbnailUrl, setThumbnailUrl] = useState(initialVideo?.thumbnailUrl ?? "");
  const [category, setCategory] = useState<string>(initialVideo?.category ?? "Music Video");
  const [genre, setGenre] = useState(initialVideo?.genre ?? "");
  const [mood, setMood] = useState(initialVideo?.mood ?? "");
  const [language, setLanguage] = useState(initialVideo?.language ?? "en");
  const [tags, setTags] = useState(initialVideo?.tags ?? "");
  const [featured, setFeatured] = useState(initialVideo?.featured ?? false);
  const [published, setPublished] = useState(initialVideo?.published ?? true);
  const [publishedAt, setPublishedAt] = useState(toDateInput(initialVideo?.publishedAt));
  const [license, setLicense] = useState<string>(initialVideo?.license ?? "MY_OWN");
  const [embedWarning, setEmbedWarning] = useState<string | null>(
    initialVideo?.embedWarning ?? null
  );

  const [preview, setPreview] = useState<Preview | null>(
    initialVideo
      ? {
          youtubeId: initialVideo.youtubeId,
          title: initialVideo.title,
          channelName: initialVideo.channelName,
          thumbnailUrl: initialVideo.thumbnailUrl,
          embeddable: !initialVideo.embedWarning,
          warning: initialVideo.embedWarning ?? undefined,
        }
      : null
  );
  const [fetching, setFetching] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [fetchedForUrl, setFetchedForUrl] = useState("");

  async function lookupUrl(targetUrl: string) {
    const trimmed = targetUrl.trim();
    if (!trimmed || mode === "edit") return;
    setError("");
    setFetching(true);
    setFetchedForUrl(trimmed);

    try {
      const res = await fetch("/api/admin/oembed", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: trimmed }),
      });
      const data = await res.json();

      if (!res.ok) {
        setPreview(null);
        setError(data.error || "Could not fetch video details.");
        return;
      }

      setPreview(data);
      setTitle(data.title || "");
      setChannelName(data.channelName || "");
      setThumbnailUrl(data.thumbnailUrl || "");
      setEmbedWarning(data.warning || null);
      if (data.duplicate && data.existing) {
        setError(
          `Duplicate detected: this YouTube video is already saved as "${data.existing.title}".`
        );
      }
    } catch {
      setError("Network error while checking YouTube link.");
    } finally {
      setFetching(false);
    }
  }

  // Automatically fetch preview shortly after a YouTube link is pasted/typed.
  useEffect(() => {
    if (mode !== "create") return;
    const trimmed = url.trim();
    if (!trimmed || trimmed === fetchedForUrl) return;
    if (!/(youtube\.com|youtu\.be|youtube-nocookie\.com)/i.test(trimmed)) return;

    const timer = setTimeout(() => {
      lookupUrl(trimmed);
    }, 450);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [url, mode]);

  // Enforce rights rule in UI: unverified videos cannot be featured.
  useEffect(() => {
    if (license === "UNVERIFIED" && featured) {
      setFeatured(false);
    }
  }, [license, featured]);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");

    if (mode === "create" && preview?.duplicate) {
      setError("Cannot save duplicate YouTube video.");
      return;
    }

    setSaving(true);
    try {
      const endpoint =
        mode === "create"
          ? "/api/admin/videos"
          : `/api/admin/videos/${initialVideo!.id}`;
      const method = mode === "create" ? "POST" : "PATCH";

      const payload =
        mode === "create"
          ? {
              url,
              title,
              description,
              channelName,
              thumbnailUrl: thumbnailUrl || undefined,
              category,
              genre,
              mood,
              language,
              tags,
              featured: license === "UNVERIFIED" ? false : featured,
              published,
              publishedAt,
              license,
              embedWarning,
            }
          : {
              title,
              description,
              channelName,
              category,
              genre,
              mood,
              language,
              tags,
              featured: license === "UNVERIFIED" ? false : featured,
              published,
              publishedAt,
              license,
            };

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Failed to save video.");
        return;
      }

      onSuccess(
        data.video,
        mode === "create" ? `"${data.video.title}" added and live!` : `"${data.video.title}" updated.`
      );

      if (mode === "create") {
        setUrl("");
        setTitle("");
        setDescription("");
        setChannelName("");
        setThumbnailUrl("");
        setGenre("");
        setMood("");
        setTags("");
        setFeatured(false);
        setPublished(true);
        setLicense("MY_OWN");
        setEmbedWarning(null);
        setPreview(null);
        setFetchedForUrl("");
      }
    } catch {
      setError("Network error while saving video.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {mode === "create" && (
        <div>
          <label htmlFor="yt-link-input" className="block text-sm font-semibold text-mist">
            Paste YouTube link
          </label>
          <div className="mt-1.5 flex flex-col gap-2.5 sm:flex-row">
            <input
              id="yt-link-input"
              type="text"
              required
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              onPaste={(e) => {
                const pasted = e.clipboardData.getData("text");
                if (pasted) {
                  setUrl(pasted);
                  setTimeout(() => lookupUrl(pasted), 50);
                }
              }}
              placeholder="https://www.youtube.com/watch?v=... or https://youtu.be/..."
              className="flex-1 rounded-xl border border-white/20 bg-ink/90 px-4 py-3 text-sm text-mist placeholder:text-dim/60 focus:border-[#E9B440] focus:outline-none"
            />
            <button
              type="button"
              onClick={() => lookupUrl(url)}
              disabled={fetching || !url.trim()}
              className="shrink-0 rounded-xl border border-[#38C7B2]/50 bg-[#38C7B2]/15 px-5 py-3 text-sm font-semibold text-[#38C7B2] transition-colors hover:bg-[#38C7B2]/25 disabled:opacity-50"
            >
              {fetching ? "Fetching…" : "Fetch Preview"}
            </button>
          </div>
          <p className="mt-1.5 text-xs text-dim">
            Accepts watch?v=, youtu.be/, shorts/, embed/, live/, and links with extra parameters or timestamps.
          </p>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-200"
        >
          {error}
        </div>
      )}

      {embedWarning && (
        <div
          role="status"
          className="rounded-xl border border-amber-400/40 bg-amber-400/10 px-4 py-3 text-sm text-amber-200"
        >
          <strong>Embed warning:</strong> {embedWarning}
        </div>
      )}

      {preview && (
        <div className="flex flex-col gap-4 rounded-2xl border border-white/15 bg-ink/60 p-4 sm:flex-row sm:items-center">
          <div className="aspect-video w-full shrink-0 overflow-hidden rounded-xl bg-black sm:w-52">
            <img
              src={thumbnailUrl || preview.thumbnailUrl}
              alt={title || preview.title}
              className="h-full w-full object-cover"
            />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#38C7B2]">
              Live Preview · ID: {preview.youtubeId}
            </p>
            <p className="mt-1 truncate font-display text-lg font-bold text-mist">
              {title || preview.title}
            </p>
            <p className="truncate text-sm text-dim">
              {channelName || preview.channelName || "Channel unknown"}
            </p>
            <a
              href={`https://www.youtube.com/watch?v=${preview.youtubeId}`}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 inline-block text-xs text-[#E9B440] underline"
            >
              Open on YouTube ↗
            </a>
          </div>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm font-medium text-mist/90 sm:col-span-2">
          Title *
          <input
            type="text"
            required
            maxLength={180}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Video title"
            className={inputCls}
          />
        </label>

        <label className="block text-sm font-medium text-mist/90 sm:col-span-2">
          Description
          <textarea
            rows={3}
            maxLength={2000}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Short description shown on the watch page and in search previews"
            className={inputCls}
          />
        </label>

        <label className="block text-sm font-medium text-mist/90">
          Channel Name
          <input
            type="text"
            maxLength={120}
            value={channelName}
            onChange={(e) => setChannelName(e.target.value)}
            placeholder="Dashen Wave Studio"
            className={inputCls}
          />
        </label>

        <label className="block text-sm font-medium text-mist/90">
          Category
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className={inputCls}
          >
            {VIDEO_CATEGORIES.map((c) => (
              <option key={c} value={c} className="bg-ink text-mist">
                {c}
              </option>
            ))}
          </select>
        </label>

        <label className="block text-sm font-medium text-mist/90">
          Genre
          <input
            type="text"
            maxLength={80}
            value={genre}
            onChange={(e) => setGenre(e.target.value)}
            placeholder="Ethio-jazz, Afrobeat, Ambient…"
            className={inputCls}
          />
        </label>

        <label className="block text-sm font-medium text-mist/90">
          Mood
          <input
            type="text"
            maxLength={80}
            value={mood}
            onChange={(e) => setMood(e.target.value)}
            placeholder="calm, focus, party, romantic…"
            className={inputCls}
          />
        </label>

        <label className="block text-sm font-medium text-mist/90">
          Language
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className={inputCls}
          >
            <option value="en" className="bg-ink">English (en)</option>
            <option value="am" className="bg-ink">Amharic (am)</option>
            <option value="om" className="bg-ink">Afaan Oromoo (om)</option>
            <option value="ti" className="bg-ink">Tigrigna (ti)</option>
            <option value="fr" className="bg-ink">French (fr)</option>
            <option value="ar" className="bg-ink">Arabic (ar)</option>
            <option value="es" className="bg-ink">Spanish (es)</option>
          </select>
        </label>

        <label className="block text-sm font-medium text-mist/90">
          Publish Date
          <input
            type="date"
            value={publishedAt}
            onChange={(e) => setPublishedAt(e.target.value)}
            className={inputCls}
          />
        </label>

        <label className="block text-sm font-medium text-mist/90 sm:col-span-2">
          Tags (comma-separated)
          <input
            type="text"
            maxLength={400}
            value={tags}
            onChange={(e) => setTags(e.target.value)}
            placeholder="ethio-jazz, tizita, visualizer, live"
            className={inputCls}
          />
        </label>

        <label className="block text-sm font-medium text-mist/90 sm:col-span-2">
          Rights / License Status
          <select
            value={license}
            onChange={(e) => setLicense(e.target.value)}
            className={inputCls}
          >
            {VIDEO_LICENSES.map((l) => (
              <option key={l.value} value={l.value} className="bg-ink text-mist">
                {l.label}
              </option>
            ))}
          </select>
          {license === "UNVERIFIED" && (
            <span className="mt-1.5 block text-xs text-amber-300">
              ⚠ Warning: Unverified items show a warning badge in Admin and cannot be featured on the home page.
            </span>
          )}
        </label>
      </div>

      <div className="flex flex-wrap gap-6 pt-1">
        <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm text-mist">
          <input
            type="checkbox"
            checked={published}
            onChange={(e) => setPublished(e.target.checked)}
            className="h-4 w-4 rounded accent-[#38C7B2]"
          />
          <span>Published (visible on public site)</span>
        </label>

        <label
          className={`inline-flex items-center gap-2.5 text-sm ${
            license === "UNVERIFIED" ? "cursor-not-allowed text-dim" : "cursor-pointer text-mist"
          }`}
        >
          <input
            type="checkbox"
            disabled={license === "UNVERIFIED"}
            checked={featured && license !== "UNVERIFIED"}
            onChange={(e) => setFeatured(e.target.checked)}
            className="h-4 w-4 rounded accent-[#E9B440]"
          />
          <span>Featured on home page</span>
        </label>
      </div>

      <div className="flex flex-wrap items-center gap-3 pt-2">
        <button
          type="submit"
          disabled={saving || (mode === "create" && Boolean(preview?.duplicate))}
          className="rounded-full bg-[#E9B440] px-7 py-3 text-sm font-bold text-[#0F1623] transition-all hover:-translate-y-0.5 hover:shadow-[0_0_24px_rgba(233,180,64,0.45)] disabled:opacity-50 disabled:hover:translate-y-0"
        >
          {saving ? "Saving…" : mode === "create" ? "Save & Publish Video" : "Save Changes"}
        </button>

        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="rounded-full border border-white/20 px-5 py-3 text-sm font-medium text-mist transition-colors hover:bg-white/10"
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
