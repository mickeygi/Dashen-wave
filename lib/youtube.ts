const YOUTUBE_ID_RE = /^[A-Za-z0-9_-]{11}$/;

const ALLOWED_HOSTS = new Set([
  "youtube.com",
  "www.youtube.com",
  "m.youtube.com",
  "music.youtube.com",
  "youtube-nocookie.com",
  "www.youtube-nocookie.com",
  "youtu.be",
  "www.youtu.be",
]);

/**
 * Extracts an 11-character YouTube video ID from common YouTube URL formats:
 * watch?v=, youtu.be/, shorts/, embed/, live/, with extra params or timestamps.
 * Returns null for anything else.
 */
export function extractYouTubeId(input: string): string | null {
  if (typeof input !== "string") return null;
  const raw = input.trim();
  if (!raw) return null;

  let candidate = raw;
  // Reject bare strings unless they are a valid URL or start with a known YouTube host.
  if (!/^https?:\/\//i.test(candidate)) {
    if (/^(www\.|m\.|music\.)?(youtube\.com|youtube-nocookie\.com|youtu\.be)\//i.test(candidate)) {
      candidate = `https://${candidate}`;
    } else {
      return null;
    }
  }

  let url: URL;
  try {
    url = new URL(candidate);
  } catch {
    return null;
  }

  if (url.protocol !== "https:" && url.protocol !== "http:") return null;
  const host = url.hostname.toLowerCase();
  if (!ALLOWED_HOSTS.has(host)) return null;

  const segments = url.pathname.split("/").filter(Boolean);

  // youtu.be/<id>
  if (host === "youtu.be" || host === "www.youtu.be") {
    const id = segments[0] ?? "";
    return YOUTUBE_ID_RE.test(id) ? id : null;
  }

  // /watch?v=<id>
  if (segments[0] === "watch") {
    const id = url.searchParams.get("v") ?? "";
    return YOUTUBE_ID_RE.test(id) ? id : null;
  }

  // /shorts/<id>, /embed/<id>, /live/<id>, /v/<id>
  if (
    segments.length >= 2 &&
    (segments[0] === "shorts" || segments[0] === "embed" || segments[0] === "live" || segments[0] === "v")
  ) {
    const id = segments[1] ?? "";
    return YOUTUBE_ID_RE.test(id) ? id : null;
  }

  return null;
}

export function getThumbnailUrl(youtubeId: string): string {
  return `https://i.ytimg.com/vi/${youtubeId}/hqdefault.jpg`;
}

export function getMaxResThumbnailUrl(youtubeId: string): string {
  return `https://i.ytimg.com/vi/${youtubeId}/maxresdefault.jpg`;
}

export function getWatchUrl(youtubeId: string): string {
  return `https://www.youtube.com/watch?v=${youtubeId}`;
}

export function getEmbedUrl(youtubeId: string, autoplay = true): string {
  const params = new URLSearchParams({
    rel: "0",
    modestbranding: "1",
    playsinline: "1",
  });
  if (autoplay) params.set("autoplay", "1");
  return `https://www.youtube-nocookie.com/embed/${youtubeId}?${params.toString()}`;
}

/**
 * Strips HTML tags and control characters, normalizes whitespace, and enforces a max length.
 */
export function sanitizeText(value: string, maxLen = 500): string {
  return value
    .replace(/<[^>]*>/g, "")
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .replace(/[ \t]+/g, " ")
    .replace(/\r?\n{3,}/g, "\n\n")
    .trim()
    .slice(0, maxLen);
}

/**
 * Normalizes comma-separated tags into a clean, deduplicated comma-separated string.
 */
export function sanitizeTags(raw: string, maxTags = 15): string {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const part of raw.split(",")) {
    const clean = sanitizeText(part, 40).toLowerCase();
    if (clean && !seen.has(clean)) {
      seen.add(clean);
      out.push(clean);
      if (out.length >= maxTags) break;
    }
  }
  return out.join(",");
}

export function parseTags(tags: string): string[] {
  return tags
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean);
}

/**
 * Builds a deterministic, URL-safe slug appended with a short suffix of the YouTube ID
 * to minimize collisions while remaining human-readable.
 */
export function slugify(text: string, fallbackId: string): string {
  const base = sanitizeText(text, 120)
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
  const suffix = fallbackId.toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 6) || "video";
  return base ? `${base}-${suffix}` : `video-${fallbackId.toLowerCase()}`;
}

export type OEmbedResult =
  | {
      ok: true;
      embeddable: boolean;
      youtubeId: string;
      title: string;
      channelName: string;
      thumbnailUrl: string;
      warning?: string;
    }
  | {
      ok: false;
      embeddable: false;
      youtubeId: string;
      error: string;
    };

/**
 * Calls YouTube's official oEmbed endpoint (no API key required).
 * Distinguishes between private/removed videos (404) and embedding-disabled videos (401/403).
 */
export async function fetchYouTubeOEmbed(youtubeId: string): Promise<OEmbedResult> {
  if (!YOUTUBE_ID_RE.test(youtubeId)) {
    return {
      ok: false,
      embeddable: false,
      youtubeId,
      error: "Invalid YouTube video ID.",
    };
  }

  const endpoint = `https://www.youtube.com/oembed?url=${encodeURIComponent(getWatchUrl(youtubeId))}&format=json`;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);

  try {
    const res = await fetch(endpoint, {
      signal: controller.signal,
      headers: { Accept: "application/json" },
      cache: "no-store",
    });

    if (res.status === 401 || res.status === 403) {
      return {
        ok: true,
        embeddable: false,
        youtubeId,
        title: `YouTube Video (${youtubeId})`,
        channelName: "",
        thumbnailUrl: getThumbnailUrl(youtubeId),
        warning: "Embedding appears disabled or restricted by the video owner. The embedded player may not play on this site.",
      };
    }

    if (res.status === 404 || res.status === 400) {
      return {
        ok: false,
        embeddable: false,
        youtubeId,
        error: "Video not found, private, or removed from YouTube.",
      };
    }

    if (!res.ok) {
      return {
        ok: false,
        embeddable: false,
        youtubeId,
        error: `YouTube returned an unexpected status (${res.status}).`,
      };
    }

    const data = (await res.json()) as {
      title?: string;
      author_name?: string;
      thumbnail_url?: string;
    };

    const title = sanitizeText(data.title ?? "", 180) || `YouTube Video (${youtubeId})`;
    const channelName = sanitizeText(data.author_name ?? "", 120);
    const thumbnailUrl =
      typeof data.thumbnail_url === "string" && data.thumbnail_url.startsWith("https://")
        ? data.thumbnail_url
        : getThumbnailUrl(youtubeId);

    return {
      ok: true,
      embeddable: true,
      youtubeId,
      title,
      channelName,
      thumbnailUrl,
    };
  } catch (err) {
    const isAbort = err instanceof Error && err.name === "AbortError";
    return {
      ok: true,
      embeddable: true,
      youtubeId,
      title: `YouTube Video (${youtubeId})`,
      channelName: "",
      thumbnailUrl: getThumbnailUrl(youtubeId),
      warning: isAbort
        ? "Timed out reaching YouTube oEmbed. You can still enter details manually."
        : "Could not verify video metadata with YouTube oEmbed. Check that the video is public and embeddable.",
    };
  } finally {
    clearTimeout(timeout);
  }
}
