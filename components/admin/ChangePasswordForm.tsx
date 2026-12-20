"use client";

import { useState } from "react";

export default function ChangePasswordForm({
  mustChangePassword,
  onSuccess,
}: {
  mustChangePassword: boolean;
  onSuccess: (message: string) => void;
}) {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPasswords, setShowPasswords] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (newPassword !== confirmPassword) {
      setError("New password and confirmation do not match.");
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/admin/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentPassword,
          newPassword,
          confirmPassword,
        }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Failed to update password.");
        return;
      }

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      const msg = data.message || "Password updated successfully.";
      setSuccess(msg);
      onSuccess(msg);
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  const inputType = showPasswords ? "text" : "password";
  const inputCls =
    "mt-1.5 w-full rounded-xl border border-white/15 bg-ink/80 px-4 py-3 text-sm text-mist placeholder:text-dim/60 focus:border-[#E9B440] focus:outline-none";

  return (
    <div className="mx-auto max-w-lg space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold text-mist">Change Password</h2>
        <p className="mt-1 text-sm text-dim">
          {mustChangePassword
            ? "You signed in with a temporary password. Please set a new permanent password right now."
            : "Update your admin password. Use at least 8 characters with letters and numbers."}
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-200"
        >
          {error}
        </div>
      )}

      {success && (
        <div
          role="status"
          className="rounded-xl border border-[#38C7B2]/40 bg-[#38C7B2]/15 px-4 py-3 text-sm font-medium text-[#38C7B2]"
        >
          {success}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <label className="block text-sm font-medium text-mist/90">
          {mustChangePassword ? "Current or Temporary Password" : "Current Password"}
          <input
            type={inputType}
            required
            autoComplete="current-password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            placeholder={mustChangePassword ? "DW-XXXX-XXXX" : "Enter current password"}
            className={inputCls}
          />
        </label>

        <label className="block text-sm font-medium text-mist/90">
          New Password
          <input
            type={inputType}
            required
            minLength={8}
            autoComplete="new-password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="At least 8 characters (letters + numbers)"
            className={inputCls}
          />
        </label>

        <label className="block text-sm font-medium text-mist/90">
          Confirm New Password
          <input
            type={inputType}
            required
            minLength={8}
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Re-enter new password"
            className={inputCls}
          />
        </label>

        <div className="flex items-center justify-between gap-3 pt-1">
          <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-dim">
            <input
              type="checkbox"
              checked={showPasswords}
              onChange={(e) => setShowPasswords(e.target.checked)}
              className="h-3.5 w-3.5 rounded accent-[#38C7B2]"
            />
            <span>Show passwords</span>
          </label>
          <span className="text-xs text-dim">Min 8 chars · letters &amp; numbers</span>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="w-full rounded-full bg-[#E9B440] px-7 py-3.5 text-sm font-bold text-[#0F1623] transition-all hover:-translate-y-0.5 hover:shadow-[0_0_24px_rgba(233,180,64,0.45)] disabled:opacity-60 disabled:hover:translate-y-0 sm:w-auto"
        >
          {saving ? "Updating…" : "Update Password"}
        </button>
      </form>
    </div>
  );
}
