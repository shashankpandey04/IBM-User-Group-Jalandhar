"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  ArrowUpRight,
  MagnifyingGlass,
  MapPin,
} from "@phosphor-icons/react";
import type { LeaderGroup, LeadershipMember } from "@/lib/types";

export default function CampusLeadsDirectory({
  members,
  groups,
}: {
  members: LeadershipMember[];
  groups: LeaderGroup[];
}) {
  const [query, setQuery] = useState("");

  const leadsByGroup = useMemo(() => {
    const map = new Map<string, LeadershipMember[]>();
    for (const m of members) {
      if (!m.group_id) continue;
      const list = map.get(m.group_id) ?? [];
      list.push(m);
      map.set(m.group_id, list);
    }
    return map;
  }, [members]);

  const filteredGroups = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return groups;
    return groups.filter((g) => {
      const gLeads = leadsByGroup.get(g.id) ?? [];
      const leadNames = gLeads.map((l) => l.full_name.toLowerCase()).join(" ");
      return (
        g.name.toLowerCase().includes(q) ||
        (g.description?.toLowerCase().includes(q) ?? false) ||
        leadNames.includes(q)
      );
    });
  }, [groups, leadsByGroup, query]);

  return (
    <div className="space-y-6">
      {/* Search Bar */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <span className="meta-label text-cobalt">
            Active University Chapters ({filteredGroups.length})
          </span>
        </div>

        <div className="relative w-full max-w-md">
          <MagnifyingGlass
            size={16}
            weight="bold"
            className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-ink-subtle"
          />
          <input
            type="search"
            placeholder="Search groups or leads by name..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full rounded-full border border-border-hairline bg-surface py-2.5 pr-4 pl-10 text-sm text-ink placeholder:text-ink-subtle focus:border-cobalt focus:outline-none"
          />
        </div>
      </div>

      {/* Hairline List of All Groups */}
      {filteredGroups.length === 0 ? (
        <div className="bg-blueprint-dots rounded-2xl border border-border-hairline bg-surface p-10 text-center">
          <p className="font-display text-lg font-semibold text-ink">
            No groups match &ldquo;{query}&rdquo;.
          </p>
          <p className="mt-1.5 text-xs text-ink-muted">
            Try another search term or apply below to start a group at your
            university.
          </p>
        </div>
      ) : (
        <div className="divide-y divide-border-hairline overflow-hidden rounded-2xl border border-border-hairline bg-surface">
          {filteredGroups.map((g) => {
            const gLeads = leadsByGroup.get(g.id) ?? [];
            const leadNames =
              gLeads.length > 0
                ? gLeads.map((l) => l.full_name).join(", ")
                : "Open for Campus Lead";

            return (
              <div
                key={g.id}
                className="flex flex-col justify-between gap-4 p-5 transition-colors hover:bg-canvas sm:flex-row sm:items-center sm:px-6"
              >
                <div className="flex min-w-0 items-center gap-4">
                  <Link
                    href={`/campus/${g.slug}`}
                    className="relative h-14 w-20 shrink-0 overflow-hidden rounded-xl border border-border-hairline bg-mist"
                  >
                    {g.thumbnail_url ? (
                      <Image
                        src={g.thumbnail_url}
                        alt={g.name}
                        fill
                        className="object-cover"
                        sizes="80px"
                      />
                    ) : (
                      <div className="bg-blueprint-dots flex h-full w-full items-center justify-center">
                        <span className="meta-label text-[9px] text-ink-subtle">
                          Group
                        </span>
                      </div>
                    )}
                  </Link>

                  <div className="min-w-0 flex-1">
                    <Link
                      href={`/campus/${g.slug}`}
                      className="font-display text-lg font-bold tracking-tight text-ink hover:text-cobalt"
                    >
                      {g.name}
                    </Link>
                    {g.description && (
                      <p className="mt-0.5 line-clamp-1 text-xs text-ink-muted">
                        {g.description}
                      </p>
                    )}
                    <p className="mt-1.5 text-xs text-ink-muted">
                      <span className="meta-label mr-1.5 text-[10px] text-ink-subtle">
                        Lead by:
                      </span>
                      <span className="font-medium text-ink">{leadNames}</span>
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-3">
                  {g.maps_url && (
                    <a
                      href={g.maps_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-full border border-border-hairline bg-canvas px-3 py-1.5 text-xs font-medium text-ink-muted transition-colors hover:border-cobalt hover:text-cobalt"
                    >
                      <MapPin size={13} weight="duotone" className="text-cobalt" />
                      Map
                      <ArrowUpRight size={11} weight="bold" />
                    </a>
                  )}
                  <Link
                    href={`/campus/${g.slug}`}
                    className="inline-flex items-center gap-1.5 rounded-full bg-cobalt px-4 py-1.5 text-xs font-medium text-white transition-colors hover:bg-cobalt-hover"
                  >
                    View Group
                    <ArrowRight size={12} weight="bold" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
