import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, Clock } from "lucide-react";

export const metadata: Metadata = {
  title: "Campus Lead Program - IBM User Group Jalandhar",
  description:
    "Apply to become a Campus Lead, pitch technical events for your college, and grow with IBM User Group Jalandhar. Volunteer-driven community with full attendee food support.",
};

const HOW_IT_WORKS = [
  {
    index: "01",
    title: "Apply as a Campus Lead",
    detail:
      "Step forward as the student point-of-contact representing IBM User Group Jalandhar at your university or college in Punjab.",
  },
  {
    index: "02",
    title: "Pitch Your Event Idea",
    detail:
      "Propose the exact workshop, study jam, or tech talk you want to host - tailored to what builders on your campus actually want to learn.",
  },
  {
    index: "03",
    title: "Host With Food Covered",
    detail:
      "Once your pitch is greenlit, you lead the on-campus execution while we cover food and refreshment costs for every attendee.",
  },
];

const VOLUNTEER_BENEFITS = [
  {
    index: "01",
    title: "Attendee Food & Refreshments Covered",
    detail:
      "We sponsor the food cost for all attendees at approved campus sessions so you can focus on quality programming rather than hospitality budgets.",
  },
  {
    index: "02",
    title: "Pathway to Lead IBM UG Jalandhar",
    detail:
      "Top-performing Campus Leads who consistently ship high-impact events earn the opportunity to step into regional leadership and lead IBM User Group Jalandhar.",
  },
  {
    index: "03",
    title: "Full Ownership of Event Pitches",
    detail:
      "Shape your own agenda - from hands-on watsonx labs and Red Hat OpenShift workshops to Qiskit study jams and open-source sprints.",
  },
  {
    index: "04",
    title: "Speaker & Practitioner Network",
    detail:
      "Get direct access to regional leads, industry architects, and guest speakers to help co-deliver sessions on your campus.",
  },
  {
    index: "05",
    title: "Workshop Curricula & Playbooks",
    detail:
      "Use battle-tested lab guides, slide frameworks, and operational checklists instead of building every session from scratch.",
  },
  {
    index: "06",
    title: "Official Recognition & Community Standing",
    detail:
      "Receive verified volunteer leadership recognition, a featured profile across chapter channels, and real-world experience running developer events.",
  },
];

