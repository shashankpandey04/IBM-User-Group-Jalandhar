"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowUpRight,
  CheckCircle,
  PencilSimple,
  Plus,
  Trash,
  UploadSimple,
} from "@phosphor-icons/react";
import {
  deleteGroupFormAction,
  deleteGroupTeamMemberAction,
  reviewGroupApplicationAction,
  saveGroupFormAction,
  saveGroupTeamMemberAction,
  updateMyGroupAction,
} from "@/app/campus/manage/actions";
import { uploadPublicImage } from "@/lib/storage";
import { APPLICATION_STAGES, STAGE_MAP } from "@/lib/application-stages";
import OfferIssuerManager from "@/components/offers/OfferIssuerManager";
import type {
  ApplicationFormConfig,
  ApplicationRecord,
  ApplicationStatus,
  FormFieldSpec,
  FormFieldType,
  LeaderGroup,
  LeadershipMember,
  OfferLetter,
  UserRole,
} from "@/lib/types";

type Tab = "info" | "team" | "forms" | "applications" | "offers";
const ALL_ROLES: UserRole[] = ["member", "campus_lead", "track_lead", "admin"];

export default function CampusManageClient({
  group,
  team,
  forms,
  applications,
  offers = [],
}: {
  group: LeaderGroup;
  team: LeadershipMember[];
  forms: ApplicationFormConfig[];
  applications: ApplicationRecord[];
  offers?: OfferLetter[];
}) {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("info");
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // 1. Group Info state
  const [gName, setGName] = useState(group.name);
  const [gDesc, setGDesc] = useState(group.description ?? "");
  const [gMaps, setGMaps] = useState(group.maps_url ?? "");
  const [gThumb, setGThumb] = useState<string | null>(
    group.thumbnail_url ?? null
  );
  const [uploadingThumb, setUploadingThumb] = useState(false);
  const [savingGroup, setSavingGroup] = useState(false);

  // 2. Team & Volunteers state
  const [editingMemberId, setEditingMemberId] = useState<string | null>(null);
  const [mName, setMName] = useState("");
  const [mCat, setMCat] = useState<"core_team" | "volunteer">("core_team");
  const [mRole, setMRole] = useState("");
  const [mInst, setMInst] = useState("");
  const [mBio, setMBio] = useState("");
  const [mSkills, setMSkills] = useState("");
  const [mAvatar, setMAvatar] = useState<string | null>(null);
  const [mLinkedin, setMLinkedin] = useState("");
  const [mGithub, setMGithub] = useState("");
  const [mOrder, setMOrder] = useState("0");
  const [uploadingMember, setUploadingMember] = useState(false);
  const [savingMember, setSavingMember] = useState(false);

  // 3. Campus Forms state
  const [isFormEdit, setIsFormEdit] = useState(false);
  const [fType, setFType] = useState("");
  const [fTitle, setFTitle] = useState("");
  const [fDesc, setFDesc] = useState("");
  const [fOpen, setFOpen] = useState(true);
  const [fTrack, setFTrack] = useState(false);
  const [fRoles, setFRoles] = useState<UserRole[]>(["member", "campus_lead"]);
  const [fFields, setFFields] = useState<FormFieldSpec[]>([
    {
      name: "why_join",
      label: "Why do you want to join?",
      type: "textarea",
      placeholder: "Tell us about your interests...",
      required: true,
    },
  ]);
  const [savingForm, setSavingForm] = useState(false);

  // 4. Applications review state
  const [stageMap, setStageMap] = useState<Record<string, ApplicationStatus>>(
    {}
  );
  const [notesMap, setNotesMap] = useState<Record<string, string>>({});
  const [busyAppId, setBusyAppId] = useState<string | null>(null);

  const handleSaveGroup = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingGroup(true);
    setNotice(null);
    setError(null);
    const res = await updateMyGroupAction({
      groupId: group.id,
      slug: group.slug,
      name: gName,
      description: gDesc || null,
      maps_url: gMaps || null,
      thumbnail_url: gThumb,
    });
    setSavingGroup(false);
    if (!res.ok) {
      setError(res.error || "Failed to update group");
      return;
    }
    setNotice("Group details updated.");
    router.refresh();
  };

  const resetMemberForm = () => {
    setEditingMemberId(null);
    setMName("");
    setMCat("core_team");
    setMRole("");
    setMInst("");
    setMBio("");
    setMSkills("");
    setMAvatar(null);
    setMLinkedin("");
    setMGithub("");
    setMOrder("0");
  };

  const handleSaveMember = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingMember(true);
    setNotice(null);
    setError(null);
    const res = await saveGroupTeamMemberAction({
      id: editingMemberId ?? undefined,
      groupId: group.id,
      groupSlug: group.slug,
      full_name: mName,
      role_category: mCat,
      display_role: mRole,
      institution: mInst || null,
      bio: mBio || null,
      skills: mSkills
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      avatar_url: mAvatar,
      linkedin_url: mLinkedin || null,
      github_url: mGithub || null,
      sort_order: Number(mOrder) || 0,
    });
    setSavingMember(false);
    if (!res.ok) {
      setError(res.error || "Failed to save member");
      return;
    }
    setNotice(editingMemberId ? "Team member updated." : "Team member added.");
    resetMemberForm();
    router.refresh();
  };

  const resetFormBuilder = () => {
    setIsFormEdit(false);
    setFType("");
    setFTitle("");
    setFDesc("");
    setFOpen(true);
    setFTrack(false);
    setFRoles(["member", "campus_lead"]);
    setFFields([
      {
        name: "why_join",
        label: "Why do you want to join?",
        type: "textarea",
        placeholder: "Tell us about your interests...",
        required: true,
      },
    ]);
  };

  const handleSaveForm = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingForm(true);
    setNotice(null);
    setError(null);
    const slugPrefix = group.slug.replace(/[^a-z0-9]+/g, "_");
    const finalType = isFormEdit
      ? fType
      : fType.startsWith(slugPrefix)
        ? fType
        : `${slugPrefix}_${fType}`;

    const res = await saveGroupFormAction({
      isEdit: isFormEdit,
      groupId: group.id,
      groupSlug: group.slug,
      type: finalType,
      title: fTitle,
      description: fDesc,
      is_open: fOpen,
      include_track: fTrack,
      allowed_roles: fRoles,
      fields: fFields.filter((f) => f.label.trim()),
    });
    setSavingForm(false);
    if (!res.ok) {
      setError(res.error || "Failed to save form");
      return;
    }
    setNotice(isFormEdit ? "Campus form updated." : "Campus form created.");
    resetFormBuilder();
    router.refresh();
  };

  const handleReviewApp = async (app: ApplicationRecord) => {
    setBusyAppId(app.id);
    setNotice(null);
    setError(null);
    const res = await reviewGroupApplicationAction({
      id: app.id,
      groupId: group.id,
      groupSlug: group.slug,
      status: stageMap[app.id] ?? app.status,
      reviewer_notes: notesMap[app.id] ?? app.reviewer_notes ?? "",
    });
    setBusyAppId(null);
    if (!res.ok) {
      setError(res.error || "Failed to update application");
      return;
    }
    setNotice("Application stage updated.");
    router.refresh();
  };

  return (
    <div className="space-y-6">
      {/* Header + Public Link */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border-hairline bg-surface p-5">
        <div>
          <span className="meta-label text-coral">Campus Group Workspace</span>
          <h1 className="mt-1 font-display text-2xl font-bold text-ink">
            {group.name}
          </h1>
        </div>
        <Link
          href={`/campus/${group.slug}`}
          className="inline-flex items-center gap-1.5 rounded-full border border-border-hairline bg-canvas px-4 py-2 text-xs font-medium text-ink hover:border-coral hover:text-coral"
        >
          View Public Group Page
          <ArrowUpRight size={13} weight="bold" />
        </Link>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            { id: "info", label: "Group Info" },
            { id: "team", label: `Core Team & Volunteers (${team.length})` },
            { id: "forms", label: `Campus Forms (${forms.length})` },
            {
              id: "applications",
              label: `Applications (${applications.length})`,
            },
            {
              id: "offers",
              label: `Offer Letters (${offers.length})`,
            },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => {
              setTab(t.id);
              setNotice(null);
              setError(null);
            }}
            className={`rounded-full border px-4 py-2 text-xs font-medium transition-colors ${
              tab === t.id
                ? "border-coral bg-coral text-white"
                : "border-border-hairline bg-surface text-ink-muted hover:text-ink"
            }`}
          >
            {t.label}
          </button>
        ))}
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

      {/* TAB 1: GROUP INFO */}
      {tab === "info" && (
        <form
          onSubmit={handleSaveGroup}
          className="space-y-4 rounded-2xl border border-border-hairline bg-surface p-6"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="meta-label block text-ink-muted">
                Group Name
              </label>
              <input
                required
                value={gName}
                onChange={(e) => setGName(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-border-hairline bg-canvas px-4 py-2.5 text-sm text-ink"
              />
            </div>
            <div>
              <label className="meta-label block text-ink-muted">
                Google Maps Location URL
              </label>
              <input
                type="url"
                value={gMaps}
                onChange={(e) => setGMaps(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-border-hairline bg-canvas px-4 py-2.5 text-sm text-ink"
              />
            </div>
          </div>

          <div>
            <label className="meta-label block text-ink-muted">
              Description
            </label>
            <textarea
              rows={3}
              value={gDesc}
              onChange={(e) => setGDesc(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-border-hairline bg-canvas px-4 py-2.5 text-sm text-ink"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4">
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-border-hairline bg-canvas px-4 py-2 text-xs font-medium text-ink hover:border-coral">
              <UploadSimple size={14} weight="bold" />
              {uploadingThumb ? "Uploading..." : "Upload Group Thumbnail"}
              <input
                type="file"
                accept="image/*"
                onChange={async (e) => {
                  const f = e.target.files?.[0];
                  if (!f) return;
                  setUploadingThumb(true);
                  try {
                    setGThumb(await uploadPublicImage(f, "groups"));
                  } catch (err) {
                    setError(
                      err instanceof Error ? err.message : "Upload failed"
                    );
                  } finally {
                    setUploadingThumb(false);
                  }
                }}
                className="hidden"
              />
            </label>

            <button
              type="submit"
              disabled={savingGroup || uploadingThumb}
              className="rounded-full bg-coral px-6 py-2.5 text-xs font-medium text-white hover:bg-coral-hover disabled:opacity-60"
            >
              {savingGroup ? "Saving..." : "Save Group Info"}
            </button>
          </div>
        </form>
      )}

      {/* TAB 2: CORE TEAM & VOLUNTEERS */}
      {tab === "team" && (
        <div className="space-y-6">
          <form
            onSubmit={handleSaveMember}
            className="space-y-4 rounded-2xl border border-border-hairline bg-surface p-6"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-ink">
                {editingMemberId
                  ? `Editing: ${mName}`
                  : "Add Core Team Member or Volunteer"}
              </h2>
              {editingMemberId && (
                <button
                  type="button"
                  onClick={resetMemberForm}
                  className="text-xs text-ink-muted hover:text-ink"
                >
                  Cancel
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <input
                required
                placeholder="Full Name"
                value={mName}
                onChange={(e) => setMName(e.target.value)}
                className="rounded-xl border border-border-hairline bg-canvas px-3.5 py-2 text-xs text-ink"
              />
              <select
                value={mCat}
                onChange={(e) =>
                  setMCat(e.target.value as "core_team" | "volunteer")
                }
                className="rounded-xl border border-border-hairline bg-canvas px-3.5 py-2 text-xs text-ink"
              >
                <option value="core_team">Core Team</option>
                <option value="volunteer">Group Volunteer</option>
              </select>
              <input
                placeholder="Role (e.g. Tech Lead, Design, Ops)"
                value={mRole}
                onChange={(e) => setMRole(e.target.value)}
                className="rounded-xl border border-border-hairline bg-canvas px-3.5 py-2 text-xs text-ink"
              />
              <input
                placeholder="Department / Year"
                value={mInst}
                onChange={(e) => setMInst(e.target.value)}
                className="rounded-xl border border-border-hairline bg-canvas px-3.5 py-2 text-xs text-ink"
              />
              <input
                type="url"
                placeholder="LinkedIn URL"
                value={mLinkedin}
                onChange={(e) => setMLinkedin(e.target.value)}
                className="rounded-xl border border-border-hairline bg-canvas px-3.5 py-2 text-xs text-ink"
              />
              <input
                type="url"
                placeholder="GitHub URL"
                value={mGithub}
                onChange={(e) => setMGithub(e.target.value)}
                className="rounded-xl border border-border-hairline bg-canvas px-3.5 py-2 text-xs text-ink"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4">
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-border-hairline bg-canvas px-4 py-1.5 text-xs font-medium text-ink">
                <UploadSimple size={13} weight="bold" />
                {uploadingMember ? "Uploading..." : "Upload Portrait"}
                <input
                  type="file"
                  accept="image/*"
                  onChange={async (e) => {
                    const f = e.target.files?.[0];
                    if (!f) return;
                    setUploadingMember(true);
                    try {
                      setMAvatar(await uploadPublicImage(f, "organisers"));
                    } finally {
                      setUploadingMember(false);
                    }
                  }}
                  className="hidden"
                />
              </label>

              <button
                type="submit"
                disabled={savingMember || uploadingMember}
                className="rounded-full bg-coral px-5 py-2 text-xs font-medium text-white hover:bg-coral-hover disabled:opacity-60"
              >
                {savingMember
                  ? "Saving..."
                  : editingMemberId
                    ? "Update Member"
                    : "Add Member"}
              </button>
            </div>
          </form>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {team.map((m) => (
              <div
                key={m.id}
                className="flex items-center justify-between gap-4 rounded-2xl border border-border-hairline bg-surface p-4"
              >
                <div>
                  <span className="meta-label text-[10px] text-coral">
                    {m.role_category === "core_team"
                      ? "Core Team"
                      : "Volunteer"}
                  </span>
                  <h3 className="mt-0.5 font-display text-base font-bold text-ink">
                    {m.full_name}
                  </h3>
                  <p className="text-xs text-ink-muted">{m.display_role}</p>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingMemberId(m.id);
                      setMName(m.full_name);
                      setMCat(
                        m.role_category === "volunteer"
                          ? "volunteer"
                          : "core_team"
                      );
                      setMRole(m.display_role);
                      setMInst(m.institution ?? "");
                      setMBio(m.bio ?? "");
                      setMSkills((m.skills ?? []).join(", "));
                      setMAvatar(m.avatar_url);
                      setMLinkedin(m.linkedin_url ?? "");
                      setMGithub(m.github_url ?? "");
                      setMOrder(String(m.sort_order));
                    }}
                    className="rounded-full border border-border-hairline bg-canvas px-3 py-1 text-xs"
                  >
                    <PencilSimple size={12} />
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      await deleteGroupTeamMemberAction({
                        id: m.id,
                        groupId: group.id,
                        groupSlug: group.slug,
                      });
                      router.refresh();
                    }}
                    className="rounded-full border border-track-cloud/30 bg-track-cloud-soft px-3 py-1 text-xs text-track-cloud"
                  >
                    <Trash size={12} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: CAMPUS FORMS */}
      {tab === "forms" && (
        <div className="space-y-6">
          <form
            onSubmit={handleSaveForm}
            className="space-y-4 rounded-2xl border border-border-hairline bg-surface p-6"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-ink">
                {isFormEdit
                  ? `Editing Form: ${fType}`
                  : "Create Campus Application Form"}
              </h2>
              {isFormEdit && (
                <button
                  type="button"
                  onClick={resetFormBuilder}
                  className="text-xs text-ink-muted hover:text-ink"
                >
                  Cancel
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <input
                required
                placeholder="Form Title (e.g. LPU Core Team Application)"
                value={fTitle}
                onChange={(e) => setFTitle(e.target.value)}
                className="rounded-xl border border-border-hairline bg-canvas px-3.5 py-2 text-xs text-ink"
              />
              <input
                required
                disabled={isFormEdit}
                placeholder="Form Slug (e.g. core_team)"
                value={fType}
                onChange={(e) => setFType(e.target.value)}
                className="rounded-xl border border-border-hairline bg-canvas px-3.5 py-2 font-mono text-xs text-ink disabled:opacity-60"
              />
            </div>

            <textarea
              required
              rows={2}
              placeholder="Form Description"
              value={fDesc}
              onChange={(e) => setFDesc(e.target.value)}
              className="w-full rounded-xl border border-border-hairline bg-canvas px-3.5 py-2 text-xs text-ink"
            />

            <div className="flex flex-wrap items-center gap-4 text-xs">
              <label className="inline-flex items-center gap-1.5">
                <input
                  type="checkbox"
                  checked={fOpen}
                  onChange={(e) => setFOpen(e.target.checked)}
                />
                Open for submissions
              </label>
              <label className="inline-flex items-center gap-1.5">
                <input
                  type="checkbox"
                  checked={fTrack}
                  onChange={(e) => setFTrack(e.target.checked)}
                />
                Include Track Selector
              </label>
              <div className="flex flex-wrap items-center gap-2">
                <span className="meta-label text-[10px] text-ink-subtle">
                  Roles:
                </span>
                {ALL_ROLES.map((r) => (
                  <label key={r} className="inline-flex items-center gap-1">
                    <input
                      type="checkbox"
                      checked={fRoles.includes(r)}
                      onChange={() =>
                        setFRoles((prev) =>
                          prev.includes(r)
                            ? prev.filter((x) => x !== r)
                            : [...prev, r]
                        )
                      }
                    />
                    <span className="font-mono">{r}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="space-y-2 border-t border-border-hairline pt-3">
              <div className="flex items-center justify-between">
                <span className="meta-label text-[10px] text-ink-subtle">
                  Fields ({fFields.length})
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setFFields((prev) => [
                      ...prev,
                      {
                        name: `field_${prev.length + 1}`,
                        label: "",
                        type: "text",
                        placeholder: "",
                        required: true,
                      },
                    ])
                  }
                  className="inline-flex items-center gap-1 rounded-full border border-border-hairline bg-canvas px-3 py-1 text-xs"
                >
                  <Plus size={11} />
                  Add Field
                </button>
              </div>

              {fFields.map((fld, idx) => (
                <div
                  key={idx}
                  className="grid grid-cols-1 gap-2 rounded-xl bg-canvas p-2.5 sm:grid-cols-12"
                >
                  <input
                    required
                    placeholder="Label"
                    value={fld.label}
                    onChange={(e) =>
                      setFFields((prev) =>
                        prev.map((x, i) =>
                          i === idx
                            ? {
                                ...x,
                                label: e.target.value,
                                name: isFormEdit
                                  ? x.name
                                  : e.target.value
                                      .toLowerCase()
                                      .replace(/[^a-z0-9]+/g, "_"),
                              }
                            : x
                        )
                      )
                    }
                    className="rounded-lg border border-border-hairline bg-surface px-2 py-1 text-xs sm:col-span-4"
                  />
                  <select
                    value={fld.type}
                    onChange={(e) =>
                      setFFields((prev) =>
                        prev.map((x, i) =>
                          i === idx
                            ? { ...x, type: e.target.value as FormFieldType }
                            : x
                        )
                      )
                    }
                    className="rounded-lg border border-border-hairline bg-surface px-2 py-1 text-xs sm:col-span-3"
                  >
                    <option value="text">Text</option>
                    <option value="textarea">Textarea</option>
                    <option value="url">URL</option>
                    <option value="select">Select</option>
                  </select>
                  <input
                    placeholder={
                      fld.type === "select"
                        ? "Options (comma-separated)"
                        : "Placeholder"
                    }
                    value={
                      fld.type === "select"
                        ? (fld.options ?? []).join(", ")
                        : (fld.placeholder ?? "")
                    }
                    onChange={(e) =>
                      setFFields((prev) =>
                        prev.map((x, i) =>
                          i === idx
                            ? fld.type === "select"
                              ? {
                                  ...x,
                                  options: e.target.value
                                    .split(",")
                                    .map((s) => s.trim())
                                    .filter(Boolean),
                                }
                              : { ...x, placeholder: e.target.value }
                            : x
                        )
                      )
                    }
                    className="rounded-lg border border-border-hairline bg-surface px-2 py-1 text-xs sm:col-span-4"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setFFields((prev) => prev.filter((_, i) => i !== idx))
                    }
                    className="rounded-lg border border-border-hairline bg-surface p-1 text-track-cloud sm:col-span-1"
                  >
                    <Trash size={12} />
                  </button>
                </div>
              ))}
            </div>

            <button
              type="submit"
              disabled={savingForm}
              className="rounded-full bg-coral px-5 py-2 text-xs font-medium text-white hover:bg-coral-hover disabled:opacity-60"
            >
              {savingForm
                ? "Saving..."
                : isFormEdit
                  ? "Update Form"
                  : "Create Campus Form"}
            </button>
          </form>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {forms.map((f) => (
              <div
                key={f.type}
                className="flex items-center justify-between gap-4 rounded-2xl border border-border-hairline bg-surface p-4"
              >
                <div>
                  <span className="meta-label text-[10px] text-coral">
                    {f.is_open ? "Open" : "Closed"} • {f.type}
                  </span>
                  <h3 className="mt-1 font-display text-base font-bold text-ink">
                    {f.title}
                  </h3>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setIsFormEdit(true);
                      setFType(f.type);
                      setFTitle(f.title);
                      setFDesc(f.description);
                      setFOpen(f.is_open);
                      setFTrack(f.include_track);
                      setFRoles(f.allowed_roles);
                      setFFields(Array.isArray(f.fields) ? f.fields : []);
                    }}
                    className="rounded-full border border-border-hairline bg-canvas px-3 py-1 text-xs"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      await deleteGroupFormAction({
                        type: f.type,
                        groupId: group.id,
                        groupSlug: group.slug,
                      });
                      router.refresh();
                    }}
                    className="rounded-full border border-track-cloud/30 bg-track-cloud-soft px-3 py-1 text-xs text-track-cloud"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: GROUP APPLICATIONS */}
      {tab === "applications" && (
        <div className="space-y-4">
          {applications.length === 0 ? (
            <div className="rounded-2xl border border-border-hairline bg-surface p-10 text-center text-sm text-ink-muted">
              No submissions for your campus forms yet.
            </div>
          ) : (
            applications.map((app) => {
              const st = STAGE_MAP[app.status] ?? STAGE_MAP.submitted;
              return (
                <div
                  key={app.id}
                  className="rounded-2xl border border-border-hairline bg-surface p-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="font-display text-base font-bold text-ink">
                        {app.profiles?.full_name || "Applicant"}
                      </p>
                      <p className="text-xs text-ink-muted">
                        {app.profiles?.email} • {app.form_type}
                      </p>
                    </div>
                    <span
                      className={`meta-label rounded-full border px-2.5 py-0.5 text-[10px] ${st.badgeClass}`}
                    >
                      {st.label}
                    </span>
                  </div>

                  <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {Object.entries(app.payload ?? {}).map(([k, v]) => (
                      <div key={k} className="rounded-xl bg-canvas p-3 text-xs">
                        <span className="meta-label block text-[10px] text-ink-subtle">
                          {k.replace(/_/g, " ")}
                        </span>
                        <p className="mt-0.5 text-ink">{v}</p>
                      </div>
                    ))}
                  </div>

                  <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center">
                    <select
                      value={stageMap[app.id] ?? app.status}
                      onChange={(e) =>
                        setStageMap((prev) => ({
                          ...prev,
                          [app.id]: e.target.value as ApplicationStatus,
                        }))
                      }
                      className="rounded-xl border border-border-hairline bg-canvas px-3 py-2 text-xs text-ink"
                    >
                      {APPLICATION_STAGES.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.label}
                        </option>
                      ))}
                    </select>
                    <input
                      placeholder="Reviewer note..."
                      value={notesMap[app.id] ?? app.reviewer_notes ?? ""}
                      onChange={(e) =>
                        setNotesMap((prev) => ({
                          ...prev,
                          [app.id]: e.target.value,
                        }))
                      }
                      className="flex-1 rounded-xl border border-border-hairline bg-canvas px-3 py-2 text-xs text-ink"
                    />
                    <button
                      type="button"
                      disabled={busyAppId === app.id}
                      onClick={() => handleReviewApp(app)}
                      className="rounded-full bg-coral px-4 py-2 text-xs font-medium text-white hover:bg-coral-hover disabled:opacity-60"
                    >
                      {busyAppId === app.id ? "Saving..." : "Update Stage"}
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {tab === "offers" && (
        <OfferIssuerManager
          mode="campus"
          offers={offers}
          allowedCategories={["core_team", "volunteer"]}
          fixedGroupId={group.id}
          groups={[group]}
        />
      )}
    </div>
  );
}
