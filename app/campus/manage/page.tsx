import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "@phosphor-icons/react/dist/ssr";
import { requireRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import CampusManageClient from "@/components/campus/CampusManageClient";
import type {
  ApplicationFormConfig,
  ApplicationRecord,
  LeaderGroup,
  LeadershipMember,
  OfferLetter,
  Profile,
} from "@/lib/types";

export const metadata: Metadata = {
  title: "Manage Campus Group",
  robots: { index: false, follow: false },
};

async function ManageContent({
  searchParams,
}: {
  searchParams: Promise<{ group?: string }>;
}) {
  const [session, sp] = await Promise.all([
    requireRole(["campus_lead", "admin"], "/campus/manage"),
    searchParams,
  ]);

  const supabase = await createClient();
  let groupId: string | null = null;

  if (session.profile.role === "admin" && sp.group) {
    groupId = sp.group;
  } else {
    const { data: leadRow } = await supabase
      .from("leadership_members")
      .select("group_id")
      .eq("profile_id", session.userId)
      .eq("role_category", "campus_lead")
      .not("group_id", "is", null)
      .limit(1)
      .maybeSingle();

    groupId = leadRow?.group_id ?? null;

    if (!groupId && session.profile.role === "admin") {
      const { data: firstGroup } = await supabase
        .from("leader_groups")
        .select("id")
        .limit(1)
        .maybeSingle();
      groupId = firstGroup?.id ?? null;
    }
  }

  if (!groupId) {
    return (
      <div className="rounded-2xl border border-border-hairline bg-surface p-8 text-center">
        <h1 className="font-display text-xl font-bold text-ink">
          No Campus Group Assigned Yet
        </h1>
        <p className="mt-2 text-sm text-ink-muted">
          Ask a regional admin to assign your account as Campus Lead to a
          university group in Leadership &amp; Groups.
        </p>
        <Link
          href="/dashboard"
          className="mt-5 inline-flex items-center gap-1.5 rounded-full bg-coral px-5 py-2 text-xs font-medium text-white"
        >
          Back to Portal
        </Link>
      </div>
    );
  }

  const [
    { data: groupData },
    { data: teamData },
    { data: formsData },
    { data: offersData },
  ] = await Promise.all([
    supabase
      .from("leader_groups")
      .select("id, name, slug, description, thumbnail_url, maps_url, sort_order")
      .eq("id", groupId)
      .maybeSingle(),
    supabase
      .from("leadership_members")
      .select("*")
      .eq("group_id", groupId)
      .in("role_category", ["core_team", "volunteer"])
      .order("sort_order", { ascending: true }),
    supabase
      .from("application_forms")
      .select("*")
      .eq("group_id", groupId)
      .order("type", { ascending: true }),
    supabase
      .from("offer_letters")
      .select("*, leader_groups(id, name, slug)")
      .eq("group_id", groupId)
      .in("role_category", ["core_team", "volunteer"])
      .order("created_at", { ascending: false }),
  ]);

  if (!groupData) {
    return (
      <div className="rounded-2xl border border-border-hairline bg-surface p-8 text-sm text-ink-muted">
        Campus group not found.
      </div>
    );
  }

  const formTypes = (formsData ?? []).map((f: { type: string }) => f.type);
  let applications: ApplicationRecord[] = [];

  if (formTypes.length > 0) {
    const { data: appsData } = await supabase
      .from("applications")
      .select("*")
      .in("form_type", formTypes)
      .order("created_at", { ascending: false });

    const rawApps = (appsData ?? []) as unknown as ApplicationRecord[];
    const userIds = Array.from(
      new Set(rawApps.map((a) => a.user_id).filter(Boolean))
    );

    const profileMap = new Map<string, Profile>();
    if (userIds.length > 0) {
      const { data: profilesData } = await supabase
        .from("profiles")
        .select("*")
        .in("id", userIds);
      for (const p of (profilesData ?? []) as Profile[]) {
        profileMap.set(p.id, p);
      }
    }

    applications = rawApps.map((a) => ({
      ...a,
      profiles: profileMap.get(a.user_id) ?? null,
    }));
  }

  return (
    <CampusManageClient
      group={groupData as LeaderGroup}
      team={(teamData ?? []) as LeadershipMember[]}
      forms={(formsData ?? []) as ApplicationFormConfig[]}
      applications={applications}
      offers={(offersData ?? []) as unknown as OfferLetter[]}
    />
  );
}

export default function CampusManagePage({
  searchParams,
}: {
  searchParams: Promise<{ group?: string }>;
}) {
  return (
    <section className="bg-[#FAF8F5] py-10 md:py-14">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <Link
          href="/dashboard"
          className="mb-6 inline-flex items-center gap-1.5 rounded-full border border-[#E5DFD5] bg-white px-4 py-1.5 text-xs font-bold text-[#1A1918] hover:border-[#1A1918]"
        >
          <ArrowLeft size={14} weight="bold" />
          Back to Member Portal
        </Link>

        <Suspense
          fallback={
            <div className="h-72 animate-pulse rounded-3xl border border-[#E5DFD5] bg-white" />
          }
        >
          <ManageContent searchParams={searchParams} />
        </Suspense>
      </div>
    </section>
  );
}
