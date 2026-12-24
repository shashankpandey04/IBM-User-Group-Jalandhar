import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "@phosphor-icons/react/dist/ssr";
import { getPublishedLeadership } from "@/lib/data";
import { TRACK_LIST } from "@/lib/tracks";
import LeaderCard from "@/components/LeaderCard";
import type { TrackId } from "@/lib/types";

export const metadata: Metadata = {
  title: "Track Leads",
  description:
    "Meet the technical Track Leads guiding watsonx & Applied AI, Hybrid Cloud & OpenShift, Quantum & Qiskit, and Open Source at IBM User Group Jalandhar.",
};

async function TrackLeadsContent({
  searchParams,
}: {
  searchParams: Promise<{ track?: string }>;
}) {
  const sp = await searchParams;
  const activeTrack = ["ai", "cloud", "quantum", "oss"].includes(sp.track ?? "")
    ? (sp.track as TrackId)
    : undefined;

  const leads = await getPublishedLeadership("track_lead");
  const filtered = activeTrack
    ? leads.filter((l) => l.track === activeTrack)
    : leads;

  return (
    <>
      <div className="mt-8 flex flex-wrap items-center gap-2 border-y border-[#E8E3D9] py-4">
        <Link
          href="/track-leads"
          className={`rounded-full border-[1.5px] px-4 py-1.5 text-xs font-bold transition-all ${
            !activeTrack
              ? "border-[#1A1918] bg-[#FFD866] text-[#2B2308] shadow-[2px_2px_0px_#1A1918]"
              : "border-[#E5DFD5] bg-white text-[#5E5A54] hover:border-[#1A1918] hover:text-[#1A1918]"
          }`}
        >
          All Tracks
        </Link>
        {TRACK_LIST.map((t) => (
          <Link
            key={t.id}
            href={`/track-leads?track=${t.id}`}
            className={`rounded-full border-[1.5px] px-4 py-1.5 text-xs font-bold transition-all ${
              activeTrack === t.id
                ? "border-[#1A1918] bg-[#F05A3E] text-white shadow-[2px_2px_0px_#1A1918]"
                : "border-[#E5DFD5] bg-white text-[#5E5A54] hover:border-[#1A1918] hover:text-[#1A1918]"
            }`}
          >
            {t.shortLabel}
          </Link>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="mt-10 rounded-3xl border-[1.5px] border-dashed border-[#1A1918]/25 bg-white p-12 text-center">
          <p className="font-display text-xl font-bold text-[#1A1918]">
            No Track Leads listed in this track yet.
          </p>
          <p className="mt-2 text-sm text-[#5E5A54]">
            Interested in mentoring or speaking? Pitch a session in the CFP!
          </p>
          <Link
            href="/apply/cfp"
            className="mt-6 inline-flex items-center gap-1.5 rounded-full border-[1.5px] border-[#1A1918] bg-[#F05A3E] px-5 py-2.5 text-xs font-bold text-white shadow-[2px_2px_0px_#1A1918] hover:bg-[#D9482D]"
          >
            Call for Speakers
            <ArrowRight size={13} weight="bold" />
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((lead) => (
            <LeaderCard key={lead.id} member={lead} />
          ))}
        </div>
      )}
    </>
  );
}

export default function TrackLeadsPage({
  searchParams,
}: {
  searchParams: Promise<{ track?: string }>;
}) {
  return (
    <section className="bg-[#FAF8F5] py-12 md:py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full border-[1.5px] border-[#1A1918] bg-[#D7F0E0] px-3 py-1 text-xs font-bold text-[#19472B] -rotate-1 shadow-[2px_2px_0px_#1A1918]">
              Technical Programming
            </span>
            <h1 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-[#1A1918] sm:text-5xl">
              Track Leads
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-[#5E5A54] sm:text-base">
              The folks curating hands-on workshops, code reviews, and speaker
              lineups across our four tracks.
            </p>
          </div>

          <Link
            href="/campus#directory"
            className="inline-flex w-fit shrink-0 items-center gap-1.5 rounded-full border-[1.5px] border-[#1A1918] bg-white px-5 py-2.5 text-xs font-bold text-[#1A1918] shadow-[2px_2px_0px_#1A1918] transition-all hover:-translate-x-0.5 hover:-translate-y-0.5 hover:bg-[#FFD866]"
          >
            View Campus Leads
            <ArrowRight size={13} weight="bold" />
          </Link>
        </div>

        <Suspense
          fallback={
            <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="h-60 animate-pulse rounded-2xl border border-[#E5DFD5] bg-white"
                />
              ))}
            </div>
          }
        >
          <TrackLeadsContent searchParams={searchParams} />
        </Suspense>
      </div>
    </section>
  );
}
