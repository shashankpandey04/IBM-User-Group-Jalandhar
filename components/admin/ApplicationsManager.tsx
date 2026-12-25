"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import {
  ArrowUpRight,
  Buildings,
  CaretLeft,
  CaretRight,
  CheckCircle,
  EnvelopeSimple,
  Eye,
  FileText,
  GithubLogo,
  LinkedinLogo,
  MagnifyingGlass,
  X,
} from "@phosphor-icons/react";
import { reviewApplicationAction } from "@/app/admin/actions";
import { APPLICATION_STAGES, STAGE_MAP } from "@/lib/application-stages";
import type { ApplicationRecord, ApplicationStatus } from "@/lib/types";

function getInitials(name: string) {
  return name
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export default function ApplicationsManager({
  applications,
}: {
  applications: ApplicationRecord[];
}) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [modalAppId, setModalAppId] = useState<string | null>(null);
  const [modalTab, setModalTab] = useState<"responses" | "profile">("responses");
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

  const activeIndex = modalAppId
    ? filtered.findIndex((a) => a.id === modalAppId)
    : -1;
  const activeApp = activeIndex >= 0 ? filtered[activeIndex] : null;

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
      <div className="flex flex-col gap-3 rounded-2xl border-[1.5px] border-[#E5DFD5] bg-white p-3.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1">
          <MagnifyingGlass
            size={15}
            weight="bold"
            className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-[#5E5A54]"
          />
          <input
            type="search"
            placeholder="Search by applicant name, email, form, or response..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full rounded-full border border-[#E5DFD5] bg-[#FAF8F5] py-2 pr-4 pl-9 text-xs text-[#1A1918] placeholder:text-[#8B857C] focus:border-[#F05A3E] focus:outline-none"
          />
        </div>
        <span className="px-2 font-mono text-[11px] font-bold text-[#5E5A54] tabular-nums">
          {filtered.length} of {applications.length} shown
        </span>
      </div>

      {error && (
        <div className="rounded-2xl border border-[#da1e28]/30 bg-[#fff1f1] px-4 py-3 text-xs font-semibold text-[#da1e28]">
          {error}
        </div>
      )}

      {/* Compact Single-Column Table */}
      {filtered.length === 0 ? (
        <div className="rounded-3xl border-[1.5px] border-dashed border-[#E5DFD5] bg-white p-12 text-center text-sm text-[#5E5A54]">
          No applications match the current filter.
        </div>
      ) : (
        <div className="overflow-hidden rounded-3xl border-[1.5px] border-[#E5DFD5] bg-white">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[#E8E3D9] bg-[#FAF8F5] text-[10px] font-bold uppercase tracking-wider text-[#8B857C]">
                  <th className="px-5 py-3.5">Applicant</th>
                  <th className="px-4 py-3.5">Form</th>
                  <th className="px-4 py-3.5">Track</th>
                  <th className="px-4 py-3.5">Stage</th>
                  <th className="px-4 py-3.5">Submitted</th>
                  <th className="px-5 py-3.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E8E3D9]">
                {filtered.map((app) => {
                  const meta = STAGE_MAP[app.status] ?? STAGE_MAP.submitted;
                  const name = app.profiles?.full_name || "Applicant";

                  return (
                    <tr
                      key={app.id}
                      onClick={() => {
                        setSavedId(null);
                        setModalAppId(app.id);
                      }}
                      className="cursor-pointer transition-colors hover:bg-[#FAF8F5]"
                    >
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <div className="relative flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#1A1918]/15 bg-[#E8E0FF] text-[11px] font-bold text-[#382273]">
                            {app.profiles?.avatar_url ? (
                              <Image
                                src={app.profiles.avatar_url}
                                alt={name}
                                fill
                                className="object-cover"
                                sizes="32px"
                              />
                            ) : (
                              getInitials(name)
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="truncate font-display text-sm font-bold text-[#1A1918]">
                              {name}
                            </p>
                            <p className="truncate text-[11px] text-[#5E5A54]">
                              {app.profiles?.email || app.user_id.slice(0, 8)}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <span className="rounded-full border border-[#E5DFD5] bg-[#FAF8F5] px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#1A1918]">
                          {app.form_type.replace(/_/g, " ")}
                        </span>
                      </td>
                      <td className="px-4 py-3.5">
                        {app.track ? (
                          <span className="rounded-full bg-[#DCEEFF] px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#143B66]">
                            {app.track}
                          </span>
                        ) : (
                          <span className="text-[#8B857C]">—</span>
                        )}
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${meta.badgeClass}`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${meta.dotClass}`}
                          />
                          {meta.label}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 font-mono text-[11px] text-[#5E5A54] tabular-nums">
                        {new Date(app.created_at).toLocaleDateString("en-IN")}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSavedId(null);
                            setModalAppId(app.id);
                          }}
                          className="inline-flex items-center gap-1 rounded-full border-[1.5px] border-[#1A1918] bg-white px-3 py-1 text-[11px] font-bold text-[#1A1918] transition-colors hover:bg-[#FFD866]"
                        >
                          <Eye size={12} weight="bold" />
                          Review
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Focused Review Modal */}
      {activeApp && (
        <div
          onClick={() => setModalAppId(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1A1918]/50 p-3 backdrop-blur-xs sm:p-5"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[88dvh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border-[1.5px] border-[#1A1918] bg-white shadow-[6px_6px_0px_#1A1918]"
          >
            {/* Sticky Modal Top Bar */}
            <div className="flex items-center justify-between gap-3 border-b border-[#E8E3D9] bg-[#FAF8F5] px-5 py-3.5 sm:px-6">
              <div className="flex items-center gap-2">
                <span className="rounded-full border border-[#E5DFD5] bg-white px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#1A1918]">
                  {activeApp.form_type.replace(/_/g, " ")}
                </span>
                <span
                  className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${
                    (STAGE_MAP[activeApp.status] ?? STAGE_MAP.submitted)
                      .badgeClass
                  }`}
                >
                  {(STAGE_MAP[activeApp.status] ?? STAGE_MAP.submitted).label}
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={activeIndex <= 0}
                  onClick={() => {
                    setSavedId(null);
                    setModalAppId(filtered[activeIndex - 1].id);
                  }}
                  title="Previous applicant"
                  className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-[#E5DFD5] bg-white text-[#1A1918] hover:border-[#1A1918] disabled:opacity-35"
                >
                  <CaretLeft size={13} weight="bold" />
                </button>
                <span className="px-1 font-mono text-[10px] font-bold text-[#5E5A54]">
                  {activeIndex + 1}/{filtered.length}
                </span>
                <button
                  type="button"
                  disabled={activeIndex >= filtered.length - 1}
                  onClick={() => {
                    setSavedId(null);
                    setModalAppId(filtered[activeIndex + 1].id);
                  }}
                  title="Next applicant"
                  className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-[#E5DFD5] bg-white text-[#1A1918] hover:border-[#1A1918] disabled:opacity-35"
                >
                  <CaretRight size={13} weight="bold" />
                </button>
                <button
                  type="button"
                  onClick={() => setModalAppId(null)}
                  className="ml-1 inline-flex h-7 w-7 items-center justify-center rounded-full border border-[#E5DFD5] bg-white text-[#5E5A54] hover:border-[#1A1918] hover:text-[#1A1918]"
                >
                  <X size={14} weight="bold" />
                </button>
              </div>
            </div>

            {/* Applicant Compact Strip + Segmented Tabs */}
            <div className="border-b border-[#E8E3D9] px-5 py-4 sm:px-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="relative flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-2xl border-[1.5px] border-[#1A1918] bg-[#E8E0FF] text-xs font-bold text-[#382273]">
                    {activeApp.profiles?.avatar_url ? (
                      <Image
                        src={activeApp.profiles.avatar_url}
                        alt={activeApp.profiles.full_name}
                        fill
                        className="object-cover"
                        sizes="44px"
                      />
                    ) : (
                      getInitials(activeApp.profiles?.full_name || "Applicant")
                    )}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="font-display text-lg font-extrabold text-[#1A1918]">
                        {activeApp.profiles?.full_name || "Applicant"}
                      </h2>
                      {activeApp.profiles?.role && (
                        <span className="rounded-full bg-[#FFD866] px-2 py-0.5 font-mono text-[10px] font-bold text-[#2B2308]">
                          {activeApp.profiles.role}
                        </span>
                      )}
                    </div>
                    <div className="mt-0.5 flex flex-wrap items-center gap-3 text-[11px] text-[#5E5A54]">
                      {activeApp.profiles?.email && (
                        <span className="inline-flex items-center gap-1">
                          <EnvelopeSimple size={12} weight="duotone" />
                          {activeApp.profiles.email}
                        </span>
                      )}
                      {activeApp.profiles?.institution && (
                        <span className="inline-flex items-center gap-1">
                          <Buildings size={12} weight="duotone" />
                          {activeApp.profiles.institution}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Segmented Tabs */}
                <div className="inline-flex rounded-full border border-[#E5DFD5] bg-[#FAF8F5] p-1 text-[11px] font-bold">
                  <button
                    type="button"
                    onClick={() => setModalTab("responses")}
                    className={`rounded-full px-3 py-1 transition-colors ${
                      modalTab === "responses"
                        ? "bg-[#1A1918] text-white"
                        : "text-[#5E5A54] hover:text-[#1A1918]"
                    }`}
                  >
                    Responses
                  </button>
                  <button
                    type="button"
                    onClick={() => setModalTab("profile")}
                    className={`rounded-full px-3 py-1 transition-colors ${
                      modalTab === "profile"
                        ? "bg-[#1A1918] text-white"
                        : "text-[#5E5A54] hover:text-[#1A1918]"
                    }`}
                  >
                    Profile &amp; Timeline
                  </button>
                </div>
              </div>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-6">
              {modalTab === "responses" ? (
                <div className="space-y-3">
                  {Object.entries(activeApp.payload ?? {}).map(([k, v]) => {
                    const isUrl =
                      typeof v === "string" && v.startsWith("https://");
                    const isImage =
                      isUrl && /\.(png|jpg|jpeg|webp)(\?|$)/i.test(v);

                    return (
                      <div
                        key={k}
                        className="rounded-2xl border border-[#E8E3D9] bg-[#FAF8F5] p-4"
                      >
                        <span className="block text-[10px] font-bold uppercase tracking-wider text-[#8B857C]">
                          {k.replace(/_/g, " ")}
                        </span>
                        {isImage ? (
                          <div className="mt-2 space-y-2">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={v}
                              alt={k}
                              className="max-h-48 rounded-xl border border-[#E5DFD5] object-contain"
                            />
                            <a
                              href={v}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 rounded-full border border-[#1A1918] bg-[#FFD866] px-3 py-1 text-[11px] font-bold text-[#2B2308]"
                            >
                              Open Full Image
                              <ArrowUpRight size={12} weight="bold" />
                            </a>
                          </div>
                        ) : isUrl ? (
                          <a
                            href={v}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-[#1A1918] bg-[#FFD866] px-3.5 py-1.5 text-xs font-bold text-[#2B2308]"
                          >
                            <FileText size={14} weight="duotone" />
                            Open Attached File / Link
                            <ArrowUpRight size={12} weight="bold" />
                          </a>
                        ) : (
                          <p className="mt-1.5 whitespace-pre-line text-xs leading-relaxed text-[#1A1918]">
                            {v}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="space-y-5">
                  {activeApp.profiles && (
                    <div className="space-y-3 rounded-2xl border border-[#E8E3D9] bg-[#FAF8F5] p-4 text-xs">
                      <span className="block text-[10px] font-bold uppercase tracking-wider text-[#8B857C]">
                        Applicant Details
                      </span>
                      {activeApp.profiles.bio && (
                        <p className="leading-relaxed text-[#5E5A54]">
                          {activeApp.profiles.bio}
                        </p>
                      )}
                      <div className="flex flex-wrap items-center gap-2">
                        {activeApp.profiles.linkedin_url && (
                          <a
                            href={activeApp.profiles.linkedin_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 rounded-full border border-[#E5DFD5] bg-white px-3 py-1 text-[11px] font-bold text-[#1A1918] hover:border-[#1A1918]"
                          >
                            <LinkedinLogo size={13} weight="duotone" />
                            LinkedIn
                            <ArrowUpRight size={11} weight="bold" />
                          </a>
                        )}
                        {activeApp.profiles.github_url && (
                          <a
                            href={activeApp.profiles.github_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 rounded-full border border-[#E5DFD5] bg-white px-3 py-1 text-[11px] font-bold text-[#1A1918] hover:border-[#1A1918]"
                          >
                            <GithubLogo size={13} weight="duotone" />
                            GitHub
                            <ArrowUpRight size={11} weight="bold" />
                          </a>
                        )}
                        {(activeApp.profiles.skills ?? []).map((sk) => (
                          <span
                            key={sk}
                            className="rounded-full bg-white px-2.5 py-0.5 text-[10px] font-semibold text-[#5E5A54]"
                          >
                            {sk}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {Array.isArray(activeApp.timeline) &&
                    activeApp.timeline.length > 0 && (
                      <div className="rounded-2xl border border-[#E8E3D9] bg-[#FAF8F5] p-4">
                        <span className="mb-3 block text-[10px] font-bold uppercase tracking-wider text-[#8B857C]">
                          Stage Timeline ({activeApp.timeline.length})
                        </span>
                        <div className="space-y-2.5">
                          {activeApp.timeline.map((entry, idx) => {
                            const entryMeta =
                              STAGE_MAP[entry.status] ?? STAGE_MAP.submitted;
                            return (
                              <div
                                key={idx}
                                className="flex flex-wrap items-baseline justify-between gap-2 text-xs"
                              >
                                <div className="flex items-center gap-2">
                                  <span
                                    className={`h-2 w-2 rounded-full ${entryMeta.dotClass}`}
                                  />
                                  <span className="font-bold text-[#1A1918]">
                                    {entryMeta.label}
                                  </span>
                                  {entry.note && (
                                    <span className="text-[#5E5A54]">
                                      — {entry.note}
                                    </span>
                                  )}
                                </div>
                                <span className="font-mono text-[10px] text-[#8B857C]">
                                  {entry.actor_name
                                    ? `${entry.actor_name} · `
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
                </div>
              )}
            </div>

            {/* Pinned Sticky Decision Footer */}
            <div className="border-t border-[#E8E3D9] bg-[#FAF8F5] px-5 py-4 sm:px-6">
              <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
                <select
                  value={stageMap[activeApp.id] ?? activeApp.status}
                  onChange={(e) =>
                    setStageMap((prev) => ({
                      ...prev,
                      [activeApp.id]: e.target.value as ApplicationStatus,
                    }))
                  }
                  className="rounded-xl border-[1.5px] border-[#E5DFD5] bg-white px-3 py-2 text-xs font-bold text-[#1A1918] focus:border-[#F05A3E] focus:outline-none"
                >
                  {APPLICATION_STAGES.map((st) => (
                    <option key={st.id} value={st.id}>
                      {st.label}
                    </option>
                  ))}
                </select>

                <input
                  type="text"
                  placeholder="Reviewer note..."
                  value={
                    notesMap[activeApp.id] ?? activeApp.reviewer_notes ?? ""
                  }
                  onChange={(e) =>
                    setNotesMap((prev) => ({
                      ...prev,
                      [activeApp.id]: e.target.value,
                    }))
                  }
                  className="flex-1 rounded-xl border-[1.5px] border-[#E5DFD5] bg-white px-3.5 py-2 text-xs text-[#1A1918] focus:border-[#F05A3E] focus:outline-none"
                />

                <button
                  type="button"
                  disabled={busyId === activeApp.id}
                  onClick={() => handleUpdateStage(activeApp)}
                  className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-full border-[1.5px] border-[#1A1918] bg-[#F05A3E] px-5 py-2 text-xs font-bold text-white shadow-[2px_2px_0px_#1A1918] hover:bg-[#D9482D] disabled:opacity-60"
                >
                  {busyId === activeApp.id ? "Saving..." : "Save Decision"}
                </button>
              </div>

              {savedId === activeApp.id && (
                <p className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-[#19472B]">
                  <CheckCircle size={14} weight="duotone" />
                  Stage updated and timeline recorded.
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
