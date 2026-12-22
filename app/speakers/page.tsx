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
      <div className="mt-10 flex flex-wrap items-center gap-2 border-y border-border-hairline py-5">
        <Link
          href="/speakers"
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
            href={`/speakers?track=${t.id}`}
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

      {speakers.length === 0 ? (
        <div className="bg-blueprint-dots mt-12 rounded-2xl border border-border-hairline bg-surface p-12 text-center">
          <p className="font-display text-xl font-semibold text-ink">
            No speakers listed in this track yet.
          </p>
          <p className="mt-2 text-sm text-ink-muted">
            Interested in sharing your engineering experience in Jalandhar?
          </p>
          <Link
            href="/apply/cfp"
            className="mt-6 inline-flex items-center gap-1.5 rounded-full bg-cobalt px-5 py-2.5 text-xs font-medium text-white hover:bg-cobalt-hover"
          >
            <MicrophoneStage size={15} weight="duotone" />
            Apply to Speak (CFP)
          </Link>
        </div>
      ) : (
        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {speakers.map((speaker) => (
            <div
              key={speaker.id}
              className="flex flex-col justify-between rounded-2xl border border-border-hairline bg-surface p-6"
            >
              <div>
                <div className="flex items-start gap-4">
                  <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-border-hairline bg-mist">
                    {speaker.photo_url ? (
                      <Image
                        src={speaker.photo_url}
                        alt={speaker.name}
                        fill
                        className="object-cover"
                        sizes="64px"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center font-display text-lg font-bold text-ink-muted">
                        {speaker.name[0]}
                      </div>
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <TrackBadge track={speaker.track} />
                    <h2 className="mt-2 font-display text-lg font-bold text-ink">
                      {speaker.name}
                    </h2>
                    <p className="text-xs font-medium text-ink-muted">
                      {speaker.headline}
                      {speaker.company ? ` • ${speaker.company}` : ""}
                    </p>
                  </div>
                </div>

                {speaker.bio && (
                  <p className="mt-4 line-clamp-3 text-sm leading-relaxed text-ink-muted">
                    {speaker.bio}
                  </p>
                )}
              </div>

              {(speaker.linkedin_url || speaker.github_url) && (
                <div className="mt-5 flex items-center gap-2 border-t border-border-hairline pt-4">
                  {speaker.linkedin_url && (
                    <a
                      href={speaker.linkedin_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-full border border-border-hairline bg-canvas px-3 py-1 text-xs font-medium text-ink hover:border-cobalt/40 hover:text-cobalt"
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
                      className="inline-flex items-center gap-1 rounded-full border border-border-hairline bg-canvas px-3 py-1 text-xs font-medium text-ink hover:border-ink/40"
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
    <section className="bg-canvas py-16 md:py-24">
      <div className="mx-auto max-w-7xl px-6 md:px-10">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <span className="meta-label text-cobalt">
              Practitioners &amp; Mentors
            </span>
            <h1 className="mt-3 font-display text-4xl font-bold tracking-tight text-ink sm:text-5xl">
              Speakers Directory
            </h1>
            <p className="mt-4 text-base leading-relaxed text-ink-muted">
              Engineers, researchers, and builders sharing real-world systems
              with the Jalandhar developer community.
            </p>
          </div>

          <Link
            href="/apply/cfp"
            className="inline-flex shrink-0 items-center gap-2 rounded-full bg-cobalt px-5 py-2.5 text-xs font-medium text-white transition-colors hover:bg-cobalt-hover"
          >
            <MicrophoneStage size={15} weight="duotone" />
            Propose a Talk (CFP)
          </Link>
        </div>

        <Suspense
          fallback={
            <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="h-56 animate-pulse rounded-2xl border border-border-hairline bg-surface"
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
