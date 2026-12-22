"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  CheckCircle,
  Key,
  MagnifyingGlass,
} from "@phosphor-icons/react";
import {
  sendUserPasswordResetAction,
  updateUserProfileAction,
} from "@/app/admin/actions";
import { TRACK_LIST } from "@/lib/tracks";
import type { Profile, TrackId, UserRole } from "@/lib/types";

export default function UsersManager({ users }: { users: Profile[] }) {
  const router = useRouter();
  const [state, setState] = useState<Profile[]>(users);
  const [query, setQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState<string>("all");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [resetBusyId, setResetBusyId] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setState(users);
  }, [users]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return state.filter((u) => {
      if (roleFilter !== "all" && u.role !== roleFilter) return false;
      if (!q) return true;
      return (
        u.full_name.toLowerCase().includes(q) ||
        (u.email?.toLowerCase().includes(q) ?? false) ||
        u.role.toLowerCase().includes(q)
      );
    });
  }, [state, query, roleFilter]);

  const updateRow = (id: string, patch: Partial<Profile>) => {
    setNotice(null);
    setState((prev) =>
      prev.map((u) => (u.id === id ? { ...u, ...patch } : u))
    );
  };

  const handleSaveRole = async (u: Profile) => {
    setBusyId(u.id);
    setNotice(null);
    setError(null);
    const res = await updateUserProfileAction({
      id: u.id,
      role: u.role,
      assigned_track: u.assigned_track,
    });
    setBusyId(null);
    if (!res.ok) {
      setError(res.error || "Failed to update user");
      return;
    }
    setNotice(`Updated role for ${u.full_name}.`);
    router.refresh();
  };

  const handlePasswordReset = async (u: Profile) => {
    if (!u.email) {
      setError("This user has no email address on record.");
      return;
    }
    setResetBusyId(u.id);
    setNotice(null);
    setError(null);
    const res = await sendUserPasswordResetAction({
      email: u.email,
      redirectTo: `${window.location.origin}/auth/callback?next=/reset-password`,
    });
    setResetBusyId(null);
    if (!res.ok) {
      setError(res.error || "Failed to send password reset email");
      return;
    }
    setNotice(`Password reset link sent to ${u.email}.`);
  };

  return (
    <div className="space-y-5">
      {/* Search & Role Filter */}
      <div className="flex flex-col gap-3 rounded-2xl border border-border-hairline bg-surface p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1">
          <MagnifyingGlass
            size={15}
            weight="bold"
            className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-ink-subtle"
          />
          <input
            type="search"
            placeholder="Search registered users by name or email..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full rounded-xl border border-border-hairline bg-canvas py-2 pr-4 pl-9 text-xs text-ink placeholder:text-ink-subtle focus:border-cobalt focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {["all", "member", "campus_lead", "track_lead", "admin"].map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRoleFilter(r)}
              className={`rounded-full border px-3 py-1 font-mono text-[11px] transition-colors ${
                roleFilter === r
                  ? "border-cobalt bg-cobalt text-white"
                  : "border-border-hairline bg-canvas text-ink-muted hover:text-ink"
              }`}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-track-cloud/30 bg-track-cloud-soft px-4 py-3 text-xs font-medium text-track-cloud">
          {error}
        </div>
      )}

      {notice && (
        <div className="flex items-center gap-2 rounded-xl border border-track-oss/30 bg-track-oss-soft px-4 py-3 text-xs font-medium text-track-oss">
          <CheckCircle size={15} weight="duotone" />
          {notice}
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-border-hairline bg-surface p-10 text-center text-sm text-ink-muted">
          No users match the current filter.
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((u) => (
            <div
              key={u.id}
              className="flex flex-col justify-between gap-4 rounded-2xl border border-border-hairline bg-surface p-5 lg:flex-row lg:items-center"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-display text-base font-bold text-ink">
                    {u.full_name}
                  </h2>
                  <span className="meta-label rounded-full border border-border-hairline bg-canvas px-2.5 py-0.5 text-[10px] text-cobalt">
                    {u.role}
                  </span>
                </div>
                <p className="mt-0.5 text-xs text-ink-muted">
                  {u.email || "No email"}
                  {u.institution ? ` • ${u.institution}` : ""}
                  {" • Joined "}
                  {new Date(u.created_at).toLocaleDateString("en-IN")}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={u.role}
                  onChange={(e) =>
                    updateRow(u.id, { role: e.target.value as UserRole })
                  }
                  className="rounded-xl border border-border-hairline bg-canvas px-3 py-1.5 font-mono text-xs text-ink"
                >
                  <option value="member">member</option>
                  <option value="campus_lead">campus_lead</option>
                  <option value="track_lead">track_lead</option>
                  <option value="admin">admin</option>
                </select>

                {u.role === "track_lead" && (
                  <select
                    value={u.assigned_track ?? "ai"}
                    onChange={(e) =>
                      updateRow(u.id, {
                        assigned_track: e.target.value as TrackId,
                      })
                    }
                    className="rounded-xl border border-border-hairline bg-canvas px-3 py-1.5 text-xs text-ink"
                  >
                    {TRACK_LIST.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.shortLabel}
                      </option>
                    ))}
                  </select>
                )}

                <button
                  type="button"
                  disabled={busyId === u.id}
                  onClick={() => handleSaveRole(u)}
                  className="rounded-full bg-cobalt px-4 py-1.5 text-xs font-medium text-white hover:bg-cobalt-hover disabled:opacity-60"
                >
                  {busyId === u.id ? "Saving..." : "Save Role"}
                </button>

                <button
                  type="button"
                  disabled={resetBusyId === u.id || !u.email}
                  onClick={() => handlePasswordReset(u)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-border-hairline bg-canvas px-3.5 py-1.5 text-xs font-medium text-ink transition-colors hover:border-cobalt hover:text-cobalt disabled:opacity-50"
                >
                  <Key size={13} weight="duotone" />
                  {resetBusyId === u.id ? "Sending..." : "Reset Password"}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
