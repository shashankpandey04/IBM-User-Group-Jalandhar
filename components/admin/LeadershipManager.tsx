"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  CheckCircle,
  PencilSimple,
  Trash,
  UploadSimple,
} from "@phosphor-icons/react";
import {
  deleteLeaderGroupAction,
  deleteLeadershipMemberAction,
  saveLeaderGroupAction,
  saveLeadershipMemberAction,
} from "@/app/admin/actions";
import { uploadPublicImage } from "@/lib/storage";
import { TRACK_LIST } from "@/lib/tracks";
import type {
  LeaderCategory,
  LeaderGroup,
  LeadershipMember,
  TrackId,
} from "@/lib/types";

const CATEGORY_LABEL: Record<LeaderCategory, string> = {
  leadership: "Core Leadership Team",
  track_lead: "Track Lead",
  campus_lead: "Campus Lead",
  core_team: "Group Core Team",
  volunteer: "Group Volunteer",
};

interface UserOption {
  id: string;
  full_name: string;
  email: string | null;
  institution: string | null;
  avatar_url: string | null;
  bio: string | null;
  skills: string[];
  linkedin_url: string | null;
  github_url: string | null;
}

export default function LeadershipManager({
  groups,
  members,
  users,
}: {
  groups: LeaderGroup[];
  members: LeadershipMember[];
  users: UserOption[];
}) {
  const router = useRouter();
  const groupFormRef = useRef<HTMLDivElement>(null);
  const memberFormRef = useRef<HTMLFormElement>(null);

  // Group form state
  const [editingGroupId, setEditingGroupId] = useState<string | null>(null);
  const [groupName, setGroupName] = useState("");
  const [groupSlug, setGroupSlug] = useState("");
  const [groupDesc, setGroupDesc] = useState("");
  const [groupThumbnail, setGroupThumbnail] = useState<string | null>(null);
  const [groupMapsUrl, setGroupMapsUrl] = useState("");
  const [groupOrder, setGroupOrder] = useState("0");
  const [uploadingGroupThumb, setUploadingGroupThumb] = useState(false);
  const [savingGroup, setSavingGroup] = useState(false);

  // Leader form state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [profileId, setProfileId] = useState<string>("");
  const [fullName, setFullName] = useState("");
  const [category, setCategory] = useState<LeaderCategory>("leadership");
  const [groupId, setGroupId] = useState<string>("");
  const [track, setTrack] = useState<TrackId>("ai");
  const [displayRole, setDisplayRole] = useState("");
  const [institution, setInstitution] = useState("");
  const [tenure, setTenure] = useState("");
  const [bio, setBio] = useState("");
  const [skillsText, setSkillsText] = useState("");
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [linkedinUrl, setLinkedinUrl] = useState("");
  const [githubUrl, setGithubUrl] = useState("");
  const [sortOrder, setSortOrder] = useState("0");
  const [isPublished, setIsPublished] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [savingMember, setSavingMember] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const resetGroupForm = () => {
    setEditingGroupId(null);
    setGroupName("");
    setGroupSlug("");
    setGroupDesc("");
    setGroupThumbnail(null);
    setGroupMapsUrl("");
    setGroupOrder("0");
  };

  const loadGroupForEdit = (g: LeaderGroup) => {
    setEditingGroupId(g.id);
    setGroupName(g.name);
    setGroupSlug(g.slug);
    setGroupDesc(g.description ?? "");
    setGroupThumbnail(g.thumbnail_url ?? null);
    setGroupMapsUrl(g.maps_url ?? "");
    setGroupOrder(String(g.sort_order));
    setNotice(null);
    setError(null);
    groupFormRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  const handleGroupThumbUpload = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingGroupThumb(true);
    setError(null);
    try {
      const url = await uploadPublicImage(file, "groups");
      setGroupThumbnail(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploadingGroupThumb(false);
    }
  };

  const resetMemberForm = () => {
    setEditingId(null);
    setProfileId("");
    setFullName("");
    setCategory("leadership");
    setGroupId("");
    setTrack("ai");
    setDisplayRole("");
    setInstitution("");
    setTenure("");
    setBio("");
    setSkillsText("");
    setAvatarUrl(null);
    setLinkedinUrl("");
    setGithubUrl("");
    setSortOrder("0");
    setIsPublished(true);
  };

  const handleSelectUser = (selectedId: string) => {
    setProfileId(selectedId);
    const u = users.find((item) => item.id === selectedId);
    if (!u) return;
    if (!fullName) setFullName(u.full_name);
    if (!institution && u.institution) setInstitution(u.institution);
    if (!bio && u.bio) setBio(u.bio);
    if (!skillsText && u.skills?.length) setSkillsText(u.skills.join(", "));
    if (!avatarUrl && u.avatar_url) setAvatarUrl(u.avatar_url);
    if (!linkedinUrl && u.linkedin_url) setLinkedinUrl(u.linkedin_url);
    if (!githubUrl && u.github_url) setGithubUrl(u.github_url);
  };

  const loadMemberForEdit = (m: LeadershipMember) => {
    setEditingId(m.id);
    setProfileId(m.profile_id ?? "");
    setFullName(m.full_name);
    setCategory(m.role_category);
    setGroupId(m.group_id ?? "");
    setTrack(m.track ?? "ai");
    setDisplayRole(m.display_role);
    setInstitution(m.institution ?? "");
    setTenure(m.tenure ?? "");
    setBio(m.bio ?? "");
    setSkillsText((m.skills ?? []).join(", "));
    setAvatarUrl(m.avatar_url);
    setLinkedinUrl(m.linkedin_url ?? "");
    setGithubUrl(m.github_url ?? "");
    setSortOrder(String(m.sort_order));
    setIsPublished(m.is_published);
    setNotice(null);
    setError(null);
    memberFormRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  const handleSaveGroup = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingGroup(true);
    setError(null);
    setNotice(null);
    const res = await saveLeaderGroupAction({
      id: editingGroupId ?? undefined,
      name: groupName,
      slug: groupSlug || groupName,
      description: groupDesc || null,
      thumbnail_url: groupThumbnail,
      maps_url: groupMapsUrl || null,
      sort_order: Number(groupOrder) || 0,
    });
    setSavingGroup(false);
    if (!res.ok) {
      setError(res.error || "Failed to save group");
      return;
    }
    setNotice(editingGroupId ? "Group updated." : "Group created.");
    resetGroupForm();
    router.refresh();
  };

  const handleDeleteGroup = async (id: string) => {
    const res = await deleteLeaderGroupAction(id);
    if (!res.ok) {
      setError(res.error || "Failed to delete group");
      return;
    }
    if (editingGroupId === id) resetGroupForm();
    router.refresh();
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError(null);
    try {
      const url = await uploadPublicImage(file, "organisers");
      setAvatarUrl(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const handleSaveMember = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingMember(true);
    setError(null);
    setNotice(null);
    const res = await saveLeadershipMemberAction({
      id: editingId ?? undefined,
      profile_id: profileId || null,
      full_name: fullName,
      role_category: category,
      group_id: groupId || null,
      track: category === "track_lead" ? track : null,
      display_role: displayRole,
      institution: institution || null,
      tenure: tenure || null,
      bio: bio || null,
      skills: skillsText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      avatar_url: avatarUrl,
      linkedin_url: linkedinUrl || null,
      github_url: githubUrl || null,
      is_published: isPublished,
      sort_order: Number(sortOrder) || 0,
    });
    setSavingMember(false);
    if (!res.ok) {
      setError(res.error || "Failed to save leader");
      return;
    }
    setNotice(editingId ? "Leader updated." : "Leader added.");
    resetMemberForm();
    router.refresh();
  };

  const handleDeleteMember = async (id: string) => {
    const res = await deleteLeadershipMemberAction(id);
    if (!res.ok) {
      setError(res.error || "Failed to remove leader");
      return;
    }
    if (editingId === id) resetMemberForm();
    router.refresh();
  };

  return (
    <div className="space-y-8">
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

      {/* 1. Custom Groups Manager */}
      <div
        ref={groupFormRef}
        className="rounded-2xl border border-border-hairline bg-surface p-6"
      >
        <div className="flex items-center justify-between">
          <div>
            <span className="meta-label text-cobalt">Groups &amp; Campuses</span>
            <h2 className="mt-1 font-display text-lg font-bold text-ink">
              {editingGroupId
                ? `Editing Group: ${groupName}`
                : "Create Leader Group"}
            </h2>
          </div>
          {editingGroupId && (
            <button
              type="button"
              onClick={resetGroupForm}
              className="text-xs font-medium text-ink-muted hover:text-ink"
            >
              Cancel Edit
            </button>
          )}
        </div>

        <form onSubmit={handleSaveGroup} className="mt-4 space-y-3">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <input
              required
              placeholder="Group Name (e.g. Lovely Professional University)"
              value={groupName}
              onChange={(e) => setGroupName(e.target.value)}
              className="rounded-xl border border-border-hairline bg-canvas px-3.5 py-2 text-xs text-ink"
            />
            <input
              placeholder="Slug (auto if blank)"
              value={groupSlug}
              onChange={(e) => setGroupSlug(e.target.value)}
              className="rounded-xl border border-border-hairline bg-canvas px-3.5 py-2 font-mono text-xs text-ink"
            />
            <input
              type="url"
              placeholder="Google Maps Location URL (optional)"
              value={groupMapsUrl}
              onChange={(e) => setGroupMapsUrl(e.target.value)}
              className="rounded-xl border border-border-hairline bg-canvas px-3.5 py-2 text-xs text-ink"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
            <input
              placeholder="Short description (optional)"
              value={groupDesc}
              onChange={(e) => setGroupDesc(e.target.value)}
              className="rounded-xl border border-border-hairline bg-canvas px-3.5 py-2 text-xs text-ink sm:col-span-2"
            />
            <input
              type="number"
              placeholder="Sort Order"
              value={groupOrder}
              onChange={(e) => setGroupOrder(e.target.value)}
              className="rounded-xl border border-border-hairline bg-canvas px-3 py-2 text-xs text-ink"
            />
            <div className="flex items-center gap-2">
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-border-hairline bg-canvas px-3 py-2 text-[11px] font-medium text-ink hover:border-cobalt">
                <UploadSimple size={13} weight="bold" />
                {uploadingGroupThumb ? "Uploading..." : "Thumbnail"}
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleGroupThumbUpload}
                  className="hidden"
                />
              </label>
              <button
                type="submit"
                disabled={savingGroup || uploadingGroupThumb}
                className="flex-1 rounded-full bg-cobalt px-4 py-2 text-xs font-medium text-white hover:bg-cobalt-hover disabled:opacity-60"
              >
                {savingGroup
                  ? "Saving..."
                  : editingGroupId
                    ? "Update Group"
                    : "Add Group"}
              </button>
            </div>
          </div>

          {groupThumbnail && (
            <p className="font-mono text-[11px] text-track-oss">
              Group thumbnail ready ({groupThumbnail.split("/").pop()})
            </p>
          )}
        </form>

        {groups.length > 0 && (
          <div className="mt-5 grid grid-cols-1 gap-2.5 border-t border-border-hairline pt-4 sm:grid-cols-2 lg:grid-cols-3">
            {groups.map((g) => (
              <div
                key={g.id}
                className={`flex items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-xs ${
                  editingGroupId === g.id
                    ? "border-cobalt bg-cobalt-soft"
                    : "border-border-hairline bg-canvas"
                }`}
              >
                <div className="min-w-0">
                  <p className="truncate font-semibold text-ink">{g.name}</p>
                  <p className="truncate font-mono text-[10px] text-ink-subtle">
                    /{g.slug}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => loadGroupForEdit(g)}
                    className="inline-flex items-center gap-1 rounded-full border border-border-hairline bg-surface px-2.5 py-1 text-[11px] font-medium text-ink hover:border-cobalt hover:text-cobalt"
                  >
                    <PencilSimple size={11} />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteGroup(g.id)}
                    title="Delete group"
                    className="rounded-full border border-track-cloud/30 bg-track-cloud-soft p-1.5 text-track-cloud"
                  >
                    <Trash size={11} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 2. Add / Edit Leader (Standalone or Linked to User) */}
      <form
        ref={memberFormRef}
        onSubmit={handleSaveMember}
        className={`space-y-4 rounded-2xl border bg-surface p-6 ${
          editingId ? "border-cobalt" : "border-border-hairline"
        }`}
      >
        <div className="flex items-center justify-between">
          <div>
            <span className="meta-label text-cobalt">Leadership Roster</span>
            <h2 className="mt-1 font-display text-lg font-bold text-ink">
              {editingId
                ? `Editing Leader: ${fullName}`
                : "Add or Assign Leader"}
            </h2>
          </div>
          {editingId && (
            <button
              type="button"
              onClick={resetMemberForm}
              className="text-xs font-medium text-ink-muted hover:text-ink"
            >
              Cancel Edit
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <select
            value={profileId}
            onChange={(e) => handleSelectUser(e.target.value)}
            className="rounded-xl border border-border-hairline bg-canvas px-4 py-2.5 text-sm text-ink"
          >
            <option value="">-- Link Registered User (Optional) --</option>
            {users.map((u) => (
              <option key={u.id} value={u.id}>
                {u.full_name} {u.email ? `(${u.email})` : ""}
              </option>
            ))}
          </select>

          <input
            required
            placeholder="Full Name"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="rounded-xl border border-border-hairline bg-canvas px-4 py-2.5 text-sm text-ink"
          />

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as LeaderCategory)}
            className="rounded-xl border border-border-hairline bg-canvas px-4 py-2.5 text-sm text-ink"
          >
            <option value="leadership">Core Leadership Team</option>
            <option value="track_lead">Track Lead</option>
            <option value="campus_lead">Campus Lead</option>
          </select>

          <select
            value={groupId}
            onChange={(e) => setGroupId(e.target.value)}
            className="rounded-xl border border-border-hairline bg-canvas px-4 py-2.5 text-sm text-ink"
          >
            <option value="">No Group Assigned</option>
            {groups.map((g) => (
              <option key={g.id} value={g.id}>
                Group: {g.name}
              </option>
            ))}
          </select>

          {category === "track_lead" && (
            <select
              value={track}
              onChange={(e) => setTrack(e.target.value as TrackId)}
              className="rounded-xl border border-border-hairline bg-canvas px-4 py-2.5 text-sm text-ink"
            >
              {TRACK_LIST.map((t) => (
                <option key={t.id} value={t.id}>
                  Track: {t.label}
                </option>
              ))}
            </select>
          )}

          <input
            placeholder="College / Organization (auto from profile)"
            value={institution}
            onChange={(e) => setInstitution(e.target.value)}
            className="rounded-xl border border-border-hairline bg-canvas px-4 py-2.5 text-sm text-ink"
          />

          <input
            type="url"
            placeholder="LinkedIn URL"
            value={linkedinUrl}
            onChange={(e) => setLinkedinUrl(e.target.value)}
            className="rounded-xl border border-border-hairline bg-canvas px-4 py-2.5 text-sm text-ink"
          />

          <input
            type="url"
            placeholder="GitHub URL"
            value={githubUrl}
            onChange={(e) => setGithubUrl(e.target.value)}
            className="rounded-xl border border-border-hairline bg-canvas px-4 py-2.5 text-sm text-ink"
          />

          <input
            placeholder="Skills (comma-separated)"
            value={skillsText}
            onChange={(e) => setSkillsText(e.target.value)}
            className="rounded-xl border border-border-hairline bg-canvas px-4 py-2.5 text-sm text-ink"
          />

          <input
            type="number"
            placeholder="Sort Order (0, 1, 2...)"
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value)}
            className="rounded-xl border border-border-hairline bg-canvas px-4 py-2.5 text-sm text-ink"
          />
        </div>

        <textarea
          rows={3}
          placeholder="Short Bio"
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          className="w-full rounded-xl border border-border-hairline bg-canvas px-4 py-2.5 text-sm text-ink"
        />

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border-hairline pt-4">
          <div className="flex flex-wrap items-center gap-4">
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-border-hairline bg-canvas px-4 py-2 text-xs font-medium text-ink hover:border-cobalt">
              <UploadSimple size={14} weight="bold" />
              {uploading ? "Uploading WebP..." : "Upload Portrait (WebP)"}
              <input
                type="file"
                accept="image/*"
                onChange={handleAvatarUpload}
                className="hidden"
              />
            </label>
            {avatarUrl && (
              <span className="font-mono text-xs text-track-oss">
                Portrait ready ({avatarUrl.split("/").pop()})
              </span>
            )}
            <label className="inline-flex items-center gap-2 text-xs font-medium text-ink">
              <input
                type="checkbox"
                checked={isPublished}
                onChange={(e) => setIsPublished(e.target.checked)}
              />
              Show on public website
            </label>
          </div>

          <button
            type="submit"
            disabled={savingMember || uploading}
            className="rounded-full bg-cobalt px-6 py-2.5 text-xs font-medium text-white hover:bg-cobalt-hover disabled:opacity-60"
          >
            {savingMember
              ? "Saving..."
              : editingId
                ? "Update Leader"
                : "Save Leader"}
          </button>
        </div>
      </form>

      {/* 3. Existing Roster */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {members.map((m) => (
          <div
            key={m.id}
            className={`flex items-center justify-between gap-4 rounded-2xl border bg-surface p-5 ${
              editingId === m.id ? "border-cobalt" : "border-border-hairline"
            }`}
          >
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="meta-label text-[10px] text-cobalt">
                  {CATEGORY_LABEL[m.role_category]}
                </span>
                {m.leader_groups?.name && (
                  <span className="meta-label rounded-full border border-border-hairline bg-canvas px-2 py-0.5 text-[10px] text-ink-muted">
                    {m.leader_groups.name}
                  </span>
                )}
                {!m.is_published && (
                  <span className="meta-label text-[10px] text-ink-subtle">
                    Hidden
                  </span>
                )}
              </div>
              <h3 className="mt-1 truncate font-display text-base font-bold text-ink">
                {m.full_name}
              </h3>
              <p className="truncate text-xs text-ink-muted">
                {m.display_role}
                {m.institution ? ` • ${m.institution}` : ""}
              </p>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={() => loadMemberForEdit(m)}
                className="inline-flex items-center gap-1 rounded-full border border-border-hairline bg-canvas px-3.5 py-1.5 text-xs font-medium text-ink hover:border-cobalt hover:text-cobalt"
              >
                <PencilSimple size={12} />
                Edit
              </button>
              <button
                type="button"
                onClick={() => handleDeleteMember(m.id)}
                className="rounded-full border border-track-cloud/30 bg-track-cloud-soft px-3.5 py-1.5 text-xs font-medium text-track-cloud"
              >
                Remove
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
