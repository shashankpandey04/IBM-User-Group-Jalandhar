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
    <section className="bg-[#FAF8F5] py-16 md:py-24">
      <div className="mx-auto max-w-md px-4 sm:px-6">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-1.5 rounded-full border border-[#E5DFD5] bg-white px-4 py-1.5 text-xs font-bold text-[#1A1918] hover:border-[#1A1918]"
        >
          <ArrowLeft size={14} weight="bold" />
          Back to Portal
        </Link>

        <div className="mt-8 rounded-3xl border-[1.5px] border-[#1A1918] bg-white p-8 shadow-[4px_4px_0px_#1A1918]">
          <span className="inline-flex rounded-full bg-[#FFD866] px-3 py-0.5 text-[11px] font-bold text-[#2B2308]">
            Account Recovery
          </span>
          <h1 className="mt-3 font-display text-2xl font-extrabold text-[#1A1918]">
            Set a new password
          </h1>

          {done ? (
            <div className="mt-6 space-y-4">
              <div className="flex items-center gap-2 rounded-2xl border border-[#19472B]/30 bg-[#D7F0E0] px-4 py-3 text-xs font-bold text-[#19472B]">
                <CheckCircle size={16} weight="duotone" />
                Password updated successfully.
              </div>
              <Link
                href="/dashboard"
                className="inline-flex items-center justify-center rounded-full border-[1.5px] border-[#1A1918] bg-[#F05A3E] px-6 py-2.5 text-xs font-bold text-white shadow-[2px_2px_0px_#1A1918] hover:bg-[#D9482D]"
              >
                Go to Member Portal
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              {error && (
                <div className="rounded-2xl border border-[#da1e28]/30 bg-[#fff1f1] px-4 py-3 text-xs font-semibold text-[#da1e28]">
                  {error}
                </div>
              )}

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5E5A54]">
                  New Password
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border-[1.5px] border-[#E5DFD5] bg-[#FAF8F5] px-4 py-2.5 text-sm text-[#1A1918] focus:border-[#F05A3E] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#5E5A54]">
                  Confirm Password
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border-[1.5px] border-[#E5DFD5] bg-[#FAF8F5] px-4 py-2.5 text-sm text-[#1A1918] focus:border-[#F05A3E] focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={saving}
                className="flex w-full items-center justify-center gap-2 rounded-full border-[1.5px] border-[#1A1918] bg-[#F05A3E] px-6 py-3 text-sm font-bold text-white shadow-[3px_3px_0px_#1A1918] hover:bg-[#D9482D] disabled:opacity-60"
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
