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
    <div className="flex flex-col justify-between gap-6 rounded-3xl border-[1.5px] border-[#1A1918] bg-[#FFD866] p-6 shadow-[4px_4px_0px_#1A1918] md:flex-row md:items-center md:p-8">
      <div className="max-w-2xl">
        <div className="inline-flex items-center gap-2 rounded-full border border-[#1A1918] bg-white px-3 py-1 text-xs font-bold text-[#1A1918]">
          {isOpen ? (
            <CheckCircle size={15} weight="duotone" className="text-[#19472B]" />
          ) : (
            <Clock size={15} weight="duotone" className="text-[#F05A3E]" />
          )}
          <span>
            Campus Lead Apps · {isOpen ? "Wide Open!" : "Taking a quick nap"}
          </span>
        </div>
        <h3 className="mt-3 font-display text-xl font-extrabold tracking-tight text-[#1A1918] sm:text-2xl">
          {isOpen
            ? "Don't see your university? Start a chapter!"
            : "Campus Lead applications are currently paused."}
        </h3>
        <p className="mt-1.5 text-sm text-[#2B2308]/80">
          {isOpen
            ? "Apply as a Campus Lead to host IBM User Group meetups at your college (we cover attendee food!)."
            : "Check back soon or explore other open applications in the chapter."}
        </p>
      </div>

      <div className="flex shrink-0 flex-wrap items-center gap-2.5">
        <Link
          href="/apply"
          className="inline-flex items-center gap-1.5 rounded-full border-[1.5px] border-[#1A1918] bg-white px-4 py-2 text-xs font-bold text-[#1A1918] transition-all hover:-translate-y-0.5"
        >
          All Forms
        </Link>
        {canApply ? (
          <Link
            href="/apply/campus_lead"
            className="inline-flex items-center gap-1.5 rounded-full border-[1.5px] border-[#1A1918] bg-[#F05A3E] px-5 py-2 text-xs font-bold text-white shadow-[2px_2px_0px_#1A1918] hover:bg-[#D9482D]"
          >
            Apply as Campus Lead
            <ArrowRight size={13} weight="bold" />
          </Link>
        ) : (
          <a
            href="https://community.ibm.com/community/user/home"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full border-[1.5px] border-[#1A1918] bg-[#1A1918] px-5 py-2 text-xs font-bold text-white hover:bg-[#F05A3E]"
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
      <section className="border-b border-[#E8E3D9] bg-[#FAF8F5] py-12 md:py-14">
        <div className="mx-auto flex max-w-6xl flex-col justify-between gap-6 px-4 sm:px-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full border-[1.5px] border-[#1A1918] bg-[#DCEEFF] px-3 py-1 text-xs font-bold text-[#143B66] -rotate-1 shadow-[2px_2px_0px_#1A1918]">
              University Chapters · Punjab
            </span>
            <h1 className="mt-4 font-display text-3xl font-extrabold leading-tight tracking-tight text-[#1A1918] sm:text-5xl">
              Campus Groups &amp; Leads
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-[#5E5A54] sm:text-base">
              Find an active IBM User Group chapter at your university, or pitch
              starting one on your campus.
            </p>
          </div>

          <a
            href="#host-group"
            className="inline-flex w-fit shrink-0 items-center gap-1.5 rounded-full border-[1.5px] border-[#1A1918] bg-[#F05A3E] px-5 py-2.5 text-xs font-bold text-white shadow-[3px_3px_0px_#1A1918] transition-all hover:-translate-x-0.5 hover:-translate-y-0.5 hover:bg-[#D9482D]"
          >
            Start a University Group
            <ArrowRight size={13} weight="bold" />
          </a>
        </div>
      </section>

      {/* Primary Section: Existing Groups & Searchable Campus Leads */}
      <section
        id="directory"
        className="border-b border-[#E8E3D9] bg-[#FAF8F5] py-10 md:py-14"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <Suspense
            fallback={
              <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                {[1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="h-56 animate-pulse rounded-2xl border border-[#E5DFD5] bg-white"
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
        className="bg-[#FAF8F5] py-12 md:py-14"
      >
        <div className="mx-auto max-w-6xl space-y-8 px-4 sm:px-6">
          <div>
            <span className="inline-flex rounded-full border border-[#1A1918]/15 bg-[#D7F0E0] px-3 py-1 text-xs font-bold text-[#19472B]">
              Why Host on Your Campus
            </span>
            <h2 className="mt-3 font-display text-2xl font-extrabold tracking-tight text-[#1A1918] sm:text-3xl">
              Volunteer-first support for student chapters
            </h2>

            <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
              {BENEFITS.map((b) => (
                <div
                  key={b.index}
                  className="rounded-2xl border-[1.5px] border-[#E5DFD5] bg-white p-5 transition-all hover:border-[#1A1918] hover:shadow-[3px_3px_0px_#1A1918]"
                >
                  <span className="inline-flex rounded-full bg-[#FFF0EC] px-2.5 py-0.5 text-xs font-bold text-[#F05A3E]">
                    {b.index}
                  </span>
                  <h3 className="mt-3 font-display text-lg font-bold text-[#1A1918]">
                    {b.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#5E5A54]">
                    {b.description}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <Suspense
            fallback={
              <div className="h-32 animate-pulse rounded-3xl border border-[#E5DFD5] bg-white" />
            }
          >
            <CampusStatusBanner />
          </Suspense>
        </div>
      </section>
    </>
  );
}
