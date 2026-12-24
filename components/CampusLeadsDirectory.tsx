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
          <span className="inline-flex rounded-full border border-[#1A1918]/15 bg-[#FFD866] px-3 py-1 text-xs font-bold text-[#2B2308]">
            Active University Chapters ({filteredGroups.length})
          </span>
        </div>

        <div className="relative w-full max-w-md">
          <MagnifyingGlass
            size={16}
            weight="bold"
            className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-[#5E5A54]"
          />
          <input
            type="search"
            placeholder="Search groups or leads by name..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full rounded-full border-[1.5px] border-[#1A1918]/20 bg-white py-2.5 pr-4 pl-10 text-sm text-[#1A1918] placeholder:text-[#8B857C] focus:border-[#F05A3E] focus:outline-none"
          />
        </div>
      </div>

      {/* Sticker List of All Groups */}
      {filteredGroups.length === 0 ? (
        <div className="rounded-3xl border-[1.5px] border-dashed border-[#1A1918]/25 bg-white p-10 text-center">
          <p className="font-display text-lg font-bold text-[#1A1918]">
            No groups match &ldquo;{query}&rdquo;.
          </p>
          <p className="mt-1.5 text-xs text-[#5E5A54]">
            Try another search term or apply below to start a group at your
            university.
          </p>
        </div>
      ) : (
        <div className="divide-y divide-[#E8E3D9] overflow-hidden rounded-3xl border-[1.5px] border-[#1A1918]/15 bg-white shadow-[3px_3px_0px_#1A1918]/10">
          {filteredGroups.map((g) => {
            const gLeads = leadsByGroup.get(g.id) ?? [];
            const leadNames =
              gLeads.length > 0
                ? gLeads.map((l) => l.full_name).join(", ")
                : "Open for Campus Lead";

            return (
              <div
                key={g.id}
                className="flex flex-col justify-between gap-4 p-5 transition-colors hover:bg-[#FAF8F5] sm:flex-row sm:items-center sm:px-6"
              >
                <div className="flex min-w-0 items-center gap-4">
                  <Link
                    href={`/campus/${g.slug}`}
                    className="relative h-14 w-20 shrink-0 overflow-hidden rounded-xl border-[1.5px] border-[#1A1918]/15 bg-[#FAF8F5]"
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
                      <div className="flex h-full w-full items-center justify-center bg-[#DCEEFF]">
                        <span className="text-[10px] font-bold text-[#143B66]">
                          Group
                        </span>
                      </div>
                    )}
                  </Link>

                  <div className="min-w-0 flex-1">
                    <Link
                      href={`/campus/${g.slug}`}
                      className="font-display text-lg font-bold tracking-tight text-[#1A1918] hover:text-[#F05A3E]"
                    >
                      {g.name}
                    </Link>
                    {g.description && (
                      <p className="mt-0.5 line-clamp-1 text-xs text-[#5E5A54]">
                        {g.description}
                      </p>
                    )}
                    <p className="mt-1.5 text-xs text-[#5E5A54]">
                      <span className="mr-1.5 text-[10px] font-bold uppercase tracking-wider text-[#8B857C]">
                        Lead by:
                      </span>
                      <span className="font-semibold text-[#1A1918]">
                        {leadNames}
                      </span>
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-2.5">
                  {g.maps_url && (
                    <a
                      href={g.maps_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-full border border-[#E5DFD5] bg-white px-3 py-1.5 text-xs font-semibold text-[#5E5A54] transition-colors hover:border-[#1A1918] hover:text-[#1A1918]"
                    >
                      <MapPin size={13} weight="duotone" className="text-[#F05A3E]" />
                      Map
                      <ArrowUpRight size={11} weight="bold" />
                    </a>
                  )}
                  <Link
                    href={`/campus/${g.slug}`}
                    className="inline-flex items-center gap-1.5 rounded-full border-[1.5px] border-[#1A1918] bg-[#F05A3E] px-4 py-1.5 text-xs font-bold text-white shadow-[2px_2px_0px_#1A1918] transition-all hover:-translate-x-0.5 hover:-translate-y-0.5 hover:bg-[#D9482D]"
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
