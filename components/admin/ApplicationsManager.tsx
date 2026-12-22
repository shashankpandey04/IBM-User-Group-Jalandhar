"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle, Clock, XCircle } from "@phosphor-icons/react";
import { reviewApplicationAction } from "@/app/admin/actions";
import type { ApplicationRecord, ApplicationStatus } from "@/lib/types";

const STATUS_BADGE: Record<ApplicationStatus, string> = {
  submitted: "bg-cobalt-soft text-cobalt",
  under_review: "bg-track-quantum-soft text-track-quantum",
  approved: "bg-track-oss-soft text-track-oss",
  rejected: "bg-track-cloud-soft text-track-cloud",
};

export default function ApplicationsManager({
  applications,
}: {
  applications: ApplicationRecord[];
}) {
  const router = useRouter();
  const [notesMap, setNotesMap] = useState<Record<string, string>>({});
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleReview = async (id: string, status: ApplicationStatus) => {
    setBusyId(id);
    setError(null);
    const res = await reviewApplicationAction({
      id,
      status,
      reviewer_notes: notesMap[id] ?? "",
    });
    setBusyId(null);
    if (!res.ok) {
      setError(res.error || "Update failed");
      return;
    }
    router.refresh();
  };

  if (applications.length === 0) {
    return (
      <div className="rounded-2xl border border-border-hairline bg-surface p-10 text-center text-sm text-ink-muted">
        No applications match the current filter.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {error && (
        <div className="rounded-xl border border-track-cloud/30 bg-track-cloud-soft px-4 py-3 text-xs font-medium text-track-cloud">
          {error}
        </div>
      )}

      {applications.map((app) => (
        <div
          key={app.id}
          className="rounded-2xl border border-border-hairline bg-surface p-6"
        >
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="meta-label rounded-full border border-border-hairline bg-canvas px-2.5 py-0.5 text-[10px] text-ink">
                  {app.form_type.replace("_", " ")}
                </span>
                {app.track && (
                  <span className="meta-label rounded-full border border-border-hairline bg-canvas px-2.5 py-0.5 text-[10px] text-ink-muted">
                    {app.track}
                  </span>
                )}
                <span
                  className={`meta-label rounded-full px-2.5 py-0.5 text-[10px] ${
                    STATUS_BADGE[app.status]
                  }`}
                >
                  {app.status.replace("_", " ")}
                </span>
              </div>

              <p className="mt-2 font-display text-lg font-bold text-ink">
                {app.profiles?.full_name || "Applicant"}
              </p>
              <p className="text-xs text-ink-muted">
                {app.profiles?.email}
                {app.profiles?.github_url ? ` • ${app.profiles.github_url}` : ""}
              </p>
            </div>

            <span className="meta-label text-[10px] text-ink-subtle">
              {new Date(app.created_at).toLocaleDateString("en-IN")}
            </span>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {Object.entries(app.payload ?? {}).map(([k, v]) => (
              <div key={k} className="rounded-xl bg-canvas p-3 text-xs">
                <span className="meta-label block text-[10px] text-ink-subtle">
                  {k.replace(/_/g, " ")}
                </span>
                <p className="mt-1 whitespace-pre-line text-ink">{v}</p>
              </div>
            ))}
          </div>

          <div className="mt-5 flex flex-col gap-3 border-t border-border-hairline pt-4 sm:flex-row sm:items-center">
            <input
              type="text"
              placeholder="Reviewer notes (visible to applicant)..."
              value={notesMap[app.id] ?? app.reviewer_notes ?? ""}
              onChange={(e) =>
                setNotesMap((prev) => ({ ...prev, [app.id]: e.target.value }))
              }
              className="flex-1 rounded-xl border border-border-hairline bg-canvas px-3.5 py-2 text-xs text-ink placeholder:text-ink-subtle focus:border-cobalt focus:outline-none"
            />

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={busyId === app.id}
                onClick={() => handleReview(app.id, "under_review")}
                className="inline-flex items-center gap-1 rounded-full border border-border-hairline bg-canvas px-3.5 py-1.5 text-xs font-medium text-ink hover:border-cobalt"
              >
                <Clock size={13} weight="duotone" />
                Review
              </button>
              <button
                type="button"
                disabled={busyId === app.id}
                onClick={() => handleReview(app.id, "approved")}
                className="inline-flex items-center gap-1 rounded-full bg-track-oss px-3.5 py-1.5 text-xs font-medium text-white hover:opacity-90"
              >
                <CheckCircle size={13} weight="bold" />
                Approve
              </button>
              <button
                type="button"
                disabled={busyId === app.id}
                onClick={() => handleReview(app.id, "rejected")}
                className="inline-flex items-center gap-1 rounded-full bg-track-cloud px-3.5 py-1.5 text-xs font-medium text-white hover:opacity-90"
              >
                <XCircle size={13} weight="bold" />
                Reject
              </button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