export default function CampusProgramPage() {
  return (
    <div className="bg-[#FBF9F5] text-[#14151A]">
      <section className="relative overflow-hidden pt-10 pb-20 sm:pt-14 sm:pb-28">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-28 left-1/4 h-[540px] w-[540px] rounded-full bg-[radial-gradient(circle,rgba(219,234,254,0.8)_0%,rgba(251,249,245,0)_70%)] blur-2xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-16 right-10 h-[480px] w-[480px] rounded-full bg-[radial-gradient(circle,rgba(254,235,220,0.8)_0%,rgba(251,249,245,0)_70%)] blur-2xl"
        />

        <div className="relative w-full px-6 sm:px-10 lg:px-16 xl:px-24">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-sm text-[#5C5F68] hover:text-[#14151A] transition-colors"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Back to home</span>
            </Link>

            <div className="inline-flex items-center gap-2.5 rounded-full bg-white/90 backdrop-blur px-4 py-1.5 text-xs font-medium text-[#14151A]">
              <span className="h-2 w-2 rounded-full bg-amber-500" />
              <span>Applications Currently Closed</span>
            </div>
          </div>

          <div className="mt-14 sm:mt-20 max-w-4xl">
            <p className="text-xs font-medium uppercase tracking-[0.18em] text-[#2563EB]">
              Campus Lead Program • Volunteer Community
            </p>

            <h1 className="mt-5 text-4xl sm:text-6xl xl:text-[74px] font-medium tracking-[-0.035em] text-[#14151A] leading-[1.04]">
              Lead IBM User Group on{" "}
              <span className="font-serif italic font-normal text-[#2563EB] tracking-normal">
                your campus.
              </span>
            </h1>

            <p className="mt-7 text-base sm:text-xl text-[#5C5F68] max-w-2xl leading-[1.7]">
              Pitch the technical events you want to host at your college, bring
              builders together, and let us cover the food cost for all
              attendees. Built 100% by volunteers - with a clear path for top
              performers to lead IBM UG Jalandhar.
            </p>

            <div className="mt-10 flex flex-wrap items-center gap-4">
              <span
                aria-disabled="true"
                className="inline-flex h-12 items-center gap-2.5 rounded-full bg-[#14151A]/10 px-7 text-sm font-medium text-[#5C5F68] cursor-not-allowed select-none"
              >
                <Clock className="h-4 w-4 text-[#2563EB]" />
                <span>Applications Not Open Yet</span>
              </span>

              <a
                href="https://community.ibm.com"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-12 items-center gap-2.5 rounded-full bg-[#14151A] px-7 text-sm font-medium text-[#FBF9F5] hover:bg-[#2563EB] transition-colors"
              >
                <span>Join Chapter for Cohort Alerts</span>
                <ArrowUpRight className="h-4 w-4" />
              </a>
            </div>
          </div>

          <div className="mt-20 pt-12 border-t border-[#14151A]/10 grid grid-cols-1 md:grid-cols-3 gap-10 lg:gap-16">
            {HOW_IT_WORKS.map((step) => (
              <div key={step.index} className="space-y-2.5">
                <div className="flex items-baseline gap-3">
                  <span className="text-xs font-medium text-[#2563EB]">
                    {step.index}
                  </span>
                  <h2 className="text-lg font-medium text-[#14151A]">
                    {step.title}
                  </h2>
                </div>
                <p className="text-sm sm:text-base text-[#5C5F68] leading-relaxed">
                  {step.detail}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="relative z-10 bg-black text-[#FBF9F5] rounded-[2.5rem] py-20 sm:py-28">
        <div className="w-full px-6 sm:px-10 lg:px-16 xl:px-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 xl:gap-20 items-start">
            <div className="lg:col-span-5 lg:sticky lg:top-28 space-y-6">
              <p className="text-xs font-medium uppercase tracking-[0.18em] text-[#5B8EFF]">
                Volunteer-First Ethos
              </p>

              <h2 className="text-3xl sm:text-5xl font-medium tracking-[-0.03em] text-[#FBF9F5] leading-[1.08]">
                Built by volunteers,{" "}
                <span className="font-serif italic font-normal text-[#5B8EFF] tracking-normal">
                  backed by community.
                </span>
              </h2>

              <p className="text-base text-[#9A9EA8] leading-[1.75]">
                IBM User Group Jalandhar is a strictly volunteer-based
                community - there are no paid stipends or commercial quotas.
                Instead, we invest directly into the student experience:
                funding attendee food at your events, connecting you with
                practitioners, and opening regional leadership seats to
                standout Campus Leads.
              </p>

              <div className="pt-4 border-t border-white/12 space-y-2">
                <p className="font-serif italic text-2xl text-[#FBF9F5]">
                  Step up to lead the regional chapter.
                </p>
                <p className="text-sm text-[#9A9EA8] leading-relaxed">
                  Campus Leads who demonstrate consistent ownership and
                  community impact are directly considered to lead IBM User
                  Group Jalandhar in upcoming terms.
                </p>
              </div>
            </div>

            <div className="lg:col-span-7 divide-y divide-white/12 border-t border-b border-white/12">
              {VOLUNTEER_BENEFITS.map((benefit) => (
                <div key={benefit.index} className="py-7 sm:py-8">
                  <div className="flex items-baseline gap-5 sm:gap-8">
                    <span className="text-xs font-medium tracking-wider text-[#5B8EFF]">
                      {benefit.index}
                    </span>

                    <div>
                      <h3 className="text-xl sm:text-2xl font-medium text-[#FBF9F5]">
                        {benefit.title}
                      </h3>
                      <p className="mt-2 text-sm sm:text-base text-[#B5B9C4] leading-relaxed">
                        {benefit.detail}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 sm:py-24">
        <div className="w-full px-6 sm:px-10 lg:px-16 xl:px-24">
          <div className="rounded-[2rem] bg-gradient-to-br from-[#EDF3FF] via-[#F8F5F0] to-[#FCEEE5] px-8 py-12 sm:px-14 sm:py-16 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div className="max-w-2xl">
              <p className="text-xs font-medium uppercase tracking-[0.18em] text-[#2563EB]">
                Application Status
              </p>
              <h2 className="mt-3 text-2xl sm:text-4xl font-medium tracking-[-0.025em] text-[#14151A]">
                We are not accepting applications right now.
              </h2>
              <p className="mt-3 text-sm sm:text-base text-[#5C5F68] leading-relaxed">
                Campus Lead onboarding and event pitch submissions are currently
                paused while we prepare the upcoming cohort. Join the main
                chapter or connect with our organisers to get notified the
                moment applications open.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3.5 shrink-0">
              <Link
                href="/#team"
                className="inline-flex h-12 items-center gap-2 rounded-full bg-white px-6 text-sm font-medium text-[#14151A] hover:text-[#2563EB] transition-colors"
              >
                <span>Meet Regional Leads</span>
              </Link>

              <a
                href="https://community.ibm.com"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-12 items-center gap-2.5 rounded-full bg-[#14151A] px-7 text-sm font-medium text-[#FBF9F5] hover:bg-[#2563EB] transition-colors"
              >
                <span>Join IBM TechXchange</span>
                <ArrowUpRight className="h-4 w-4" />
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}