"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Fingerprint,
  PencilSimple,
  Plus,
  Trash,
} from "@phosphor-icons/react";
import { createClient } from "@/lib/supabase/client";

interface PasskeyRow {
  id: string;
  friendly_name?: string;
  created_at: string;
  last_used_at?: string;
}

export default function PasskeyManager() {
  const [passkeys, setPasskeys] = useState<PasskeyRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [friendlyName, setFriendlyName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const loadPasskeys = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const supabase = createClient();
      const { data, error: listErr } = await supabase.auth.passkey.list();
      if (listErr) {
        setError(listErr.message);
      } else {
        setPasskeys((data ?? []) as PasskeyRow[]);
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load passkeys."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPasskeys();
  }, [loadPasskeys]);

  const handleRegister = async () => {
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      const supabase = createClient();
      const { error: regErr } = await supabase.auth.registerPasskey();
      if (regErr) {
        setError(regErr.message);
      } else {
        setNotice("Passkey registered on this device.");
        await loadPasskeys();
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Passkey registration failed."
      );
    } finally {
      setBusy(false);
    }
  };

  const handleRename = async (id: string) => {
    if (!friendlyName.trim()) return;
    setBusy(true);
    setError(null);
    try {
      const supabase = createClient();
      const { error: updErr } = await supabase.auth.passkey.update({
        passkeyId: id,
        friendlyName: friendlyName.trim(),
      });
      if (updErr) {
        setError(updErr.message);
      } else {
        setEditingId(null);
        setFriendlyName("");
        await loadPasskeys();
      }
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async (id: string) => {
    setBusy(true);
    setError(null);
    try {
      const supabase = createClient();
      const { error: delErr } = await supabase.auth.passkey.delete({
        passkeyId: id,
      });
      if (delErr) {
        setError(delErr.message);
      } else {
        await loadPasskeys();
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="rounded-2xl border border-border-hairline bg-surface p-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <span className="meta-label text-cobalt">Account Security</span>
          <h2 className="mt-1 font-display text-lg font-bold tracking-tight text-ink">
            Passkeys (WebAuthn)
          </h2>
        </div>

        <button
          type="button"
          onClick={handleRegister}
          disabled={busy}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-cobalt px-3.5 py-1.5 text-xs font-medium text-white transition-colors hover:bg-cobalt-hover disabled:opacity-60"
        >
          <Plus size={13} weight="bold" />
          {busy ? "Working..." : "Add Passkey"}
        </button>
      </div>

      <p className="mt-2 text-xs leading-relaxed text-ink-muted">
        Use biometrics or a security key for one-tap sign-in.
      </p>

      {error && (
        <div className="mt-4 rounded-xl border border-track-cloud/30 bg-track-cloud-soft px-3.5 py-2.5 text-xs font-medium text-track-cloud">
          {error}
        </div>
      )}

      {notice && (
        <div className="mt-4 rounded-xl border border-track-oss/30 bg-track-oss-soft px-3.5 py-2.5 text-xs font-medium text-track-oss">
          {notice}
        </div>
      )}

      <div className="mt-5">
        {loading ? (
          <div className="h-14 animate-pulse rounded-xl bg-canvas" />
        ) : passkeys.length === 0 ? (
          <div className="rounded-xl border border-border-hairline bg-canvas px-4 py-3.5 text-xs text-ink-muted">
            No passkeys registered yet.
          </div>
        ) : (
          <div className="space-y-2.5">
            {passkeys.map((pk) => (
              <div
                key={pk.id}
                className="flex items-center justify-between gap-2 rounded-xl border border-border-hairline bg-canvas px-3.5 py-2.5"
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <Fingerprint
                    size={16}
                    weight="duotone"
                    className="shrink-0 text-cobalt"
                  />
                  {editingId === pk.id ? (
                    <div className="flex items-center gap-1.5">
                      <input
                        value={friendlyName}
                        onChange={(e) => setFriendlyName(e.target.value)}
                        placeholder="Device name"
                        className="w-28 rounded-lg border border-border-hairline bg-surface px-2 py-1 text-xs text-ink focus:border-cobalt focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => handleRename(pk.id)}
                        disabled={busy}
                        className="rounded-full bg-cobalt px-2.5 py-1 text-[10px] font-medium text-white"
                      >
                        Save
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="text-[10px] text-ink-muted hover:text-ink"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-ink">
                        {pk.friendly_name || "Registered Passkey"}
                      </p>
                      <p className="font-mono text-[10px] text-ink-subtle">
                        {new Date(pk.created_at).toLocaleDateString("en-IN")}
                      </p>
                    </div>
                  )}
                </div>

                {editingId !== pk.id && (
                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingId(pk.id);
                        setFriendlyName(pk.friendly_name ?? "");
                      }}
                      title="Rename passkey"
                      className="rounded-full border border-border-hairline bg-surface p-1.5 text-ink-muted hover:border-cobalt hover:text-cobalt"
                    >
                      <PencilSimple size={12} />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(pk.id)}
                      disabled={busy}
                      title="Delete passkey"
                      className="rounded-full border border-track-cloud/30 bg-track-cloud-soft p-1.5 text-track-cloud hover:opacity-80"
                    >
                      <Trash size={12} />
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
