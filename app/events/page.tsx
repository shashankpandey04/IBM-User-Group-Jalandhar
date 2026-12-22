import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowUpRight,
  CalendarBlank,
  MapPin,
  Ticket,
} from "@phosphor-icons/react/dist/ssr";
import { getPublishedEvents } from "@/lib/data";
import { TRACK_LIST } from "@/lib/tracks";
import TrackBadge from "@/components/TrackBadge";
import type { EventStatus, TrackId } from "@/lib/types";

export const metadata: Metadata = {
  title: "Events & Workshops",
  description:
    "Explore upcoming and past meetups, hands-on labs, and workshops hosted by IBM User Group Jalandhar. Registration powered by Cuebase Events.",
};

function formatEventDate(iso: string) {
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Kolkata",
  }).format(new Date(iso));
}

function buildFilterUrl(track?: string, status?: string) {
  const params = new URLSearchParams();
  if (track) params.set("track", track);
  if (status) params.set("status", status);
  const qs = params.toString();
  return qs ? `/events?${qs}` : "/events";
}

async function EventsList({
  searchParams,
}: {
  searchParams: Promise<{ track?: string; status?: string }>;
}) {
  const sp = await searchParams;
  const activeTrack = ["ai", "cloud", "quantum", "oss"].includes(sp.track ?? "")
    ? (sp.track as TrackId)
    : undefined;
  const activeStatus = ["upcoming", "past"].includes(sp.status ?? "")
    ? (sp.status as EventStatus)
    : undefined;

  const events = await getPublishedEvents(activeTrack, activeStatus);

  return (
    <>
      {/* Filter Bar */}
      <div className="mt-10 flex flex-col gap-4 border-y border-border-hairline py-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href={buildFilterUrl(undefined, activeStatus)}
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
              href={buildFilterUrl(t.id, activeStatus)}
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

        <div className="flex items-center gap-2">
          {(["all", "upcoming", "past"] as const).map((st) => {
            const target = st === "all" ? undefined : st;
            const isSelected = activeStatus === target;
            return (
              <Link
                key={st}
                href={buildFilterUrl(activeTrack, target)}
                className={`rounded-full border px-3.5 py-1.5 text-xs font-medium capitalize transition-colors ${
                  isSelected
                    ? "border-ink bg-ink text-white"
                    : "border-border-hairline bg-surface text-ink-muted hover:text-ink"
                }`}
              >
                {st}
              </Link>
            );
          })}
        </div>
      </div>

      {/* Events Grid */}
      {events.length === 0 ? (
        <div className="bg-blueprint-dots mt-12 rounded-2xl border border-border-hairline bg-surface p-12 text-center">
          <p className="font-display text-xl font-semibold text-ink">
            No events match this filter yet.
          </p>
          <p className="mt-2 text-sm text-ink-muted">
            Check back soon or propose a session through our Call for Speakers.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link
              href="/events"
              className="rounded-full border border-border-hairline bg-canvas px-5 py-2 text-xs font-medium text-ink hover:border-border-strong"
            >
              Reset filters
            </Link>
            <Link
              href="/apply/cfp"
              className="rounded-full bg-cobalt px-5 py-2 text-xs font-medium text-white hover:bg-cobalt-hover"
            >
              Submit a Talk
            </Link>
          </div>
        </div>
      ) : (
        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {events.map((event) => (
            <article
              key={event.id}
              className="flex flex-col justify-between overflow-hidden rounded-2xl border border-border-hairline bg-surface transition-colors hover:border-border-strong"
            >
              <div>
                <Link
                  href={`/events/${event.slug}`}
                  className="relative block aspect-[16/9] w-full overflow-hidden border-b border-border-hairline bg-mist"
                >
                  {event.cover_image_url ? (
                    <Image
                      src={event.cover_image_url}
                      alt={event.title}
                      fill
                      className="object-cover"
                      sizes="(max-width: 768px) 100vw, 400px"
                    />
                  ) : (
                    <div className="bg-blueprint-dots flex h-full w-full items-center justify-center">
                      <span className="meta-label text-ink-subtle">
                        IBM UG Jalandhar
                      </span>
                    </div>
                  )}
                </Link>

                <div className="p-6">
                  <div className="flex items-center justify-between gap-2">
                    <TrackBadge track={event.track} />
                    <span
                      className={`meta-label rounded-full px-2.5 py-0.5 text-[10px] ${
                        event.status === "upcoming"
                          ? "bg-cobalt-soft text-cobalt"
                          : "bg-status-closed-bg text-status-closed-text"
                      }`}
                    >
                      {event.status}
                    </span>
                  </div>

                  <Link href={`/events/${event.slug}`} className="group block">
                    <h2 className="mt-4 font-display text-xl font-bold tracking-tight text-ink group-hover:text-cobalt">
                      {event.title}
                    </h2>
                  </Link>

                  <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-ink-muted">
                    {event.summary}
                  </p>

                  <p className="meta-label mt-3 text-[10px] text-cobalt">
                    Hosted by{" "}
                    {event.leader_groups?.name || "IBM User Group Jalandhar"}
                  </p>

                  <div className="mt-5 space-y-2 border-t border-border-hairline pt-4 text-xs text-ink-muted">
                    <div className="flex items-center gap-2">
                      <CalendarBlank
                        size={14}
                        weight="duotone"
                        className="shrink-0 text-cobalt"
                      />
                      <span>{formatEventDate(event.event_date)} IST</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin
                        size={14}
                        weight="duotone"
                        className="shrink-0 text-cobalt"
                      />
                      <span className="truncate">{event.venue}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-border-hairline bg-canvas px-6 py-3.5">
                <Link
                  href={`/events/${event.slug}`}
                  className="text-xs font-medium text-ink-muted hover:text-ink"
                >
                  Details
                </Link>
                {event.status === "upcoming" ? (
                  <a
                    href={event.cuebase_event_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-cobalt hover:text-cobalt-hover"
                  >
                    <Ticket size={14} weight="duotone" />
                    Register on Cuebase
                    <ArrowUpRight size={12} weight="bold" />
                  </a>
                ) : (
                  <Link
                    href={`/events/${event.slug}`}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-ink hover:text-cobalt"
                  >
                    Resources &amp; Recap
                    <ArrowUpRight size={12} weight="bold" />
                  </Link>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </>
  );
}

export default function EventsPage({
  searchParams,
}: {
  searchParams: Promise<{ track?: string; status?: string }>;
}) {
  return (
    <section className="bg-canvas py-16 md:py-24">
      <div className="mx-auto max-w-7xl px-6 md:px-10">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <span className="meta-label text-cobalt">
              Meetups, Labs &amp; Study Jams
            </span>
            <h1 className="mt-3 font-display text-4xl font-bold tracking-tight text-ink sm:text-5xl">
              Community Events
            </h1>
            <p className="mt-4 text-base leading-relaxed text-ink-muted">
              Practitioner-led sessions across Jalandhar and Punjab. All
              registrations, ticketing, and check-ins are handled via our
              exclusive event partner, Cuebase Events.
            </p>
          </div>

          <a
            href="https://cuebase.netlify.app"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center gap-2 rounded-full border border-border-hairline bg-surface px-4 py-2 text-xs font-medium text-ink transition-colors hover:border-cobalt/40 hover:text-cobalt"
          >
            <Ticket size={15} weight="duotone" className="text-cobalt" />
            Cuebase Events Partner
            <ArrowUpRight size={12} weight="bold" />
          </a>
        </div>

        <Suspense
          fallback={
            <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="h-80 animate-pulse rounded-2xl border border-border-hairline bg-surface"
                />
              ))}
            </div>
          }
        >
          <EventsList searchParams={searchParams} />
        </Suspense>
      </div>
    </section>
  );
}
