"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import {
  CaretLeft,
  CaretRight,
  CheckCircle,
  MagnifyingGlass,
  MapPin,
  PencilSimple,
  Plus,
  Trash,
  UploadSimple,
  UserCheck,
  UsersThree,
  X,
} from "@phosphor-icons/react";
import {
  deleteLeaderGroupAction,
  deleteLeadershipMemberAction,
  saveLeaderGroupAction,
  saveLeadershipMemberAction,
  searchProfilesAction,
  type ProfileSearchHit,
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
  leadership: "Core Leadership",
  track_lead: "Track Lead",
  campus_lead: "Campus Lead",
  core_team: "Core Team",
  volunteer: "Volunteer",
};

const PAGE_SIZE = 12;

export default function LeadershipManager({
  groups,
  members,
}: {
  groups: LeaderGroup[];
  members: LeadershipMember[];
}) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<"groups" | "roster">("groups");
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Groups search & pagination
  const [groupSearch, setGroupSearch] = useState("");
  const [groupPage, setGroupPage] = useState(1);
  const [showGroupForm, setShowGroupForm] = useState(false);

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

  // Roster search, filters & pagination
  const [memberSearch, setMemberSearch] = useState("");
  const [catFilter, setCatFilter] = useState<"all" | LeaderCategory>("all");
  const [groupFilter, setGroupFilter] = useState<string>("all");
  const [memberPage, setMemberPage] = useState(1);
  const [showMemberForm, setShowMemberForm] = useState(false);

  // Leader form state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [profileId, setProfileId] = useState<string>("");
  const [linkedUserLabel, setLinkedUserLabel] = useState<string>("");
  const [fullName, setFullName] = useState("");
  const [category, setCategory] = useState<LeaderCategory>("leadership");
  const [groupId, setGroupId] = useState<string>("");
  const [groupPickerQuery, setGroupPickerQuery] = useState("");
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

  // Live user search combobox state
  const [userQuery, setUserQuery] = useState("");
  const [userResults, setUserResults] = useState<ProfileSearchHit[]>([]);
  const [searchingUsers, setSearchingUsers] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);

  useEffect(() => {
    if (!userDropdownOpen) return;
    const timer = setTimeout(async () => {
      setSearchingUsers(true);
      const hits = await searchProfilesAction(userQuery);
      setUserResults(hits);
      setSearchingUsers(false);
    }, 220);
    return () => clearTimeout(timer);
  }, [userQuery, userDropdownOpen]);

  // Derived counts
  const leadCountByGroup = useMemo(() => {
    const map = new Map<string, number>();
    for (const m of members) {
      if (m.group_id) {
        map.set(m.group_id, (map.get(m.group_id) ?? 0) + 1);
      }
    }
    return map;
  }, [members]);

  const filteredGroups = useMemo(() => {
    const q = groupSearch.trim().toLowerCase();
    if (!q) return groups;
    return groups.filter(
      (g) =>
        g.name.toLowerCase().includes(q) ||
        g.slug.toLowerCase().includes(q) ||
        (g.description?.toLowerCase().includes(q) ?? false)
    );
  }, [groups, groupSearch]);

  const groupTotalPages = Math.max(1, Math.ceil(filteredGroups.length / PAGE_SIZE));
  const safeGroupPage = Math.min(groupPage, groupTotalPages);
  const pagedGroups = filteredGroups.slice(
    (safeGroupPage - 1) * PAGE_SIZE,
    safeGroupPage * PAGE_SIZE
  );

  const filteredMembers = useMemo(() => {
    const q = memberSearch.trim().toLowerCase();
    return members.filter((m) => {
      if (catFilter !== "all" && m.role_category !== catFilter) return false;
      if (groupFilter !== "all" && m.group_id !== groupFilter) return false;
      if (!q) return true;
      return (
        m.full_name.toLowerCase().includes(q) ||
        m.display_role.toLowerCase().includes(q) ||
        (m.institution?.toLowerCase().includes(q) ?? false) ||
        (m.leader_groups?.name.toLowerCase().includes(q) ?? false)
      );
    });
  }, [members, catFilter, groupFilter, memberSearch]);

  const memberTotalPages = Math.max(1, Math.ceil(filteredMembers.length / PAGE_SIZE));
  const safeMemberPage = Math.min(memberPage, memberTotalPages);
  const pagedMembers = filteredMembers.slice(
    (safeMemberPage - 1) * PAGE_SIZE,
    safeMemberPage * PAGE_SIZE
  );

  const pickerGroups = useMemo(() => {
    const q = groupPickerQuery.trim().toLowerCase();
    if (!q) return groups.slice(0, 40);
    return groups.filter((g) => g.name.toLowerCase().includes(q)).slice(0, 40);
  }, [groups, groupPickerQuery]);

  // Handlers
  const resetGroupForm = () => {
    setEditingGroupId(null);
    setGroupName("");
    setGroupSlug("");
    setGroupDesc("");
    setGroupThumbnail(null);
    setGroupMapsUrl("");
    setGroupOrder("0");
    setShowGroupForm(false);
  };

  const loadGroupForEdit = (g: LeaderGroup) => {
    setEditingGroupId(g.id);
    setGroupName(g.name);
    setGroupSlug(g.slug);
    setGroupDesc(g.description ?? "");
    setGroupThumbnail(g.thumbnail_url ?? null);
    setGroupMapsUrl(g.maps_url ?? "");
    setGroupOrder(String(g.sort_order));
    setShowGroupForm(true);
    setNotice(null);
    setError(null);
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
    setLinkedUserLabel("");
    setFullName("");
    setCategory("leadership");
    setGroupId("");
    setGroupPickerQuery("");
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
    setShowMemberForm(false);
  };

  const handleSelectUser = (u: ProfileSearchHit) => {
    setProfileId(u.id);
    setLinkedUserLabel(`${u.full_name}${u.email ? ` (${u.email})` : ""}`);
    setUserDropdownOpen(false);
    setUserQuery("");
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
    setLinkedUserLabel(m.profile_id ? `Linked (${m.full_name})` : "");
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
    setShowMemberForm(true);
    setNotice(null);
    setError(null);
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
    <div className="space-y-6">
      {/* Top KPI Summary + Tab Switcher */}
      <div className="flex flex-col justify-between gap-4 rounded-3xl border-[1.5px] border-[#E5DFD5] bg-white p-4 sm:flex-row sm:items-center sm:px-6">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveTab("groups")}
            className={`inline-flex items-center gap-2 rounded-full border-[1.5px] px-4 py-2 text-xs font-bold transition-all ${
              activeTab === "groups"
                ? "border-[#1A1918] bg-[#F05A3E] text-white shadow-[2px_2px_0px_#1A1918]"
                : "border-[#E5DFD5] bg-[#FAF8F5] text-[#5E5A54] hover:border-[#1A1918] hover:text-[#1A1918]"
            }`}
          >
            <UsersThree size={15} weight="duotone" />
            Campus &amp; Leader Groups ({groups.length})
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("roster")}
            className={`inline-flex items-center gap-2 rounded-full border-[1.5px] px-4 py-2 text-xs font-bold transition-all ${
              activeTab === "roster"
                ? "border-[#1A1918] bg-[#F05A3E] text-white shadow-[2px_2px_0px_#1A1918]"
                : "border-[#E5DFD5] bg-[#FAF8F5] text-[#5E5A54] hover:border-[#1A1918] hover:text-[#1A1918]"
            }`}
          >
            <UserCheck size={15} weight="duotone" />
            Leadership Roster ({members.length})
          </button>
        </div>

        <div className="flex items-center gap-2">
          {activeTab === "groups" ? (
            <button
              type="button"
              onClick={() => {
                if (showGroupForm && !editingGroupId) {
                  setShowGroupForm(false);
                } else {
                  resetGroupForm();
                  setShowGroupForm(true);
                }
              }}
              className="inline-flex items-center gap-1.5 rounded-full border-[1.5px] border-[#1A1918] bg-[#FFD866] px-4 py-2 text-xs font-bold text-[#2B2308] shadow-[2px_2px_0px_#1A1918]"
            >
              <Plus size={14} weight="bold" />
              New Group
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                if (showMemberForm && !editingId) {
                  setShowMemberForm(false);
                } else {
                  resetMemberForm();
                  setShowMemberForm(true);
                }
              }}
              className="inline-flex items-center gap-1.5 rounded-full border-[1.5px] border-[#1A1918] bg-[#FFD866] px-4 py-2 text-xs font-bold text-[#2B2308] shadow-[2px_2px_0px_#1A1918]"
            >
              <Plus size={14} weight="bold" />
              Add / Assign Leader
            </button>
          )}
        </div>
      </div>

      {error && (
        <div className="rounded-2xl border border-[#da1e28]/30 bg-[#fff1f1] px-4 py-3 text-xs font-semibold text-[#da1e28]">
          {error}
        </div>
      )}

      {notice && (
        <div className="flex items-center gap-2 rounded-2xl border border-[#19472B]/30 bg-[#D7F0E0] px-4 py-3 text-xs font-bold text-[#19472B]">
          <CheckCircle size={15} weight="duotone" />
          {notice}
        </div>
      )}

      {/* TAB 1: GROUPS */}
      {activeTab === "groups" && (
        <div className="space-y-6">
          {showGroupForm && (
            <div className="rounded-3xl border-[1.5px] border-[#1A1918] bg-white p-6 shadow-[4px_4px_0px_#1A1918]">
              <div className="flex items-center justify-between border-b border-[#E8E3D9] pb-3">
                <h2 className="font-display text-lg font-extrabold text-[#1A1918]">
                  {editingGroupId
                    ? `Editing Group: ${groupName}`
                    : "Create Campus / Leader Group"}
                </h2>
                <button
                  type="button"
                  onClick={resetGroupForm}
                  className="rounded-full border border-[#E5DFD5] p-1.5 text-[#5E5A54] hover:border-[#1A1918]"
                >
                  <X size={14} weight="bold" />
                </button>
              </div>

              <form onSubmit={handleSaveGroup} className="mt-4 space-y-3">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <input
                    required
                    placeholder="Group Name (e.g. Lovely Professional University)"
                    value={groupName}
                    onChange={(e) => setGroupName(e.target.value)}
                    className="rounded-xl border-[1.5px] border-[#E5DFD5] bg-[#FAF8F5] px-3.5 py-2 text-xs text-[#1A1918] focus:border-[#F05A3E] focus:outline-none"
                  />
                  <input
                    placeholder="Slug (auto if blank)"
                    value={groupSlug}
                    onChange={(e) => setGroupSlug(e.target.value)}
                    className="rounded-xl border-[1.5px] border-[#E5DFD5] bg-[#FAF8F5] px-3.5 py-2 font-mono text-xs text-[#1A1918] focus:border-[#F05A3E] focus:outline-none"
                  />
                  <input
                    type="url"
                    placeholder="Google Maps Location URL (optional)"
                    value={groupMapsUrl}
                    onChange={(e) => setGroupMapsUrl(e.target.value)}
                    className="rounded-xl border-[1.5px] border-[#E5DFD5] bg-[#FAF8F5] px-3.5 py-2 text-xs text-[#1A1918] focus:border-[#F05A3E] focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
                  <input
                    placeholder="Short description (optional)"
                    value={groupDesc}
                    onChange={(e) => setGroupDesc(e.target.value)}
                    className="rounded-xl border-[1.5px] border-[#E5DFD5] bg-[#FAF8F5] px-3.5 py-2 text-xs text-[#1A1918] focus:border-[#F05A3E] focus:outline-none sm:col-span-2"
                  />
                  <input
                    type="number"
                    placeholder="Sort Order"
                    value={groupOrder}
                    onChange={(e) => setGroupOrder(e.target.value)}
                    className="rounded-xl border-[1.5px] border-[#E5DFD5] bg-[#FAF8F5] px-3 py-2 text-xs text-[#1A1918] focus:border-[#F05A3E] focus:outline-none"
                  />
                  <div className="flex items-center gap-2">
                    <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#E5DFD5] bg-[#FAF8F5] px-3 py-2 text-[11px] font-bold text-[#1A1918] hover:border-[#1A1918]">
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
                      className="flex-1 rounded-full border-[1.5px] border-[#1A1918] bg-[#F05A3E] px-4 py-2 text-xs font-bold text-white hover:bg-[#D9482D] disabled:opacity-60"
                    >
                      {savingGroup
                        ? "Saving..."
                        : editingGroupId
                          ? "Update"
                          : "Save Group"}
                    </button>
                  </div>
                </div>

                {groupThumbnail && (
                  <p className="font-mono text-[11px] text-[#19472B]">
                    Group thumbnail ready ({groupThumbnail.split("/").pop()})
                  </p>
                )}
              </form>
            </div>
          )}

          {/* Search Bar */}
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div className="relative w-full max-w-md">
              <MagnifyingGlass
                size={15}
                weight="bold"
                className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-[#5E5A54]"
              />
              <input
                type="search"
                placeholder="Search groups by name, slug, or description..."
                value={groupSearch}
                onChange={(e) => {
                  setGroupSearch(e.target.value);
                  setGroupPage(1);
                }}
                className="w-full rounded-full border-[1.5px] border-[#E5DFD5] bg-white py-2 pr-4 pl-9 text-xs text-[#1A1918] placeholder:text-[#8B857C] focus:border-[#F05A3E] focus:outline-none"
              />
            </div>

            <span className="text-xs font-semibold text-[#5E5A54] tabular-nums">
              Showing {pagedGroups.length} of {filteredGroups.length} groups
            </span>
          </div>

          {pagedGroups.length === 0 ? (
            <div className="rounded-3xl border-[1.5px] border-dashed border-[#E5DFD5] bg-white p-10 text-center text-xs text-[#5E5A54]">
              No groups match your search.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
              {pagedGroups.map((g) => {
                const count = leadCountByGroup.get(g.id) ?? 0;
                return (
                  <div
                    key={g.id}
                    className={`flex items-center justify-between gap-3 rounded-2xl border-[1.5px] bg-white p-4 transition-all hover:border-[#1A1918] ${
                      editingGroupId === g.id
                        ? "border-[#F05A3E] shadow-[3px_3px_0px_#1A1918]"
                        : "border-[#E5DFD5]"
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="relative h-11 w-14 shrink-0 overflow-hidden rounded-xl border border-[#E5DFD5] bg-[#FAF8F5]">
                        {g.thumbnail_url ? (
                          <Image
                            src={g.thumbnail_url}
                            alt={g.name}
                            fill
                            className="object-cover"
                            sizes="56px"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center bg-[#DCEEFF] text-[9px] font-bold text-[#143B66]">
                            Group
                          </div>
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate font-display text-sm font-bold text-[#1A1918]">
                          {g.name}
                        </p>
                        <div className="mt-0.5 flex flex-wrap items-center gap-2 text-[10px] text-[#8B857C]">
                          <span className="font-mono">/{g.slug}</span>
                          <span>·</span>
                          <span className="font-bold text-[#F05A3E]">
                            {count} lead{count === 1 ? "" : "s"}
                          </span>
                          {g.maps_url && (
                            <MapPin
                              size={11}
                              weight="duotone"
                              className="text-[#19472B]"
                            />
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => loadGroupForEdit(g)}
                        className="inline-flex items-center gap-1 rounded-full border border-[#E5DFD5] bg-[#FAF8F5] px-2.5 py-1 text-[11px] font-bold text-[#1A1918] hover:border-[#1A1918]"
                      >
                        <PencilSimple size={11} />
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteGroup(g.id)}
                        title="Delete group"
                        className="rounded-full border border-[#da1e28]/30 bg-[#fff1f1] p-1.5 text-[#da1e28] hover:bg-[#da1e28] hover:text-white"
                      >
                        <Trash size={11} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Pagination */}
          {groupTotalPages > 1 && (
            <div className="flex items-center justify-between border-t border-[#E8E3D9] pt-4 text-xs">
              <button
                type="button"
                disabled={safeGroupPage <= 1}
                onClick={() => setGroupPage((p) => Math.max(1, p - 1))}
                className="inline-flex items-center gap-1 rounded-full border border-[#E5DFD5] bg-white px-4 py-1.5 font-bold text-[#1A1918] disabled:opacity-40"
              >
                <CaretLeft size={13} weight="bold" />
                Previous
              </button>
              <span className="font-mono font-bold text-[#5E5A54]">
                Page {safeGroupPage} of {groupTotalPages}
              </span>
              <button
                type="button"
                disabled={safeGroupPage >= groupTotalPages}
                onClick={() =>
                  setGroupPage((p) => Math.min(groupTotalPages, p + 1))
                }
                className="inline-flex items-center gap-1 rounded-full border border-[#E5DFD5] bg-white px-4 py-1.5 font-bold text-[#1A1918] disabled:opacity-40"
              >
                Next
                <CaretRight size={13} weight="bold" />
              </button>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: LEADERSHIP ROSTER */}
      {activeTab === "roster" && (
        <div className="space-y-6">
          {showMemberForm && (
            <form
              onSubmit={handleSaveMember}
              className="space-y-4 rounded-3xl border-[1.5px] border-[#1A1918] bg-white p-6 shadow-[4px_4px_0px_#1A1918]"
            >
              <div className="flex items-center justify-between border-b border-[#E8E3D9] pb-3">
                <h2 className="font-display text-lg font-extrabold text-[#1A1918]">
                  {editingId
                    ? `Editing Leader: ${fullName}`
                    : "Add or Assign Leader"}
                </h2>
                <button
                  type="button"
                  onClick={resetMemberForm}
                  className="rounded-full border border-[#E5DFD5] p-1.5 text-[#5E5A54] hover:border-[#1A1918]"
                >
                  <X size={14} weight="bold" />
                </button>
              </div>

              {/* Live Searchable User Combobox (handles thousands of users) */}
              <div className="relative">
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#5E5A54]">
                  Link Registered User (live search across all accounts)
                </label>
                {profileId ? (
                  <div className="mt-1.5 flex items-center justify-between rounded-xl border-[1.5px] border-[#19472B]/30 bg-[#D7F0E0] px-4 py-2 text-xs font-bold text-[#19472B]">
                    <span>{linkedUserLabel || `Linked ID: ${profileId}`}</span>
                    <button
                      type="button"
                      onClick={() => {
                        setProfileId("");
                        setLinkedUserLabel("");
                      }}
                      className="rounded-full bg-white px-2.5 py-0.5 text-[10px] font-bold text-[#1A1918]"
                    >
                      Unlink
                    </button>
                  </div>
                ) : (
                  <div className="relative mt-1.5">
                    <MagnifyingGlass
                      size={15}
                      weight="bold"
                      className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-[#5E5A54]"
                    />
                    <input
                      type="search"
                      placeholder="Type a user's name or email to search..."
                      value={userQuery}
                      onFocus={() => setUserDropdownOpen(true)}
                      onChange={(e) => {
                        setUserQuery(e.target.value);
                        setUserDropdownOpen(true);
                      }}
                      className="w-full rounded-xl border-[1.5px] border-[#E5DFD5] bg-[#FAF8F5] py-2.5 pr-4 pl-9 text-xs text-[#1A1918] focus:border-[#F05A3E] focus:outline-none"
                    />
                    {userDropdownOpen && (
                      <div className="absolute z-30 mt-1 max-h-56 w-full overflow-y-auto rounded-2xl border-[1.5px] border-[#1A1918] bg-white p-1.5 shadow-[4px_4px_0px_#1A1918]">
                        {searchingUsers ? (
                          <p className="px-3 py-2 text-xs text-[#5E5A54]">
                            Searching users...
                          </p>
                        ) : userResults.length === 0 ? (
                          <p className="px-3 py-2 text-xs text-[#5E5A54]">
                            No matching users found.
                          </p>
                        ) : (
                          userResults.map((u) => (
                            <button
                              key={u.id}
                              type="button"
                              onClick={() => handleSelectUser(u)}
                              className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs hover:bg-[#FFF0EC]"
                            >
                              <span className="font-bold text-[#1A1918]">
                                {u.full_name}
                              </span>
                              <span className="font-mono text-[10px] text-[#5E5A54]">
                                {u.email}
                              </span>
                            </button>
                          ))
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                <input
                  required
                  placeholder="Full Name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="rounded-xl border-[1.5px] border-[#E5DFD5] bg-[#FAF8F5] px-4 py-2.5 text-xs text-[#1A1918] focus:border-[#F05A3E] focus:outline-none"
                />

                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as LeaderCategory)}
                  className="rounded-xl border-[1.5px] border-[#E5DFD5] bg-[#FAF8F5] px-4 py-2.5 text-xs text-[#1A1918] focus:border-[#F05A3E] focus:outline-none"
                >
                  <option value="leadership">Core Leadership Team</option>
                  <option value="track_lead">Track Lead</option>
                  <option value="campus_lead">Campus Lead</option>
                </select>

                <div className="space-y-1">
                  {groups.length > 20 && (
                    <input
                      placeholder="Filter groups..."
                      value={groupPickerQuery}
                      onChange={(e) => setGroupPickerQuery(e.target.value)}
                      className="w-full rounded-lg border border-[#E5DFD5] bg-white px-3 py-1 text-[11px] text-[#1A1918]"
                    />
                  )}
                  <select
                    value={groupId}
                    onChange={(e) => setGroupId(e.target.value)}
                    className="w-full rounded-xl border-[1.5px] border-[#E5DFD5] bg-[#FAF8F5] px-4 py-2.5 text-xs text-[#1A1918] focus:border-[#F05A3E] focus:outline-none"
                  >
                    <option value="">No Group Assigned</option>
                    {pickerGroups.map((g) => (
                      <option key={g.id} value={g.id}>
                        Group: {g.name}
                      </option>
                    ))}
                  </select>
                </div>

                {category === "track_lead" && (
                  <select
                    value={track}
                    onChange={(e) => setTrack(e.target.value as TrackId)}
                    className="rounded-xl border-[1.5px] border-[#E5DFD5] bg-[#FAF8F5] px-4 py-2.5 text-xs text-[#1A1918] focus:border-[#F05A3E] focus:outline-none"
                  >
                    {TRACK_LIST.map((t) => (
                      <option key={t.id} value={t.id}>
                        Track: {t.label}
                      </option>
                    ))}
                  </select>
                )}

                <input
                  placeholder="College / Organization"
                  value={institution}
                  onChange={(e) => setInstitution(e.target.value)}
                  className="rounded-xl border-[1.5px] border-[#E5DFD5] bg-[#FAF8F5] px-4 py-2.5 text-xs text-[#1A1918] focus:border-[#F05A3E] focus:outline-none"
                />

                <input
                  type="url"
                  placeholder="LinkedIn URL"
                  value={linkedinUrl}
                  onChange={(e) => setLinkedinUrl(e.target.value)}
                  className="rounded-xl border-[1.5px] border-[#E5DFD5] bg-[#FAF8F5] px-4 py-2.5 text-xs text-[#1A1918] focus:border-[#F05A3E] focus:outline-none"
                />

                <input
                  type="url"
                  placeholder="GitHub URL"
                  value={githubUrl}
                  onChange={(e) => setGithubUrl(e.target.value)}
                  className="rounded-xl border-[1.5px] border-[#E5DFD5] bg-[#FAF8F5] px-4 py-2.5 text-xs text-[#1A1918] focus:border-[#F05A3E] focus:outline-none"
                />

                <input
                  placeholder="Skills (comma-separated)"
                  value={skillsText}
                  onChange={(e) => setSkillsText(e.target.value)}
                  className="rounded-xl border-[1.5px] border-[#E5DFD5] bg-[#FAF8F5] px-4 py-2.5 text-xs text-[#1A1918] focus:border-[#F05A3E] focus:outline-none"
                />

                <input
                  type="number"
                  placeholder="Sort Order (0, 1, 2...)"
                  value={sortOrder}
                  onChange={(e) => setSortOrder(e.target.value)}
                  className="rounded-xl border-[1.5px] border-[#E5DFD5] bg-[#FAF8F5] px-4 py-2.5 text-xs text-[#1A1918] focus:border-[#F05A3E] focus:outline-none"
                />
              </div>

              <textarea
                rows={3}
                placeholder="Short Bio"
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="w-full rounded-xl border-[1.5px] border-[#E5DFD5] bg-[#FAF8F5] px-4 py-2.5 text-xs text-[#1A1918] focus:border-[#F05A3E] focus:outline-none"
              />

              <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#E8E3D9] pt-4">
                <div className="flex flex-wrap items-center gap-4">
                  <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#E5DFD5] bg-[#FAF8F5] px-4 py-2 text-xs font-bold text-[#1A1918] hover:border-[#1A1918]">
                    <UploadSimple size={14} weight="bold" />
                    {uploading ? "Uploading WebP..." : "Upload Portrait"}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleAvatarUpload}
                      className="hidden"
                    />
                  </label>
                  {avatarUrl && (
                    <span className="font-mono text-xs text-[#19472B]">
                      Portrait ready ({avatarUrl.split("/").pop()})
                    </span>
                  )}
                  <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#1A1918]">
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
                  className="rounded-full border-[1.5px] border-[#1A1918] bg-[#F05A3E] px-6 py-2.5 text-xs font-bold text-white shadow-[2px_2px_0px_#1A1918] hover:bg-[#D9482D] disabled:opacity-60"
                >
                  {savingMember
                    ? "Saving..."
                    : editingId
                      ? "Update Leader"
                      : "Save Leader"}
                </button>
              </div>
            </form>
          )}

          {/* Filter + Search Bar */}
          <div className="flex flex-col gap-3 rounded-2xl border border-[#E5DFD5] bg-white p-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: "all", label: "All" },
                  { id: "leadership", label: "Core Leadership" },
                  { id: "track_lead", label: "Track Leads" },
                  { id: "campus_lead", label: "Campus Leads" },
                  { id: "core_team", label: "Campus Core Team" },
                  { id: "volunteer", label: "Campus Volunteers" },
                ] as const
              ).map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => {
                    setCatFilter(c.id);
                    setMemberPage(1);
                  }}
                  className={`rounded-full px-3 py-1.5 text-xs font-bold transition-colors ${
                    catFilter === c.id
                      ? "bg-[#1A1918] text-white"
                      : "bg-[#FAF8F5] text-[#5E5A54] hover:text-[#1A1918]"
                  }`}
                >
                  {c.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                value={groupFilter}
                onChange={(e) => {
                  setGroupFilter(e.target.value);
                  setMemberPage(1);
                }}
                className="rounded-full border border-[#E5DFD5] bg-[#FAF8F5] px-3.5 py-1.5 text-xs font-semibold text-[#1A1918]"
              >
                <option value="all">All Groups</option>
                {groups.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.name}
                  </option>
                ))}
              </select>

              <div className="relative w-full sm:w-64">
                <MagnifyingGlass
                  size={14}
                  weight="bold"
                  className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-[#5E5A54]"
                />
                <input
                  type="search"
                  placeholder="Search leaders..."
                  value={memberSearch}
                  onChange={(e) => {
                    setMemberSearch(e.target.value);
                    setMemberPage(1);
                  }}
                  className="w-full rounded-full border border-[#E5DFD5] bg-[#FAF8F5] py-1.5 pr-3 pl-9 text-xs text-[#1A1918] focus:border-[#F05A3E] focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Roster Grid */}
          {pagedMembers.length === 0 ? (
            <div className="rounded-3xl border-[1.5px] border-dashed border-[#E5DFD5] bg-white p-10 text-center text-xs text-[#5E5A54]">
              No leaders match these filters.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {pagedMembers.map((m) => {
                const isCampusTeam =
                  m.role_category === "core_team" ||
                  m.role_category === "volunteer";
                return (
                  <div
                    key={m.id}
                    className={`flex items-center justify-between gap-4 rounded-2xl border-[1.5px] bg-white p-4 transition-all hover:border-[#1A1918] ${
                      editingId === m.id
                        ? "border-[#F05A3E] shadow-[3px_3px_0px_#1A1918]"
                        : "border-[#E5DFD5]"
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="rounded-full bg-[#FFF0EC] px-2.5 py-0.5 text-[10px] font-bold text-[#F05A3E]">
                          {CATEGORY_LABEL[m.role_category]}
                        </span>
                        {m.leader_groups?.name && (
                          <span className="rounded-full border border-[#E5DFD5] bg-[#FAF8F5] px-2.5 py-0.5 text-[10px] font-semibold text-[#5E5A54]">
                            {m.leader_groups.name}
                          </span>
                        )}
                        {isCampusTeam && (
                          <span className="rounded-full bg-[#DCEEFF] px-2 py-0.5 text-[10px] font-bold text-[#143B66]">
                            Campus Lead Managed
                          </span>
                        )}
                        {!m.is_published && (
                          <span className="text-[10px] font-semibold text-[#8B857C]">
                            Hidden
                          </span>
                        )}
                      </div>
                      <h3 className="mt-1.5 truncate font-display text-base font-bold text-[#1A1918]">
                        {m.full_name}
                      </h3>
                      <p className="truncate text-xs text-[#5E5A54]">
                        {m.display_role}
                        {m.institution ? ` · ${m.institution}` : ""}
                      </p>
                    </div>

                    {!isCampusTeam && (
                      <div className="flex shrink-0 items-center gap-2">
                        <button
                          type="button"
                          onClick={() => loadMemberForEdit(m)}
                          className="inline-flex items-center gap-1 rounded-full border border-[#E5DFD5] bg-[#FAF8F5] px-3.5 py-1.5 text-xs font-bold text-[#1A1918] hover:border-[#1A1918]"
                        >
                          <PencilSimple size={12} />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteMember(m.id)}
                          className="rounded-full border border-[#da1e28]/30 bg-[#fff1f1] px-3.5 py-1.5 text-xs font-bold text-[#da1e28] hover:bg-[#da1e28] hover:text-white"
                        >
                          Remove
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* Pagination */}
          {memberTotalPages > 1 && (
            <div className="flex items-center justify-between border-t border-[#E8E3D9] pt-4 text-xs">
              <button
                type="button"
                disabled={safeMemberPage <= 1}
                onClick={() => setMemberPage((p) => Math.max(1, p - 1))}
                className="inline-flex items-center gap-1 rounded-full border border-[#E5DFD5] bg-white px-4 py-1.5 font-bold text-[#1A1918] disabled:opacity-40"
              >
                <CaretLeft size={13} weight="bold" />
                Previous
              </button>
              <span className="font-mono font-bold text-[#5E5A54]">
                Page {safeMemberPage} of {memberTotalPages}
              </span>
              <button
                type="button"
                disabled={safeMemberPage >= memberTotalPages}
                onClick={() =>
                  setMemberPage((p) => Math.min(memberTotalPages, p + 1))
                }
                className="inline-flex items-center gap-1 rounded-full border border-[#E5DFD5] bg-white px-4 py-1.5 font-bold text-[#1A1918] disabled:opacity-40"
              >
                Next
                <CaretRight size={13} weight="bold" />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
