import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CheckCircle,
  Clock,
} from "@phosphor-icons/react/dist/ssr";
import JoinSection from "@/components/landing/JoinSection";
import CampusLeadsDirectory from "@/components/CampusLeadsDirectory";
import {
  getApplicationFormByType,
  getLeaderGroups,
  getPublishedLeadership,
} from "@/lib/data";
import { getCurrentUserWithProfile } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Campus Lead Program",
  description:
    "Apply to lead your own IBM User Group chapter at your university in Punjab. Pitch technical events, host hands-on labs, and let us cover food and refreshment costs for attendees.",
};

const STEPS = [
  {
    index: "01",
    title: "Apply as a Campus Lead",
    description:
      "Step forward as the student point-of-contact representing IBM User Group Jalandhar at your university or college in Punjab.",
  },
  {
    index: "02",
    title: "Pitch Your Event Idea",
    description:
      "Propose the exact workshop, study jam, or tech talk you want to host — tailored to what builders on your campus actually want to learn.",
  },
  {
    index: "03",
    title: "Host With Food Covered",
    description:
      "Once your pitch is greenlit, you lead the on-campus execution while we cover food and refreshment costs for every attendee.",
  },
];

const PERKS = [
  {
    index: "01",
    title: "Attendee Food & Refreshments Covered",
    description:
      "We sponsor the food cost for all attendees at approved campus sessions so you can focus on quality programming rather than hospitality budgets.",
  },
  {
    index: "02",
    title: "Pathway to Lead IBM UG Jalandhar",
    description:
      "Top-performing Campus Leads who consistently ship high-impact events earn the opportunity to step into regional leadership and lead IBM User Group Jalandhar.",
  },
  {
    index: "03",
    title: "Full Ownership of Event Pitches",
    description:
      "Shape your own agenda — from hands-on watsonx labs and Red Hat OpenShift workshops to Qiskit study jams and open-source sprints.",
  },
  {
    index: "04",
    title: "Speaker & Practitioner Network",
    description:
      "Get direct access to regional leads, industry architects, and guest speakers to help co-deliver sessions on your campus.",
  },
  {
    index: "05",
    title: "Workshop Curricula & Playbooks",
    description:
      "Use battle-tested lab guides, slide frameworks, and operational checklists instead of building every session from scratch.",
  },
  {
    index: "06",
    title: "Official Recognition & Community Standing",
    description:
      "Receive verified volunteer leadership recognition, a featured profile across chapter channels, and real-world experience running developer events.",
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
    <div className="flex flex-col justify-between gap-8 rounded-2xl border border-border-hairline bg-surface p-8 md:flex-row md:items-center md:p-12">
      <div className="max-w-2xl">
        <div className="inline-flex items-center gap-2 text-xs font-medium text-ink-muted">
          {isOpen ? (
            <CheckCircle size={16} weight="duotone" className="text-track-oss" />
          ) : (
            <Clock size={16} weight="duotone" className="text-cobalt" />
          )}
          <span className="meta-label text-[10px]">
            Application Status • {isOpen ? "Open" : "Closed"}
          </span>
        </div>
        <h2 className="mt-3 font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
          {isOpen
            ? "Campus Lead applications are open."
            : "We are not accepting applications right now."}
        </h2>
        <p className="mt-2.5 text-sm leading-relaxed text-ink-muted sm:text-base">
          {isOpen
            ? "Sign in with GitHub and submit your Campus Lead application to represent IBM User Group Jalandhar at your college."
            : "Campus Lead onboarding is currently paused while we prepare the upcoming cohort. Join the main chapter or check other open applications."}
        </p>
      </div>

      <div className="flex shrink-0 flex-wrap items-center gap-3">
        <Link
          href="/apply"
          className="inline-flex items-center gap-1.5 rounded-full border border-border-hairline bg-canvas px-5 py-2.5 text-sm font-medium text-ink transition-colors hover:border-border-strong"
        >
          All Applications
        </Link>
        {canApply ? (
          <Link
            href="/apply/campus_lead"
            className="inline-flex items-center gap-1.5 rounded-full bg-cobalt px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-cobalt-hover"
          >
            Apply as Campus Lead
            <ArrowRight size={15} weight="bold" />
          </Link>
        ) : (
          <a
            href="https://community.ibm.com/community/user/home"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full bg-cobalt px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-cobalt-hover"
          >
            Join IBM TechXchange
            <ArrowUpRight size={15} weight="bold" />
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
      {/* Hero Section */}
      <section className="border-b border-border-hairline bg-canvas py-16 md:py-24">
        <div className="mx-auto max-w-7xl px-6 md:px-10">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-muted transition-colors hover:text-ink"
          >
            <ArrowLeft size={15} weight="bold" />
            Back to home
          </Link>

          <div className="mt-10 max-w-3xl">
            {/* Status Pill */}
            <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-border-hairline bg-status-closed-bg px-3.5 py-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-ink-subtle" />
              <span className="meta-label text-[10px] text-status-closed-text">
                Applications Currently Closed
              </span>
              <span className="text-border-strong">•</span>
              <span className="meta-label text-[10px] text-ink-muted">
                Volunteer Community
              </span>
            </div>

            <h1 className="mt-6 font-display text-4xl font-bold leading-[1.08] tracking-tight text-ink sm:text-5xl">
              Lead your own university group.
            </h1>

            <p className="mt-5 text-base leading-relaxed text-ink-muted sm:text-lg">
              Apply to launch and lead an IBM User Group chapter at your
              university. Pitch the technical events you want to host, bring
              builders together, and let us cover the food cost for all
              attendees — with a clear path for top Campus Leads to step into
              regional leadership.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <a
                href="#directory"
                className="inline-flex items-center gap-2 rounded-full border border-border-hairline bg-surface px-6 py-3 text-sm font-medium text-ink transition-all hover:-translate-y-0.5 hover:border-cobalt hover:text-cobalt"
              >
                Browse Campus Leads
                <ArrowRight size={15} weight="bold" />
              </a>
              <a
                href="https://community.ibm.com/community/user/home"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-cobalt px-6 py-3 text-sm font-medium text-white transition-all hover:-translate-y-0.5 hover:bg-cobalt-hover"
              >
                Join Chapter for Cohort Alerts
                <ArrowUpRight size={16} weight="bold" />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 3-Step Hairline Stepper */}
      <section className="border-b border-border-hairline bg-surface py-16 md:py-24">
        <div className="mx-auto max-w-7xl px-6 md:px-10">
          <div className="grid grid-cols-1 divide-y divide-border-hairline md:grid-cols-3 md:divide-x md:divide-y-0">
            {STEPS.map((step) => (
              <div
                key={step.index}
                className="py-8 md:px-8 md:first:pl-0 md:last:pr-0"
              >
                <span className="meta-label text-cobalt">{step.index}</span>
                <h2 className="mt-4 font-display text-xl font-semibold tracking-tight text-ink">
                  {step.title}
                </h2>
                <p className="mt-2.5 text-sm leading-relaxed text-ink-muted">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Volunteer-First Ethos & 6 Perks */}
      <section className="border-b border-border-hairline bg-canvas py-20 md:py-28">
        <div className="mx-auto max-w-7xl px-6 md:px-10">
          <div className="max-w-3xl">
            <span className="meta-label text-cobalt">
              Volunteer-First Ethos
            </span>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
              Built by volunteers, backed by community.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-ink-muted">
              IBM User Group Jalandhar is a strictly volunteer-based community —
              there are no paid stipends or commercial quotas. Instead, we
              invest directly into the student experience: funding attendee food
              at your events, connecting you with practitioners, and opening
              regional leadership seats to standout Campus Leads.
            </p>
            <p className="mt-4 border-l-2 border-cobalt pl-4 text-sm font-medium text-ink">
              Step up to lead the regional chapter. Campus Leads who demonstrate
              consistent ownership and community impact are directly considered
              to lead IBM User Group Jalandhar in upcoming terms.
            </p>
          </div>

          {/* 2x3 Open Grid */}
          <div className="mt-14 grid grid-cols-1 gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {PERKS.map((perk) => (
              <div
                key={perk.index}
                className="border-t border-border-hairline pt-6"
              >
                <span className="meta-label text-ink-subtle">{perk.index}</span>
                <h3 className="mt-3 font-display text-lg font-semibold tracking-tight text-ink">
                  {perk.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                  {perk.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Application Status Block */}
      <section className="border-b border-border-hairline bg-mist py-16 md:py-20">
        <div className="mx-auto max-w-7xl px-6 md:px-10">
          <Suspense
            fallback={
              <div className="h-44 animate-pulse rounded-2xl border border-border-hairline bg-surface" />
            }
          >
            <CampusStatusBanner />
          </Suspense>
        </div>
      </section>

      {/* Merged Campus Leads Directory (Searchable by Group Name) */}
      <section
        id="directory"
        className="border-b border-border-hairline bg-canvas py-20 md:py-24"
      >
        <div className="mx-auto max-w-7xl px-6 md:px-10">
          <div className="max-w-2xl">
            <span className="meta-label text-cobalt">Student Leadership</span>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
              Campus Leads Directory
            </h2>
            <p className="mt-3 text-base leading-relaxed text-ink-muted">
              Student leads organizing workshops, study jams, and builder
              sessions across Punjab. Search by group name or campus below.
            </p>
          </div>

          <Suspense
            fallback={
              <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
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

      <JoinSection />
    </>
  );
}