import { Suspense } from "react";
import { requireRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import LeadershipManager from "@/components/admin/LeadershipManager";
import type { LeaderGroup, LeadershipMember } from "@/lib/types";

async function LeadershipContent() {
  await requireRole(["admin"], "/admin/leadership");

  const supabase = await createClient();
  const [{ data: groupsData }, { data: membersData }, { data: usersData }] =
    await Promise.all([
      supabase
        .from("leader_groups")
        .select("id, name, slug, description, thumbnail_url, maps_url, sort_order")
        .order("sort_order", { ascending: true })
        .order("name", { ascending: true }),
      supabase
        .from("leadership_members")
        .select("*, leader_groups(id, name, slug)")
        .order("sort_order", { ascending: true })
        .order("created_at", { ascending: true }),
      supabase
        .from("profiles")
        .select("id, full_name, email, institution, avatar_url, bio, skills, linkedin_url, github_url")
        .order("full_name", { ascending: true }),
    ]);

  return (
    <LeadershipManager
      groups={(groupsData ?? []) as LeaderGroup[]}
      members={(membersData ?? []) as unknown as LeadershipMember[]}
      users={
        (usersData ?? []) as {
          id: string;
          full_name: string;
          email: string | null;
          institution: string | null;
          avatar_url: string | null;
          bio: string | null;
          skills: string[];
          linkedin_url: string | null;
          github_url: string | null;
        }[]
      }
    />
  );
}

export default function AdminLeadershipPage() {
  return (
    <div className="space-y-6">
      <div>
        <span className="meta-label text-cobalt">Admin Only</span>
        <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-ink">
          Leadership Team, Track Leads &amp; Campus Groups
        </h1>
        <p className="mt-1 text-xs text-ink-muted">
          Create groups, add or edit leaders directly, or link any registered
          user from the dropdown.
        </p>
      </div>

      <Suspense
        fallback={
          <div className="h-64 animate-pulse rounded-2xl border border-border-hairline bg-surface" />
        }
      >
        <LeadershipContent />
      </Suspense>
    </div>
  );
}
