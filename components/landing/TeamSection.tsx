import Link from "next/link";
import { ArrowRight, MapPin } from "@phosphor-icons/react/dist/ssr";
import AnimatedContent from "@/components/AnimatedContent";
import LeaderCard from "@/components/LeaderCard";
import { getFeaturedOrganisers, getPublishedLeadership } from "@/lib/data";
import type { LeadershipMember } from "@/lib/types";

export default async function TeamSection() {
  const [members, legacyOrganisers] = await Promise.all([
    getPublishedLeadership(),
    getFeaturedOrganisers(),
  ]);

  const fallbackMembers: LeadershipMember[] =
    members.length === 0
      ? legacyOrganisers.map((p) => ({
          id: p.id,
          full_name: p.full_name,
          role_category: p.role === "track_lead" ? "track_lead" : "leadership",
          group_id: null,
          track: p.assigned_track,
          display_role:
            p.display_role ||
            (p.role === "admin" ? "Chapter Lead" : "Track Lead"),
          institution: null,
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

  const all = members.length > 0 ? members : fallbackMembers;
  const coreTeam = all.filter((m) => m.role_category === "leadership");
  const trackLeads = all.filter((m) => m.role_category === "track_lead");
  const campusLeads = all.filter((m) => m.role_category === "campus_lead");

  return (
    <section
      id="organisers"
      className="border-b border-border-hairline bg-canvas py-20 md:py-28"
    >
      <div className="mx-auto max-w-7xl px-6 md:px-10">
        <AnimatedContent distance={24} direction="vertical" duration={0.6}>
          <div className="flex flex-col justify-between gap-4 pb-12 md:flex-row md:items-end">
            <div>
              <span className="meta-label text-cobalt">
                People Behind the Chapter
              </span>
              <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
                Leadership, Track Leads &amp; Campus Leads
              </h2>
            </div>
            <p className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted">
              <MapPin size={14} weight="duotone" className="text-cobalt" />
              Jalandhar Region • Practitioner-Led Chapter
            </p>
          </div>
        </AnimatedContent>

        {all.length === 0 ? (
          <div className="rounded-2xl border border-border-hairline bg-surface p-8 text-sm text-ink-muted">
            Leadership team members added in the Admin Console will appear here
            grouped by category.
          </div>
        ) : (
          <div className="space-y-16">
            {/* Core Leadership Team */}
            {coreTeam.length > 0 && (
              <div>
                <div className="mb-6 flex items-center justify-between border-b border-border-hairline pb-3">
                  <span className="meta-label text-ink">
                    01 / Core Leadership Team ({coreTeam.length})
                  </span>
                </div>
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                  {coreTeam.map((member) => (
                    <LeaderCard key={member.id} member={member} />
                  ))}
                </div>
              </div>
            )}

            {/* Track Leads */}
            {trackLeads.length > 0 && (
              <div>
                <div className="mb-6 flex items-center justify-between border-b border-border-hairline pb-3">
                  <span className="meta-label text-ink">
                    02 / Track Leads ({trackLeads.length})
                  </span>
                  <Link
                    href="/track-leads"
                    className="inline-flex items-center gap-1 text-xs font-medium text-cobalt hover:underline"
                  >
                    All Track Leads
                    <ArrowRight size={12} weight="bold" />
                  </Link>
                </div>
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {trackLeads.map((member) => (
                    <LeaderCard key={member.id} member={member} compact />
                  ))}
                </div>
              </div>
            )}

            {/* Campus Leads */}
            {campusLeads.length > 0 && (
              <div>
                <div className="mb-6 flex items-center justify-between border-b border-border-hairline pb-3">
                  <span className="meta-label text-ink">
                    03 / Campus Leads ({campusLeads.length})
                  </span>
                  <Link
                    href="/campus#directory"
                    className="inline-flex items-center gap-1 text-xs font-medium text-cobalt hover:underline"
                  >
                    Search Campus Leads by Group
                    <ArrowRight size={12} weight="bold" />
                  </Link>
                </div>
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {campusLeads.slice(0, 6).map((member) => (
                    <LeaderCard key={member.id} member={member} compact />
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
