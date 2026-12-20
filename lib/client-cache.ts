"use client";

export const FAVS_KEY = "dw:favs";
export const LEGACY_FAVS_KEY = "favs";
export const RECENT_VIDEOS_KEY = "dw:recent-videos";
export const RECENT_SEARCHES_KEY = "dw:recent-searches";

const CACHE_EVENT = "dw:cache-change";

function isBrowser(): boolean {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

/**
 * Safely reads a JSON value from localStorage with legacy favorites migration.
 * Never throws in SSR, private browsing, or when stored data is corrupted.
 */
export function readCache<T>(key: string, fallback: T): T {
  if (!isBrowser()) return fallback;
  try {
    let raw = window.localStorage.getItem(key);

    // One-time migration from legacy "favs" key to "dw:favs".
    if (raw === null && key === FAVS_KEY) {
      const legacy = window.localStorage.getItem(LEGACY_FAVS_KEY);
      if (legacy !== null) {
        window.localStorage.setItem(FAVS_KEY, legacy);
        raw = legacy;
      }
    }

    if (raw === null) return fallback;
    const parsed = JSON.parse(raw) as T;
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

/**
 * Writes a JSON value to localStorage and notifies all listeners in the same tab
 * (other tabs receive the native `storage` event automatically).
 */
export function writeCache<T>(key: string, value: T): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    window.dispatchEvent(new CustomEvent(CACHE_EVENT, { detail: { key } }));
  } catch {
    // Ignore quota/privacy mode errors cleanly.
  }
}

export function subscribeCache(key: string, onChange: () => void): () => void {
  if (!isBrowser()) return () => {};

  const onLocal = (e: Event) => {
    const detail = (e as CustomEvent<{ key?: string }>).detail;
    if (!detail?.key || detail.key === key) {
      onChange();
    }
  };

  const onStorage = (e: StorageEvent) => {
    if (e.key === null || e.key === key || (key === FAVS_KEY && e.key === LEGACY_FAVS_KEY)) {
      onChange();
    }
  };

  window.addEventListener(CACHE_EVENT, onLocal);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(CACHE_EVENT, onLocal);
    window.removeEventListener("storage", onStorage);
  };
}
