"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import type { PublicVideo } from "@/lib/videos";
import VideoForm from "./VideoForm";
import BulkImport from "./BulkImport";
import VideoTable from "./VideoTable";
import ChangePasswordForm from "./ChangePasswordForm";

type Tab = "manage" | "add" | "bulk" | "security";

export default function AdminDashboard({
  initialVideos,
  adminEmail,
  initialMustChangePassword = false,
}: {
  initialVideos: PublicVideo[];
  adminEmail: string;
  initialMustChangePassword?: boolean;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const requestedTab = searchParams.get("tab");

  const [videos, setVideos] = useState<PublicVideo[]>(initialVideos);
  const [mustChangePassword, setMustChangePassword] = useState(initialMustChangePassword);
  const [tab, setTab] = useState<Tab>(
    initialMustChangePassword || requestedTab === "security" ? "security" : "manage"
  );

  useEffect(() => {
    if (requestedTab === "security") {
      setTab("security");
    }
  }, [requestedTab]);

  function selectTab(next: Tab) {
    setTab(next);
    if (next !== "security" && requestedTab === "security") {
      router.replace("/admin", { scroll: false });
    }
  }
  const [editing, setEditing] = useState<PublicVideo | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [toast, setToast] = useState<{ kind: "ok" | "err"; text: string } | null>(null);

  function showToast(kind: "ok" | "err", text: string) {
    setToast({ kind, text });
    setTimeout(() => {
      setToast((prev) => (prev?.text === text ? null : prev));
    }, 4500);
  }

  async function refresh() {
    const res = await fetch("/api/admin/videos", { cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      setVideos(data.videos);
    }
  }

  async function patchVideo(id: string, body: Record<string, unknown>, okMsg: string) {
    setBusyId(id);
    try {
      const res = await fetch(`/api/admin/videos/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast("err", data.error || "Action failed.");
        return;
      }
      await refresh();
      showToast("ok", okMsg);
    } catch {
      showToast("err", "Network error.");
    } finally {
      setBusyId(null);
    }
  }

  async function deleteVideo(v: PublicVideo) {
    setBusyId(v.id);
    try {
      const res = await fetch(`/api/admin/videos/${v.id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) {
        showToast("err", data.error || "Delete failed.");
        return;
      }
      setVideos((prev) => prev.filter((item) => item.id !== v.id));
      showToast("ok", `Deleted "${v.title}".`);
    } catch {
      showToast("err", "Network error.");
    } finally {
      setBusyId(null);
    }
  }

  const publishedCount = videos.filter((v) => v.published).length;
  const draftCount = videos.length - publishedCount;
  const totalViews = videos.reduce((sum, v) => sum + v.siteViews, 0);

  return (
    <div className="space-y-8 py-10">
      {/* Header */}
      <div className="flex flex-col items-center border-b border-white/10 pb-8 text-center">
        <img
          src="/admin-logo.png"
          alt="Dashen Wave Admin Panel"
          className="h-44 w-auto object-contain drop-shadow-[0_0_32px_rgba(53,198,209,0.25)] sm:h-52 md:h-60"
        />
        <span className="mt-3 inline-flex items-center gap-2 rounded-full border border-[#E9B440]/35 bg-[#E9B440]/10 px-4 py-1 text-xs font-semibold uppercase tracking-widest text-[#E9B440]">
          ✦ Welcome Back
        </span>
        <h1 className="mt-3 font-display text-3xl font-extrabold sm:text-4xl">
          Welcome to <span className="text-gradient shimmer-text">Dashen Wave</span> Admin
        </h1>
        <p className="mt-2 text-sm text-dim">
          YouTube Video Manager · Signed in as{" "}
          <span className="font-medium text-mist">{adminEmail}</span>
        </p>

        <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/videos"
            className="rounded-full border border-white/20 bg-white/5 px-4 py-2 text-xs font-semibold text-mist transition-colors hover:border-[#38C7B2] hover:text-[#38C7B2]"
          >
            View Public Site ↗
          </Link>
        </div>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="glass rounded-2xl p-4">
          <p className="text-xs text-dim">Total Videos</p>
          <p className="mt-1 font-display text-2xl font-bold text-mist">{videos.length}</p>
        </div>
        <div className="glass rounded-2xl p-4">
          <p className="text-xs text-dim">Published</p>
          <p className="mt-1 font-display text-2xl font-bold text-[#38C7B2]">{publishedCount}</p>
        </div>
        <div className="glass rounded-2xl p-4">
          <p className="text-xs text-dim">Drafts</p>
          <p className="mt-1 font-display text-2xl font-bold text-[#E9B440]">{draftCount}</p>
        </div>
        <div className="glass rounded-2xl p-4">
          <p className="text-xs text-dim">On-Site Views</p>
          <p className="mt-1 font-display text-2xl font-bold text-mist">
            {totalViews.toLocaleString()}
          </p>
        </div>
      </div>

      {/* Temporary Password Reset Banner */}
      {mustChangePassword && (
        <div
          role="alert"
          className="flex flex-col justify-between gap-3 rounded-2xl border border-[#E9B440]/50 bg-[#E9B440]/15 px-5 py-4 text-sm text-mist sm:flex-row sm:items-center"
        >
          <div>
            <p className="font-semibold text-[#E9B440]">⚠ Temporary password active</p>
            <p className="mt-0.5 text-mist/85">
              Please replace your temporary password with a new permanent password now.
            </p>
          </div>
          {tab !== "security" && (
            <button
              type="button"
              onClick={() => selectTab("security")}
              className="shrink-0 rounded-full bg-[#E9B440] px-4 py-2 text-xs font-bold text-[#0F1623]"
            >
              Change Password
            </button>
          )}
        </div>
      )}

      {/* Toast Feedback */}
      {toast && (
        <div
          role="status"
          className={`rounded-xl border px-4 py-3 text-sm font-medium ${
            toast.kind === "ok"
              ? "border-[#38C7B2]/40 bg-[#38C7B2]/15 text-[#38C7B2]"
              : "border-red-500/40 bg-red-500/15 text-red-200"
          }`}
        >
          {toast.text}
        </div>
      )}

      {/* Tabs */}
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Admin sections">
        {(
          [
            { id: "manage", label: `Manage Videos (${videos.length})` },
            { id: "add", label: "+ Add Video by Link" },
            { id: "bulk", label: "Bulk Import" },
          ] as const
        ).map((item) => {
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => selectTab(item.id)}
              className={`rounded-full px-5 py-2.5 text-sm font-semibold transition-all ${
                active
                  ? "bg-[#E9B440] text-[#0F1623] shadow-[0_0_20px_rgba(233,180,64,0.35)]"
                  : "border border-white/15 bg-white/5 text-mist hover:border-white/35"
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {/* Active Panel */}
      <div className="glass rounded-3xl p-5 sm:p-8">
        {tab === "manage" && (
          <VideoTable
            videos={videos}
            busyId={busyId}
            onEdit={(v) => setEditing(v)}
            onTogglePublish={(v) =>
              patchVideo(
                v.id,
                { published: !v.published },
                v.published ? `"${v.title}" moved to draft.` : `"${v.title}" published.`
              )
            }
            onToggleFeatured={(v) =>
              patchVideo(
                v.id,
                { featured: !v.featured },
                v.featured ? `"${v.title}" unfeatured.` : `"${v.title}" featured on home.`
              )
            }
            onReorder={(v, direction) =>
              patchVideo(v.id, { direction }, `Reordered "${v.title}".`)
            }
            onDelete={deleteVideo}
          />
        )}

        {tab === "add" && (
          <VideoForm
            mode="create"
            onSuccess={async (_, message) => {
              await refresh();
              showToast("ok", message);
              setTab("manage");
            }}
          />
        )}

        {tab === "bulk" && (
          <BulkImport
            onImported={async (count) => {
              await refresh();
              showToast("ok", `Imported ${count} video${count === 1 ? "" : "s"} from YouTube.`);
            }}
          />
        )}

        {tab === "security" && (
          <div className="space-y-4">
            <button
              type="button"
              onClick={() => selectTab("manage")}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-dim transition-colors hover:text-[#E9B440]"
            >
              ← Back to Videos
            </button>
            <ChangePasswordForm
              mustChangePassword={mustChangePassword}
              onSuccess={(msg) => {
                setMustChangePassword(false);
                showToast("ok", msg);
              }}
            />
          </div>
        )}
      </div>

      {/* Edit Modal */}
      {editing && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-video-title"
          className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/75 p-4 py-10 backdrop-blur-sm"
        >
          <div className="glass w-full max-w-2xl rounded-3xl p-6 shadow-2xl sm:p-8">
            <div className="mb-5 flex items-center justify-between gap-4 border-b border-white/10 pb-4">
              <h2 id="edit-video-title" className="font-display text-2xl font-bold text-mist">
                Edit Video
              </h2>
              <button
                type="button"
                aria-label="Close edit dialog"
                onClick={() => setEditing(null)}
                className="rounded-full border border-white/20 px-3 py-1 text-sm text-dim hover:text-mist"
              >
                ✕
              </button>
            </div>

            <VideoForm
              mode="edit"
              initialVideo={editing}
              onCancel={() => setEditing(null)}
              onSuccess={async (_, message) => {
                setEditing(null);
                await refresh();
                showToast("ok", message);
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
