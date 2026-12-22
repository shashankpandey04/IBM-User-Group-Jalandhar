"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle, Key } from "@phosphor-icons/react";
import { createClient } from "@/lib/supabase/client";

export default function ResetPasswordPage() {
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [saving, setSaving] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirm) {
      setError("Passwords do not match.");
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const supabase = createClient();
      const { error: updErr } = await supabase.auth.updateUser({ password });
      if (updErr) {
        setError(updErr.message);
      } else {
        setDone(true);
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="bg-canvas py-16 md:py-24">
      <div className="mx-auto max-w-md px-6">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-muted hover:text-ink"
        >
          <ArrowLeft size={15} weight="bold" />
          Back to Portal
        </Link>

        <div className="mt-8 rounded-2xl border border-border-hairline bg-surface p-8">
          <span className="meta-label text-cobalt">Account Recovery</span>
          <h1 className="mt-2 font-display text-2xl font-bold text-ink">
            Set a new password
          </h1>

          {done ? (
            <div className="mt-6 space-y-4">
              <div className="flex items-center gap-2 rounded-xl border border-track-oss/30 bg-track-oss-soft px-4 py-3 text-xs font-medium text-track-oss">
                <CheckCircle size={16} weight="duotone" />
                Password updated successfully.
              </div>
              <Link
                href="/dashboard"
                className="inline-flex items-center justify-center rounded-full bg-cobalt px-6 py-2.5 text-xs font-medium text-white hover:bg-cobalt-hover"
              >
                Go to Member Portal
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              {error && (
                <div className="rounded-xl border border-track-cloud/30 bg-track-cloud-soft px-4 py-3 text-xs font-medium text-track-cloud">
                  {error}
                </div>
              )}

              <div>
                <label className="meta-label block text-ink-muted">
                  New Password
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-border-hairline bg-canvas px-4 py-2.5 text-sm text-ink focus:border-cobalt focus:outline-none"
                />
              </div>

              <div>
                <label className="meta-label block text-ink-muted">
                  Confirm Password
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-border-hairline bg-canvas px-4 py-2.5 text-sm text-ink focus:border-cobalt focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={saving}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-cobalt px-6 py-3 text-sm font-medium text-white hover:bg-cobalt-hover disabled:opacity-60"
              >
                <Key size={15} weight="bold" />
                {saving ? "Updating..." : "Update Password"}
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
