"use client";

import { useCallback, useEffect, useState } from "react";
import {
  FAVS_KEY,
  RECENT_SEARCHES_KEY,
  RECENT_VIDEOS_KEY,
  readCache,
  subscribeCache,
  writeCache,
} from "@/lib/client-cache";

function readStringArray(key: string): string[] {
  const val = readCache<unknown>(key, []);
  if (!Array.isArray(val)) return [];
  return val.filter((item): item is string => typeof item === "string" && item.trim().length > 0);
}

/**
 * Synced favorites hook backed by localStorage.
 * Always reads the latest stored list before mutating and broadcasts updates across
 * all components on the page and all open browser tabs.
 */
export function useFavs() {
  const [ids, setIds] = useState<string[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const sync = () => setIds(readStringArray(FAVS_KEY));
    sync();
    setHydrated(true);
    return subscribeCache(FAVS_KEY, sync);
  }, []);

  const toggle = useCallback((id: string) => {
    const current = readStringArray(FAVS_KEY);
    const next = current.includes(id)
      ? current.filter((x) => x !== id)
      : [id, ...current];
    writeCache(FAVS_KEY, next);
    setIds(next);
  }, []);

  const isFav = useCallback((id: string) => ids.includes(id), [ids]);

  const clearFavs = useCallback(() => {
    writeCache(FAVS_KEY, []);
    setIds([]);
  }, []);

  return { ids, hydrated, toggle, isFav, clearFavs };
}

const MAX_RECENT_VIDEOS = 12;

/**
 * Tracks recently watched YouTube video IDs on this device (most recent first).
 */
export function useRecentVideos() {
  const [ids, setIds] = useState<string[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const sync = () => setIds(readStringArray(RECENT_VIDEOS_KEY));
    sync();
    setHydrated(true);
    return subscribeCache(RECENT_VIDEOS_KEY, sync);
  }, []);

  const recordWatch = useCallback((id: string) => {
    if (!id) return;
    const current = readStringArray(RECENT_VIDEOS_KEY);
    const next = [id, ...current.filter((x) => x !== id)].slice(0, MAX_RECENT_VIDEOS);
    writeCache(RECENT_VIDEOS_KEY, next);
    setIds(next);
  }, []);

  const clearRecent = useCallback(() => {
    writeCache(RECENT_VIDEOS_KEY, []);
    setIds([]);
  }, []);

  return { ids, hydrated, recordWatch, clearRecent };
}

const MAX_RECENT_SEARCHES = 8;

/**
 * Stores recent search terms locally on this device so visitors can re-run searches quickly.
 */
export function useRecentSearches() {
  const [queries, setQueries] = useState<string[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const sync = () => setQueries(readStringArray(RECENT_SEARCHES_KEY));
    sync();
    setHydrated(true);
    return subscribeCache(RECENT_SEARCHES_KEY, sync);
  }, []);

  const addSearch = useCallback((raw: string) => {
    const q = raw.trim().slice(0, 80);
    if (q.length < 2) return;
    const current = readStringArray(RECENT_SEARCHES_KEY);
    const next = [q, ...current.filter((x) => x.toLowerCase() !== q.toLowerCase())].slice(
      0,
      MAX_RECENT_SEARCHES
    );
    writeCache(RECENT_SEARCHES_KEY, next);
    setQueries(next);
  }, []);

  const removeSearch = useCallback((raw: string) => {
    const current = readStringArray(RECENT_SEARCHES_KEY);
    const next = current.filter((x) => x.toLowerCase() !== raw.toLowerCase());
    writeCache(RECENT_SEARCHES_KEY, next);
    setQueries(next);
  }, []);

  const clearSearches = useCallback(() => {
    writeCache(RECENT_SEARCHES_KEY, []);
    setQueries([]);
  }, []);

  return { queries, hydrated, addSearch, removeSearch, clearSearches };
}
