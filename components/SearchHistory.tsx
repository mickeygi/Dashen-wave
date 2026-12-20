"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRecentSearches } from "./Favs";

export default function SearchHistory({ activeQuery }: { activeQuery: string }) {
  const { queries, hydrated, addSearch, removeSearch, clearSearches } = useRecentSearches();

  useEffect(() => {
    if (activeQuery && activeQuery.trim().length >= 2) {
      addSearch(activeQuery);
    }
  }, [activeQuery, addSearch]);

  if (!hydrated || queries.length === 0) return null;

  return (
    <div className="flex flex-wrap items-center gap-2 text-xs">
      <span className="font-medium text-dim">Recent:</span>
      {queries.map((q) => (
        <span
          key={q}
          className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/5 pl-3 pr-1.5 py-1 text-mist/85"
        >
          <Link
            href={`/search?q=${encodeURIComponent(q)}`}
            className="transition-colors hover:text-gold"
          >
            {q}
          </Link>
          <button
            type="button"
            onClick={() => removeSearch(q)}
            aria-label={`Remove recent search ${q}`}
            className="rounded-full px-1 text-dim transition-colors hover:text-mist"
          >
            ×
          </button>
        </span>
      ))}
      <button
        type="button"
        onClick={clearSearches}
        className="ml-1 text-dim underline transition-colors hover:text-gold"
      >
        Clear
      </button>
    </div>
  );
}
