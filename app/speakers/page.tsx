import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowUpRight,
  GithubLogo,
  LinkedinLogo,
  MicrophoneStage,
} from "@phosphor-icons/react/dist/ssr";
import { getPublicSpeakers } from "@/lib/data";
import { TRACK_LIST } from "@/lib/tracks";
import TrackBadge from "@/components/TrackBadge";
import type { TrackId } from "@/lib/types";

export const metadata: Metadata = {
  title: "Speakers Directory",
  description:
    "Meet the engineers, researchers, and community practitioners who speak at IBM User Group Jalandhar.",
};

async function SpeakersDirectory({
  searchParams,
}: {
  searchParams: Promise<{ track?: string }>;
}) {
  const sp = await searchParams;
  const activeTrack = ["ai", "cloud", "quantum", "oss"].includes(sp.track ?? "")
    ? (sp.track as TrackId)
    : undefined;

  const speakers = await getPublicSpeakers(activeTrack);

  return (
    <>
      <div className="mt-8 flex flex-wrap items-center gap-2 border-y border-[#E8E3D9] py-4">
        <Link
          href="/speakers"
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
            href={`/speakers?track=${t.id}`}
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

      {speakers.length === 0 ? (
        <div className="mt-10 rounded-3xl border-[1.5px] border-dashed border-[#1A1918]/25 bg-white p-12 text-center">
          <p className="font-display text-xl font-bold text-[#1A1918]">
            No speakers listed in this track yet.
          </p>
          <p className="mt-2 text-sm text-[#5E5A54]">
            Want to grab the mic and demo something cool in Jalandhar?
          </p>
          <Link
            href="/apply/cfp"
            className="mt-6 inline-flex items-center gap-1.5 rounded-full border-[1.5px] border-[#1A1918] bg-[#F05A3E] px-5 py-2.5 text-xs font-bold text-white shadow-[2px_2px_0px_#1A1918] hover:bg-[#D9482D]"
          >
            <MicrophoneStage size={15} weight="duotone" />
            Apply to Speak (CFP)
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {speakers.map((speaker) => (
            <div
              key={speaker.id}
              className="flex flex-col justify-between rounded-2xl border-[1.5px] border-[#E5DFD5] bg-white p-6 transition-all hover:-translate-x-0.5 hover:-translate-y-0.5 hover:border-[#1A1918] hover:shadow-[4px_4px_0px_#1A1918]"
            >
              <div>
                <div className="flex items-start gap-4">
                  <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-2xl border-[1.5px] border-[#1A1918]/15 bg-[#FAF8F5]">
                    {speaker.photo_url ? (
                      <Image
                        src={speaker.photo_url}
                        alt={speaker.name}
                        fill
                        className="object-cover"
                        sizes="64px"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-[#E8E0FF] font-display text-lg font-bold text-[#382273]">
                        {speaker.name[0]}
                      </div>
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <TrackBadge track={speaker.track} />
                    <h2 className="mt-2 font-display text-lg font-bold text-[#1A1918]">
                      {speaker.name}
                    </h2>
                    <p className="text-xs font-semibold text-[#5E5A54]">
                      {speaker.headline}
                      {speaker.company ? ` · ${speaker.company}` : ""}
                    </p>
                  </div>
                </div>

                {speaker.bio && (
                  <p className="mt-4 line-clamp-3 text-sm leading-relaxed text-[#5E5A54]">
                    {speaker.bio}
                  </p>
                )}
              </div>

              {(speaker.linkedin_url || speaker.github_url) && (
                <div className="mt-5 flex items-center gap-2 border-t border-[#E8E3D9] pt-4">
                  {speaker.linkedin_url && (
                    <a
                      href={speaker.linkedin_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-full border border-[#E5DFD5] bg-[#FAF8F5] px-3 py-1 text-xs font-semibold text-[#1A1918] hover:border-[#1A1918] hover:bg-[#DCEEFF]"
                    >
                      <LinkedinLogo size={13} weight="duotone" />
                      LinkedIn
                      <ArrowUpRight size={11} weight="bold" />
                    </a>
                  )}
                  {speaker.github_url && (
                    <a
                      href={speaker.github_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-full border border-[#E5DFD5] bg-[#FAF8F5] px-3 py-1 text-xs font-semibold text-[#1A1918] hover:border-[#1A1918] hover:bg-[#D7F0E0]"
                    >
                      <GithubLogo size={13} weight="duotone" />
                      GitHub
                      <ArrowUpRight size={11} weight="bold" />
                    </a>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </>
  );
}

export default function SpeakersPage({
  searchParams,
}: {
  searchParams: Promise<{ track?: string }>;
}) {
  return (
    <section className="bg-[#FAF8F5] py-12 md:py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full border-[1.5px] border-[#1A1918] bg-[#E8E0FF] px-3 py-1 text-xs font-bold text-[#382273] -rotate-1 shadow-[2px_2px_0px_#1A1918]">
              Practitioners &amp; Mentors
            </span>
            <h1 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-[#1A1918] sm:text-5xl">
              Speakers Directory
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-[#5E5A54] sm:text-base">
              The engineers, researchers, and builders sharing real demos on our
              stage.
            </p>
          </div>

          <Link
            href="/apply/cfp"
            className="inline-flex w-fit shrink-0 items-center gap-2 rounded-full border-[1.5px] border-[#1A1918] bg-[#F05A3E] px-5 py-2.5 text-xs font-bold text-white shadow-[3px_3px_0px_#1A1918] transition-all hover:-translate-x-0.5 hover:-translate-y-0.5 hover:bg-[#D9482D]"
          >
            <MicrophoneStage size={15} weight="duotone" />
            Propose a Talk (CFP)
          </Link>
        </div>

        <Suspense
          fallback={
            <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="h-56 animate-pulse rounded-2xl border border-[#E5DFD5] bg-white"
                />
              ))}
            </div>
          }
        >
          <SpeakersDirectory searchParams={searchParams} />
        </Suspense>
      </div>
    </section>
  );
}
