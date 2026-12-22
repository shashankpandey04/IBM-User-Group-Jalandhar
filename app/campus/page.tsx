import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle,
  Clock,
} from "@phosphor-icons/react/dist/ssr";
import CampusLeadsDirectory from "@/components/CampusLeadsDirectory";
import {
  getApplicationFormByType,
  getLeaderGroups,
  getPublishedLeadership,
} from "@/lib/data";
import { getCurrentUserWithProfile } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Campus Chapters & Groups",
  description:
    "Explore active IBM User Group university chapters across Punjab, search campus leads by group, or apply to host and lead a group at your campus.",
};

const BENEFITS = [
  {
    index: "01",
    title: "Attendee Food Covered",
    description:
      "We sponsor refreshments for approved campus sessions so you can focus on quality programming.",
  },
  {
    index: "02",
    title: "Own Your Campus Agenda",
    description:
      "Host hands-on watsonx, OpenShift, Qiskit, or open-source workshops tailored to your peers.",
  },
  {
    index: "03",
    title: "Path to Regional Leadership",
    description:
      "Standout Campus Leads are considered for regional leadership seats at IBM UG Jalandhar.",
  },
];

async function CampusStatusBanner() {
  const [form, session] = await Promise.all([
    getApplicationFormByType("campus_lead"),
    getCurrentUserWithProfile(),
  ]);

  const isOpen = form?.is_open ?? false;
  const allowedRoles = form?.allowed_roles ?? ["member", "admin"];
  const userRole = session?.profile.role ?? null;
  const canApply = isOpen && (!userRole || allowedRoles.includes(userRole));

  return (
    <div className="flex flex-col justify-between gap-6 rounded-2xl border border-border-hairline bg-surface p-6 md:flex-row md:items-center md:p-8">
      <div className="max-w-2xl">
        <div className="inline-flex items-center gap-2 text-xs font-medium text-ink-muted">
          {isOpen ? (
            <CheckCircle size={15} weight="duotone" className="text-track-oss" />
          ) : (
            <Clock size={15} weight="duotone" className="text-cobalt" />
          )}
          <span className="meta-label text-[10px]">
            Campus Lead Applications • {isOpen ? "Open" : "Closed"}
          </span>
        </div>
        <h3 className="mt-2 font-display text-xl font-bold tracking-tight text-ink sm:text-2xl">
          {isOpen
            ? "Don't see your university? Start a group."
            : "Campus Lead applications are currently paused."}
        </h3>
        <p className="mt-1.5 text-sm text-ink-muted">
          {isOpen
            ? "Apply as a volunteer Campus Lead to launch an IBM User Group chapter at your college."
            : "Check back soon or explore other open applications in the chapter."}
        </p>
      </div>

      <div className="flex shrink-0 flex-wrap items-center gap-2.5">
        <Link
          href="/apply"
          className="inline-flex items-center gap-1.5 rounded-full border border-border-hairline bg-canvas px-4 py-2 text-xs font-medium text-ink hover:border-border-strong"
        >
          All Forms
        </Link>
        {canApply ? (
          <Link
            href="/apply/campus_lead"
            className="inline-flex items-center gap-1.5 rounded-full bg-cobalt px-5 py-2 text-xs font-medium text-white hover:bg-cobalt-hover"
          >
            Apply as Campus Lead
            <ArrowRight size={13} weight="bold" />
          </Link>
        ) : (
          <a
            href="https://community.ibm.com/community/user/home"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full bg-cobalt px-5 py-2 text-xs font-medium text-white hover:bg-cobalt-hover"
          >
            Join IBM TechXchange
            <ArrowUpRight size={13} weight="bold" />
          </a>
        )}
      </div>
    </div>
  );
}

async function CampusLeadsSection() {
  const [members, groups] = await Promise.all([
    getPublishedLeadership("campus_lead"),
    getLeaderGroups(),
  ]);

  return <CampusLeadsDirectory members={members} groups={groups} />;
}

export default function CampusPage() {
  return (
    <>
      {/* Compact Hero focused on existing Campus Groups */}
      <section className="border-b border-border-hairline bg-canvas py-12 md:py-16">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-6 px-6 md:flex-row md:items-end md:px-10">
          <div className="max-w-2xl">
            <span className="meta-label text-cobalt">
              University Chapters • Punjab
            </span>
            <h1 className="mt-3 font-display text-3xl font-bold leading-tight tracking-tight text-ink sm:text-5xl">
              Campus Groups &amp; Leads
            </h1>
            <p className="mt-3 text-base leading-relaxed text-ink-muted">
              Find an active IBM User Group chapter at your university, connect
              with local Campus Leads, or apply to start a new group on your
              campus.
            </p>
          </div>

          <a
            href="#host-group"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-border-hairline bg-surface px-5 py-2.5 text-xs font-medium text-ink transition-colors hover:border-cobalt hover:text-cobalt"
          >
            Start a University Group
            <ArrowRight size={13} weight="bold" />
          </a>
        </div>
      </section>

      {/* Primary Section: Existing Groups & Searchable Campus Leads */}
      <section
        id="directory"
        className="border-b border-border-hairline bg-mist py-12 md:py-16"
      >
        <div className="mx-auto max-w-7xl px-6 md:px-10">
          <Suspense
            fallback={
              <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                {[1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="h-56 animate-pulse rounded-2xl border border-border-hairline bg-surface"
                  />
                ))}
              </div>
            }
          >
            <CampusLeadsSection />
          </Suspense>
        </div>
      </section>

      {/* Compact Benefits & Application Status */}
      <section
        id="host-group"
        className="border-b border-border-hairline bg-canvas py-12 md:py-16"
      >
        <div className="mx-auto max-w-7xl space-y-10 px-6 md:px-10">
          <div>
            <span className="meta-label text-cobalt">
              Why Host on Your Campus
            </span>
            <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
              Volunteer-first support for student chapters
            </h2>

            <div className="mt-8 grid grid-cols-1 divide-y divide-border-hairline border-y border-border-hairline md:grid-cols-3 md:divide-x md:divide-y-0">
              {BENEFITS.map((b) => (
                <div
                  key={b.index}
                  className="py-6 md:px-6 md:first:pl-0 md:last:pr-0"
                >
                  <span className="meta-label text-cobalt">{b.index}</span>
                  <h3 className="mt-2.5 font-display text-lg font-semibold text-ink">
                    {b.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-ink-muted">
                    {b.description}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <Suspense
            fallback={
              <div className="h-32 animate-pulse rounded-2xl border border-border-hairline bg-surface" />
            }
          >
            <CampusStatusBanner />
          </Suspense>
        </div>
      </section>
    </>
  );
}
