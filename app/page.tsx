import { Suspense } from "react";
import type { Metadata } from "next";
import HangoutBrowser from "@/components/landing/HangoutBrowser";
import RecapPolaroidStrip from "@/components/landing/RecapPolaroidStrip";
import HumansAndPitch from "@/components/landing/HumansAndPitch";
import {
  getApplicationFormByType,
  getFeaturedOrganisers,
  getLeaderGroups,
  getPublishedEvents,
  getPublishedLeadership,
} from "@/lib/data";
import type { LeadershipMember } from "@/lib/types";

export const metadata: Metadata = {
  title: "IBM User Group Jalandhar — Good Code, Questionable Memes, Actual Meetups",
  description:
    "IBM User Group Jalandhar — where developers, students & tinkerers build cool stuff together in Punjab. Free food is a recurring plot point.",
  alternates: { canonical: "/" },
};

async function HomeContent() {
  const [
    upcomingEvents,
    pastEvents,
    leadershipMembers,
    legacyOrganisers,
    groups,
    campusForm,
  ] = await Promise.all([
    getPublishedEvents(undefined, "upcoming"),
    getPublishedEvents(undefined, "past"),
    getPublishedLeadership(),
    getFeaturedOrganisers(),
    getLeaderGroups(),
    getApplicationFormByType("campus_lead"),
  ]);

  const fallbackOrganizers: LeadershipMember[] =
    leadershipMembers.length === 0
      ? legacyOrganisers.map((p) => ({
          id: p.id,
          full_name: p.full_name,
          role_category: p.role === "track_lead" ? "track_lead" : "leadership",
          group_id: null,
          track: p.assigned_track,
          display_role:
            p.display_role ||
            (p.role === "admin" ? "Chapter Lead" : "Track Lead"),
          institution: p.institution ?? null,
          tenure: p.tenure,
          bio: p.bio,
          skills: p.skills ?? [],
          avatar_url: p.avatar_url,
          linkedin_url: p.linkedin_url,
          github_url: p.github_url,
          is_published: true,
          sort_order: 0,
        }))
      : [];

  const allLeaders =
    leadershipMembers.length > 0 ? leadershipMembers : fallbackOrganizers;
  const primaryLead = allLeaders[0]?.full_name?.split(" ")[0] ?? "Shashank";

  return (
    <div className="bg-[#FAF8F5]">
      <HangoutBrowser
        upcomingEvents={upcomingEvents}
        pastEvents={pastEvents}
        leaders={allLeaders}
        organizerSummary={`${primaryLead} & friends`}
      />

      <RecapPolaroidStrip pastEvents={pastEvents} />

      <HumansAndPitch
        leaders={allLeaders}
        isCampusOpen={campusForm?.is_open ?? false}
        groupCount={groups.length}
      />
    </div>
  );
}

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
          <div className="h-72 animate-pulse rounded-3xl border border-[#E5DFD5] bg-white" />
        </div>
      }
    >
      <HomeContent />
    </Suspense>
  );
}
