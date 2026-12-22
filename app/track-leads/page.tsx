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
      <div className="mt-10 flex flex-wrap items-center gap-2 border-y border-border-hairline py-5">
        <Link
          href="/track-leads"
          className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
            !activeTrack
              ? "border-cobalt bg-cobalt text-white"
              : "border-border-hairline bg-surface text-ink-muted hover:text-ink"
          }`}
        >
          All Tracks
        </Link>
        {TRACK_LIST.map((t) => (
          <Link
            key={t.id}
            href={`/track-leads?track=${t.id}`}
            className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
              activeTrack === t.id
                ? "border-cobalt bg-cobalt text-white"
                : "border-border-hairline bg-surface text-ink-muted hover:text-ink"
            }`}
          >
            {t.shortLabel}
          </Link>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="bg-blueprint-dots mt-12 rounded-2xl border border-border-hairline bg-surface p-12 text-center">
          <p className="font-display text-xl font-semibold text-ink">
            No Track Leads listed in this track yet.
          </p>
          <p className="mt-2 text-sm text-ink-muted">
            Interested in mentoring or speaking? Submit a proposal in the CFP.
          </p>
          <Link
            href="/apply/cfp"
            className="mt-6 inline-flex items-center gap-1.5 rounded-full bg-cobalt px-5 py-2.5 text-xs font-medium text-white hover:bg-cobalt-hover"
          >
            Call for Speakers
            <ArrowRight size={13} weight="bold" />
          </Link>
        </div>
      ) : (
        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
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
    <section className="bg-canvas py-16 md:py-24">
      <div className="mx-auto max-w-7xl px-6 md:px-10">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <span className="meta-label text-cobalt">
              Technical Programming
            </span>
            <h1 className="mt-3 font-display text-4xl font-bold tracking-tight text-ink sm:text-5xl">
              Track Leads
            </h1>
            <p className="mt-4 text-base leading-relaxed text-ink-muted">
              Practitioners curating hands-on workshops, code reviews, and
              speaker lineups across our four technical tracks.
            </p>
          </div>

          <Link
            href="/campus#directory"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-border-hairline bg-surface px-5 py-2.5 text-xs font-medium text-ink transition-colors hover:border-cobalt hover:text-cobalt"
          >
            View Campus Leads
            <ArrowRight size={13} weight="bold" />
          </Link>
        </div>

        <Suspense
          fallback={
            <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="h-60 animate-pulse rounded-2xl border border-border-hairline bg-surface"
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
