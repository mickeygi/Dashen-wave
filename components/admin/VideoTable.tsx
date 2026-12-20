"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import type { PublicVideo } from "@/lib/videos";
import { getLicenseLabel, VIDEO_CATEGORIES } from "@/lib/validators";

type Props = {
  videos: PublicVideo[];
  busyId: string | null;
  onEdit: (v: PublicVideo) => void;
  onTogglePublish: (v: PublicVideo) => void;
  onToggleFeatured: (v: PublicVideo) => void;
  onReorder: (v: PublicVideo, direction: "up" | "down") => void;
  onDelete: (v: PublicVideo) => void;
};

export default function VideoTable({
  videos,
  busyId,
  onEdit,
  onTogglePublish,
  onToggleFeatured,
  onReorder,
  onDelete,
}: Props) {
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [confirmDelete, setConfirmDelete] = useState<PublicVideo | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return videos.filter((v) => {
      if (categoryFilter !== "All" && v.category !== categoryFilter) return false;
      if (statusFilter === "published" && !v.published) return false;
      if (statusFilter === "draft" && v.published) return false;
      if (statusFilter === "featured" && !v.featured) return false;
      if (statusFilter === "unverified" && v.license !== "UNVERIFIED") return false;
      if (!q) return true;
      return `${v.title} ${v.channelName} ${v.youtubeId} ${v.genre} ${v.tags}`
        .toLowerCase()
        .includes(q);
    });
  }, [videos, search, categoryFilter, statusFilter]);

  const fmtDate = (iso: string) =>
    new Date(iso).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });

  const filterActive = search.trim() !== "" || categoryFilter !== "All" || statusFilter !== "All";

  return (
    <div className="space-y-5">
      {/* Search & Filters */}
      <div className="grid gap-3 sm:grid-cols-3">
        <input
          type="search"
          aria-label="Search videos"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search title, channel, ID, tag…"
          className="rounded-xl border border-white/15 bg-ink/80 px-4 py-2.5 text-sm text-mist placeholder:text-dim/60 focus:border-[#E9B440] focus:outline-none"
        />

        <select
          aria-label="Filter by category"
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="rounded-xl border border-white/15 bg-ink/80 px-3.5 py-2.5 text-sm text-mist focus:border-[#E9B440] focus:outline-none"
        >
          <option value="All" className="bg-ink">All Categories</option>
          {VIDEO_CATEGORIES.map((c) => (
            <option key={c} value={c} className="bg-ink">{c}</option>
          ))}
        </select>

        <select
          aria-label="Filter by status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border border-white/15 bg-ink/80 px-3.5 py-2.5 text-sm text-mist focus:border-[#E9B440] focus:outline-none"
        >
          <option value="All" className="bg-ink">All Statuses</option>
          <option value="published" className="bg-ink">Published</option>
          <option value="draft" className="bg-ink">Draft</option>
          <option value="featured" className="bg-ink">Featured</option>
          <option value="unverified" className="bg-ink">Unverified</option>
        </select>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/15 bg-ink/40 p-10 text-center text-dim">
          No videos match your filter. Add a YouTube link to get started.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-white/10">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="border-b border-white/10 bg-ink/80 text-xs uppercase tracking-wider text-dim">
              <tr>
                <th className="px-4 py-3">Video</th>
                <th className="px-3 py-3">Category</th>
                <th className="px-3 py-3">Status &amp; Rights</th>
                <th className="px-3 py-3">Date</th>
                <th className="px-3 py-3 text-right">Site Views</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {filtered.map((v, idx) => {
                const isBusy = busyId === v.id;
                return (
                  <tr
                    key={v.id}
                    className={`bg-slate2/25 transition-colors hover:bg-slate2/50 ${
                      isBusy ? "opacity-60" : ""
                    }`}
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <img
                          src={v.thumbnailUrl}
                          alt={v.title}
                          className="h-12 w-20 shrink-0 rounded-lg object-cover border border-white/10"
                        />
                        <div className="min-w-0 max-w-[230px]">
                          <Link
                            href={`/watch/${v.slug}`}
                            target="_blank"
                            className="block truncate font-semibold text-mist hover:text-[#E9B440]"
                          >
                            {v.title}
                          </Link>
                          <p className="truncate text-xs text-dim">
                            {v.channelName || "YouTube"} · {v.youtubeId}
                          </p>
                          {v.embedWarning && (
                            <p className="mt-0.5 text-[11px] text-amber-300">⚠ Embed warning</p>
                          )}
                        </div>
                      </div>
                    </td>

                    <td className="px-3 py-3 whitespace-nowrap text-xs text-mist/85">
                      {v.category}
                    </td>

                    <td className="px-3 py-3">
                      <div className="flex flex-wrap gap-1.5">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                            v.published
                              ? "bg-[#38C7B2]/15 text-[#38C7B2]"
                              : "bg-white/10 text-dim"
                          }`}
                        >
                          {v.published ? "Published" : "Draft"}
                        </span>
                        {v.featured && (
                          <span className="rounded-full bg-[#E9B440]/20 px-2.5 py-0.5 text-[11px] font-semibold text-[#E9B440]">
                            ★ Featured
                          </span>
                        )}
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                            v.license === "UNVERIFIED"
                              ? "border border-amber-400/40 bg-amber-400/15 text-amber-200"
                              : "border border-white/10 bg-white/5 text-dim"
                          }`}
                        >
                          {v.license === "UNVERIFIED" ? "⚠ " : ""}
                          {getLicenseLabel(v.license)}
                        </span>
                      </div>
                    </td>

                    <td className="px-3 py-3 whitespace-nowrap text-xs text-dim">
                      {fmtDate(v.publishedAt)}
                    </td>

                    <td className="px-3 py-3 text-right tabular-nums text-sm text-mist">
                      {v.siteViews.toLocaleString()}
                    </td>

                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex flex-wrap justify-end gap-1.5">
                        {!filterActive && (
                          <>
                            <button
                              type="button"
                              disabled={isBusy || idx === 0}
                              onClick={() => onReorder(v, "up")}
                              aria-label={`Move ${v.title} up`}
                              title="Move up"
                              className="rounded-lg border border-white/15 bg-white/5 px-2 py-1 text-xs text-mist hover:border-[#E9B440] disabled:opacity-30"
                            >
                              ↑
                            </button>
                            <button
                              type="button"
                              disabled={isBusy || idx === filtered.length - 1}
                              onClick={() => onReorder(v, "down")}
                              aria-label={`Move ${v.title} down`}
                              title="Move down"
                              className="rounded-lg border border-white/15 bg-white/5 px-2 py-1 text-xs text-mist hover:border-[#E9B440] disabled:opacity-30"
                            >
                              ↓
                            </button>
                          </>
                        )}
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => onEdit(v)}
                          className="rounded-lg border border-white/15 bg-white/5 px-2.5 py-1 text-xs font-medium text-mist hover:border-[#E9B440] hover:text-[#E9B440]"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => onTogglePublish(v)}
                          className="rounded-lg border border-white/15 bg-white/5 px-2.5 py-1 text-xs font-medium text-mist hover:border-[#38C7B2] hover:text-[#38C7B2]"
                        >
                          {v.published ? "Unpublish" : "Publish"}
                        </button>
                        <button
                          type="button"
                          disabled={isBusy || (v.license === "UNVERIFIED" && !v.featured)}
                          onClick={() => onToggleFeatured(v)}
                          title={
                            v.license === "UNVERIFIED"
                              ? "Unverified items cannot be featured"
                              : v.featured
                              ? "Remove from featured"
                              : "Feature on home page"
                          }
                          className={`rounded-lg border px-2.5 py-1 text-xs font-medium disabled:opacity-35 ${
                            v.featured
                              ? "border-[#E9B440]/50 bg-[#E9B440]/15 text-[#E9B440]"
                              : "border-white/15 bg-white/5 text-mist hover:border-[#E9B440]"
                          }`}
                        >
                          {v.featured ? "Unfeature" : "Feature"}
                        </button>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => setConfirmDelete(v)}
                          className="rounded-lg border border-red-500/30 bg-red-500/10 px-2.5 py-1 text-xs font-medium text-red-300 hover:bg-red-500/20"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {confirmDelete && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="del-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
        >
          <div className="glass w-full max-w-md rounded-2xl p-6 shadow-2xl">
            <h2 id="del-title" className="font-display text-xl font-bold text-mist">
              Delete video?
            </h2>
            <p className="mt-2 text-sm text-dim">
              Remove <strong className="text-mist">{confirmDelete.title}</strong> from your website? The original video on YouTube will not be affected.
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setConfirmDelete(null)}
                className="rounded-full border border-white/20 px-4 py-2 text-sm font-medium text-mist hover:bg-white/10"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  const target = confirmDelete;
                  setConfirmDelete(null);
                  onDelete(target);
                }}
                className="rounded-full bg-red-500 px-5 py-2 text-sm font-bold text-white hover:bg-red-400"
              >
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
