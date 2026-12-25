import { Suspense } from "react";
import { requireRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import LeadershipManager from "@/components/admin/LeadershipManager";
import type { LeaderGroup, LeadershipMember } from "@/lib/types";

async function LeadershipContent() {
  await requireRole(["admin"], "/admin/leadership");

  const supabase = await createClient();
  const [{ data: groupsData }, { data: membersData }] = await Promise.all([
    supabase
      .from("leader_groups")
      .select("id, name, slug, description, thumbnail_url, maps_url, sort_order")
      .order("sort_order", { ascending: true })
      .order("name", { ascending: true }),
    supabase
      .from("leadership_members")
      .select("*, leader_groups(id, name, slug)")
      .in("role_category", ["leadership", "track_lead", "campus_lead"])
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: true }),
  ]);

  return (
    <LeadershipManager
      groups={(groupsData ?? []) as LeaderGroup[]}
      members={(membersData ?? []) as unknown as LeadershipMember[]}
    />
  );
}

export default function AdminLeadershipPage() {
  return (
    <div className="space-y-6">
      <div>
        <span className="inline-flex rounded-full border border-[#1A1918] bg-[#FFD866] px-3 py-0.5 text-[11px] font-bold text-[#2B2308]">
          Admin Only
        </span>
        <h1 className="mt-2 font-display text-2xl font-extrabold tracking-tight text-[#1A1918]">
          Leadership Team, Track Leads &amp; Campus Groups
        </h1>
        <p className="mt-1 text-xs text-[#5E5A54]">
          Search, filter, and manage regional leadership, track leads, and
          campus chapters. Campus Core Team &amp; Volunteers are managed by
          each group&apos;s Campus Lead.
        </p>
      </div>

      <Suspense
        fallback={
          <div className="h-64 animate-pulse rounded-3xl border border-[#E5DFD5] bg-white" />
        }
      >
        <LeadershipContent />
      </Suspense>
    </div>
  );
}
