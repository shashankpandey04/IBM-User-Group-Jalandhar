"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  CaretDown,
  CaretUp,
  CheckCircle,
  MagnifyingGlass,
} from "@phosphor-icons/react";
import { reviewApplicationAction } from "@/app/admin/actions";
import { APPLICATION_STAGES, STAGE_MAP } from "@/lib/application-stages";
import type { ApplicationRecord, ApplicationStatus } from "@/lib/types";

export default function ApplicationsManager({
  applications,
}: {
  applications: ApplicationRecord[];
}) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [expandedId, setExpandedId] = useState<string | null>(
    applications[0]?.id ?? null
  );
  const [stageMap, setStageMap] = useState<Record<string, ApplicationStatus>>(
    {}
  );
  const [notesMap, setNotesMap] = useState<Record<string, string>>({});
  const [busyId, setBusyId] = useState<string | null>(null);
  const [savedId, setSavedId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return applications;
    return applications.filter((app) => {
      const name = app.profiles?.full_name?.toLowerCase() ?? "";
      const email = app.profiles?.email?.toLowerCase() ?? "";
      const form = app.form_type.toLowerCase();
      const payloadStr = Object.values(app.payload ?? {})
        .join(" ")
        .toLowerCase();
      return (
        name.includes(q) ||
        email.includes(q) ||
        form.includes(q) ||
        payloadStr.includes(q)
      );
    });
  }, [applications, query]);

  const handleUpdateStage = async (app: ApplicationRecord) => {
    const nextStage = stageMap[app.id] ?? app.status;
    setBusyId(app.id);
    setSavedId(null);
    setError(null);
    const res = await reviewApplicationAction({
      id: app.id,
      status: nextStage,
      reviewer_notes: notesMap[app.id] ?? app.reviewer_notes ?? "",
    });
    setBusyId(null);
    if (!res.ok) {
      setError(res.error || "Update failed");
      return;
    }
    setSavedId(app.id);
    router.refresh();
  };

  return (
    <div className="space-y-4">
      {/* Search Bar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-border-hairline bg-surface p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1">
          <MagnifyingGlass
            size={15}
            weight="bold"
            className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-ink-subtle"
          />
          <input
            type="search"
            placeholder="Search by applicant name, email, form, or response..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full rounded-xl border border-border-hairline bg-canvas py-2 pr-4 pl-9 text-xs text-ink placeholder:text-ink-subtle focus:border-cobalt focus:outline-none"
          />
        </div>
        <span className="meta-label text-[10px] text-ink-subtle">
          Showing {filtered.length} of {applications.length}
        </span>
      </div>

      {error && (
        <div className="rounded-xl border border-track-cloud/30 bg-track-cloud-soft px-4 py-3 text-xs font-medium text-track-cloud">
          {error}
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-border-hairline bg-surface p-10 text-center text-sm text-ink-muted">
          No applications match the current filter.
        </div>
      ) : (
        <div className="divide-y divide-border-hairline overflow-hidden rounded-2xl border border-border-hairline bg-surface">
          {filtered.map((app) => {
            const meta = STAGE_MAP[app.status] ?? STAGE_MAP.submitted;
            const selectedStage = stageMap[app.id] ?? app.status;
            const timeline = Array.isArray(app.timeline) ? app.timeline : [];
            const isExpanded = expandedId === app.id;

            return (
              <div key={app.id} className="transition-colors">
                {/* Summary Row */}
                <button
                  type="button"
                  onClick={() =>
                    setExpandedId(isExpanded ? null : app.id)
                  }
                  className="flex w-full flex-col justify-between gap-3 p-5 text-left transition-colors hover:bg-canvas/70 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-display text-sm font-bold text-ink">
                        {app.profiles?.full_name || "Applicant"}
                      </span>
                      <span className="text-xs text-ink-muted">
                        {app.profiles?.email}
                      </span>
                    </div>
                    <div className="mt-1.5 flex flex-wrap items-center gap-2">
                      <span className="meta-label rounded-full border border-border-hairline bg-canvas px-2 py-0.5 text-[10px] text-ink">
                        {app.form_type.replace(/_/g, " ")}
                      </span>
                      {app.track && (
                        <span className="meta-label rounded-full border border-border-hairline bg-canvas px-2 py-0.5 text-[10px] text-ink-muted">
                          {app.track}
                        </span>
                      )}
                      <span className="font-mono text-[10px] text-ink-subtle">
                        {new Date(app.created_at).toLocaleDateString("en-IN")}
                      </span>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-3">
                    <span
                      className={`meta-label inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[10px] ${meta.badgeClass}`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${meta.dotClass}`}
                      />
                      {meta.label}
                    </span>
                    {isExpanded ? (
                      <CaretUp size={15} className="text-ink-muted" />
                    ) : (
                      <CaretDown size={15} className="text-ink-muted" />
                    )}
                  </div>
                </button>

                {/* Expanded Review Workspace */}
                {isExpanded && (
                  <div className="border-t border-border-hairline bg-canvas/50 p-5 sm:p-6">
                    {/* Whole Applicant Profile Details by User ID */}
                    <div className="mb-4 rounded-xl border border-border-hairline bg-surface p-4">
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-hairline pb-3">
                        <span className="meta-label text-[10px] text-cobalt">
                          Applicant Profile
                        </span>
                        <span className="font-mono text-[10px] text-ink-subtle">
                          User ID: {app.user_id}
                        </span>
                      </div>

                      {app.profiles ? (
                        <div className="mt-3 grid grid-cols-1 gap-3 text-xs sm:grid-cols-3">
                          <div>
                            <span className="meta-label block text-[10px] text-ink-subtle">
                              Name &amp; Role
                            </span>
                            <p className="mt-0.5 font-semibold text-ink">
                              {app.profiles.full_name} ({app.profiles.role})
                            </p>
                          </div>
                          <div>
                            <span className="meta-label block text-[10px] text-ink-subtle">
                              Email
                            </span>
                            <p className="mt-0.5 text-ink">
                              {app.profiles.email || "—"}
                            </p>
                          </div>
                          <div>
                            <span className="meta-label block text-[10px] text-ink-subtle">
                              College / Organization
                            </span>
                            <p className="mt-0.5 text-ink">
                              {app.profiles.institution || "—"}
                            </p>
                          </div>
                          {(app.profiles.linkedin_url ||
                            app.profiles.github_url) && (
                            <div className="sm:col-span-3 flex flex-wrap gap-3">
                              {app.profiles.linkedin_url && (
                                <a
                                  href={app.profiles.linkedin_url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-xs font-medium text-cobalt hover:underline"
                                >
                                  LinkedIn Profile →
                                </a>
                              )}
                              {app.profiles.github_url && (
                                <a
                                  href={app.profiles.github_url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-xs font-medium text-cobalt hover:underline"
                                >
                                  GitHub Profile →
                                </a>
                              )}
                            </div>
                          )}
                          {app.profiles.bio && (
                            <div className="sm:col-span-3">
                              <span className="meta-label block text-[10px] text-ink-subtle">
                                Bio
                              </span>
                              <p className="mt-0.5 text-ink-muted">
                                {app.profiles.bio}
                              </p>
                            </div>
                          )}
                          {app.profiles.skills &&
                            app.profiles.skills.length > 0 && (
                              <div className="sm:col-span-3 flex flex-wrap gap-1.5">
                                {app.profiles.skills.map((sk) => (
                                  <span
                                    key={sk}
                                    className="rounded-full border border-border-hairline bg-canvas px-2 py-0.5 text-[10px] text-ink-muted"
                                  >
                                    {sk}
                                  </span>
                                ))}
                              </div>
                            )}
                        </div>
                      ) : (
                        <p className="mt-3 text-xs text-ink-muted">
                          Profile not found for user ID {app.user_id}.
                        </p>
                      )}
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      {Object.entries(app.payload ?? {}).map(([k, v]) => (
                        <div
                          key={k}
                          className="rounded-xl border border-border-hairline bg-surface p-3.5 text-xs"
                        >
                          <span className="meta-label block text-[10px] text-ink-subtle">
                            {k.replace(/_/g, " ")}
                          </span>
                          <p className="mt-1 whitespace-pre-line text-ink">
                            {v}
                          </p>
                        </div>
                      ))}
                    </div>

                    {/* Stage Timeline */}
                    {timeline.length > 0 && (
                      <div className="mt-4 rounded-xl border border-border-hairline bg-surface p-4">
                        <span className="meta-label text-[10px] text-ink-subtle">
                          Stage Timeline ({timeline.length})
                        </span>
                        <div className="mt-2.5 space-y-2">
                          {timeline.map((entry, idx) => {
                            const entryMeta =
                              STAGE_MAP[entry.status] ?? STAGE_MAP.submitted;
                            return (
                              <div
                                key={idx}
                                className="flex flex-wrap items-baseline justify-between gap-2 text-xs"
                              >
                                <div className="flex items-center gap-2">
                                  <span
                                    className={`h-1.5 w-1.5 rounded-full ${entryMeta.dotClass}`}
                                  />
                                  <span className="font-semibold text-ink">
                                    {entryMeta.label}
                                  </span>
                                  {entry.note && (
                                    <span className="text-ink-muted">
                                      — {entry.note}
                                    </span>
                                  )}
                                </div>
                                <span className="font-mono text-[10px] text-ink-subtle">
                                  {entry.actor_name
                                    ? `${entry.actor_name} • `
                                    : ""}
                                  {new Date(entry.created_at).toLocaleString(
                                    "en-IN",
                                    {
                                      day: "numeric",
                                      month: "short",
                                      hour: "2-digit",
                                      minute: "2-digit",
                                    }
                                  )}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* Multi-Stage Controls */}
                    <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
                      <select
                        value={selectedStage}
                        onChange={(e) =>
                          setStageMap((prev) => ({
                            ...prev,
                            [app.id]: e.target.value as ApplicationStatus,
                          }))
                        }
                        className="rounded-xl border border-border-hairline bg-surface px-3 py-2 text-xs font-medium text-ink focus:border-cobalt focus:outline-none"
                      >
                        {APPLICATION_STAGES.map((st) => (
                          <option key={st.id} value={st.id}>
                            Stage: {st.label}
                          </option>
                        ))}
                      </select>

                      <input
                        type="text"
                        placeholder="Reviewer note for this stage..."
                        value={notesMap[app.id] ?? app.reviewer_notes ?? ""}
                        onChange={(e) =>
                          setNotesMap((prev) => ({
                            ...prev,
                            [app.id]: e.target.value,
                          }))
                        }
                        className="flex-1 rounded-xl border border-border-hairline bg-surface px-3.5 py-2 text-xs text-ink placeholder:text-ink-subtle focus:border-cobalt focus:outline-none"
                      />

                      <div className="flex items-center gap-2">
                        {savedId === app.id && (
                          <span className="inline-flex items-center gap-1 text-xs font-medium text-track-oss">
                            <CheckCircle size={14} weight="duotone" />
                            Updated
                          </span>
                        )}
                        <button
                          type="button"
                          disabled={busyId === app.id}
                          onClick={() => handleUpdateStage(app)}
                          className="rounded-full bg-cobalt px-5 py-2 text-xs font-medium text-white hover:bg-cobalt-hover disabled:opacity-60"
                        >
                          {busyId === app.id ? "Updating..." : "Update Stage"}
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
