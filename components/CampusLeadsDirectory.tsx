"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import {
  ArrowUpRight,
  GithubLogo,
  LinkedinLogo,
  MagnifyingGlass,
} from "@phosphor-icons/react";
import SpotlightCard from "@/components/SpotlightCard";
import type { LeaderGroup, LeadershipMember } from "@/lib/types";

function getInitials(name: string) {
  return name
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export default function CampusLeadsDirectory({
  members,
  groups,
}: {
  members: LeadershipMember[];
  groups: LeaderGroup[];
}) {
  const [query, setQuery] = useState("");
  const [selectedGroupId, setSelectedGroupId] = useState<string>("all");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return members.filter((m) => {
      if (selectedGroupId !== "all" && m.group_id !== selectedGroupId) {
        return false;
      }
      if (!q) return true;
      const groupName = m.leader_groups?.name?.toLowerCase() ?? "";
      const name = m.full_name.toLowerCase();
      const inst = m.institution?.toLowerCase() ?? "";
      const role = m.display_role.toLowerCase();
      return (
        groupName.includes(q) ||
        name.includes(q) ||
        inst.includes(q) ||
        role.includes(q)
      );
    });
  }, [members, query, selectedGroupId]);

  // Only show group pills that have at least one campus lead (or show all groups created)
  const activeGroups = useMemo(() => {
    const usedIds = new Set(members.map((m) => m.group_id).filter(Boolean));
    return groups.filter((g) => usedIds.has(g.id));
  }, [groups, members]);

  return (
    <div className="mt-10 space-y-8">
      {/* Search + Group Pills */}
      <div className="flex flex-col gap-4 border-y border-border-hairline py-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative w-full max-w-md">
          <MagnifyingGlass
            size={16}
            weight="bold"
            className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-ink-subtle"
          />
          <input
            type="search"
            placeholder="Search by group name, campus, or lead..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full rounded-full border border-border-hairline bg-surface py-2.5 pr-4 pl-10 text-sm text-ink placeholder:text-ink-subtle focus:border-cobalt focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSelectedGroupId("all")}
            className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
              selectedGroupId === "all"
                ? "border-cobalt bg-cobalt text-white"
                : "border-border-hairline bg-surface text-ink-muted hover:text-ink"
            }`}
          >
            All Groups ({members.length})
          </button>

          {activeGroups.map((g) => (
            <button
              key={g.id}
              type="button"
              onClick={() => setSelectedGroupId(g.id)}
              className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
                selectedGroupId === g.id
                  ? "border-cobalt bg-cobalt text-white"
                  : "border-border-hairline bg-surface text-ink-muted hover:text-ink"
              }`}
            >
              {g.name}
            </button>
          ))}
        </div>
      </div>

      {/* Results */}
      {filtered.length === 0 ? (
        <div className="bg-blueprint-dots rounded-2xl border border-border-hairline bg-surface p-12 text-center">
          <p className="font-display text-xl font-semibold text-ink">
            No Campus Leads match &ldquo;{query || "this group"}&rdquo;.
          </p>
          <p className="mt-2 text-sm text-ink-muted">
            Try clearing your search or selecting another group.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((member) => (
            <SpotlightCard
              key={member.id}
              spotlightColor="rgba(15, 98, 254, 0.06)"
              className="flex flex-col justify-between rounded-2xl border border-border-hairline bg-surface p-6"
            >
              <div>
                <div className="flex items-start gap-4">
                  <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-2xl border border-border-hairline bg-mist">
                    {member.avatar_url ? (
                      <Image
                        src={member.avatar_url}
                        alt={member.full_name}
                        fill
                        className="object-cover"
                        sizes="64px"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center font-display text-lg font-bold text-ink-muted">
                        {getInitials(member.full_name)}
                      </div>
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    {member.leader_groups?.name && (
                      <span className="meta-label inline-block rounded-full border border-cobalt/20 bg-cobalt-soft px-2.5 py-0.5 text-[10px] text-cobalt">
                        {member.leader_groups.name}
                      </span>
                    )}
                    <h2 className="mt-2 font-display text-lg font-bold text-ink">
                      {member.full_name}
                    </h2>
                    <p className="text-xs font-medium text-ink-muted">
                      {member.display_role}
                      {member.institution ? ` • ${member.institution}` : ""}
                    </p>
                  </div>
                </div>

                {member.bio && (
                  <p className="mt-4 text-sm leading-relaxed text-ink-muted">
                    {member.bio}
                  </p>
                )}

                {member.skills && member.skills.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {member.skills.map((skill) => (
                      <span
                        key={skill}
                        className="rounded-full border border-border-hairline bg-canvas px-2.5 py-0.5 text-[11px] font-medium text-ink-muted"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {(member.linkedin_url || member.github_url) && (
                <div className="mt-5 flex items-center gap-2 border-t border-border-hairline pt-4">
                  {member.linkedin_url && (
                    <a
                      href={member.linkedin_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-full border border-border-hairline bg-canvas px-3 py-1 text-xs font-medium text-ink hover:border-cobalt/40 hover:text-cobalt"
                    >
                      <LinkedinLogo size={13} weight="duotone" />
                      LinkedIn
                      <ArrowUpRight size={11} weight="bold" />
                    </a>
                  )}
                  {member.github_url && (
                    <a
                      href={member.github_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-full border border-border-hairline bg-canvas px-3 py-1 text-xs font-medium text-ink hover:border-ink/40"
                    >
                      <GithubLogo size={13} weight="duotone" />
                      GitHub
                      <ArrowUpRight size={11} weight="bold" />
                    </a>
                  )}
                </div>
              )}
            </SpotlightCard>
          ))}
        </div>
      )}
    </div>
  );
}
