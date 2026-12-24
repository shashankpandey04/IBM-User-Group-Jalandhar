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
      <div className="mt-8 flex flex-col gap-4 border-y border-[#E8E3D9] py-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href={buildFilterUrl(undefined, activeStatus)}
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
              href={buildFilterUrl(t.id, activeStatus)}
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

        <div className="inline-flex w-fit items-center gap-1 rounded-full border border-[#E5DFD5] bg-white p-1">
          {(["all", "upcoming", "past"] as const).map((st) => {
            const target = st === "all" ? undefined : st;
            const isSelected = activeStatus === target;
            return (
              <Link
                key={st}
                href={buildFilterUrl(activeTrack, target)}
                className={`rounded-full px-3.5 py-1 text-xs font-bold capitalize transition-colors ${
                  isSelected
                    ? "bg-[#1A1918] text-white"
                    : "text-[#5E5A54] hover:text-[#1A1918]"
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
        <div className="mt-10 rounded-3xl border-[1.5px] border-dashed border-[#1A1918]/25 bg-white p-12 text-center">
          <p className="font-display text-xl font-bold text-[#1A1918]">
            No meetups match this filter right now.
          </p>
          <p className="mt-2 text-sm text-[#5E5A54]">
            Reset filters or pitch a session through our Call for Speakers!
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link
              href="/events"
              className="rounded-full border-[1.5px] border-[#1A1918] bg-white px-5 py-2 text-xs font-bold text-[#1A1918] shadow-[2px_2px_0px_#1A1918]"
            >
              Reset filters
            </Link>
            <Link
              href="/apply/cfp"
              className="rounded-full border-[1.5px] border-[#1A1918] bg-[#F05A3E] px-5 py-2 text-xs font-bold text-white shadow-[2px_2px_0px_#1A1918] hover:bg-[#D9482D]"
            >
              Submit a Talk
            </Link>
          </div>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {events.map((event) => (
            <article
              key={event.id}
              className="group flex flex-col justify-between overflow-hidden rounded-2xl border-[1.5px] border-[#E5DFD5] bg-white transition-all hover:-translate-x-0.5 hover:-translate-y-0.5 hover:border-[#1A1918] hover:shadow-[4px_4px_0px_#1A1918]"
            >
              <div>
                <Link
                  href={`/events/${event.slug}`}
                  className="relative block aspect-[16/10] w-full overflow-hidden border-b border-[#E8E3D9] bg-[#FAF8F5]"
                >
                  {event.cover_image_url ? (
                    <Image
                      src={event.cover_image_url}
                      alt={event.title}
                      fill
                      className="object-cover transition-transform duration-300 group-hover:scale-105"
                      sizes="(max-width: 768px) 100vw, 400px"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-[#DCEEFF]">
                      <span className="rounded-full border border-[#1A1918]/15 bg-white px-3 py-1 text-xs font-bold text-[#143B66]">
                        IBM UG Jalandhar
                      </span>
                    </div>
                  )}
                </Link>

                <div className="p-5">
                  <div className="flex items-center justify-between gap-2">
                    <TrackBadge track={event.track} />
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                        event.status === "upcoming"
                          ? "border-[#1A1918]/15 bg-[#D7F0E0] text-[#19472B]"
                          : "border-[#E5DFD5] bg-[#FAF8F5] text-[#5E5A54]"
                      }`}
                    >
                      {event.status}
                    </span>
                  </div>

                  <Link href={`/events/${event.slug}`} className="block">
                    <h2 className="mt-3 font-display text-lg font-bold tracking-tight text-[#1A1918] group-hover:text-[#F05A3E]">
                      {event.title}
                    </h2>
                  </Link>

                  <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-[#5E5A54]">
                    {event.summary}
                  </p>

                  <p className="mt-3 text-[11px] font-bold text-[#F05A3E]">
                    Hosted by{" "}
                    {event.leader_groups?.name || "IBM User Group Jalandhar"}
                  </p>

                  <div className="mt-4 space-y-1.5 border-t border-[#E8E3D9] pt-3.5 text-xs text-[#5E5A54]">
                    <div className="flex items-center gap-2 tabular-nums">
                      <CalendarBlank
                        size={14}
                        weight="duotone"
                        className="shrink-0 text-[#F05A3E]"
                      />
                      <span>{formatEventDate(event.event_date)} IST</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin
                        size={14}
                        weight="duotone"
                        className="shrink-0 text-[#F05A3E]"
                      />
                      <span className="truncate">{event.venue}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-[#E8E3D9] bg-[#FAF8F5] px-5 py-3">
                <Link
                  href={`/events/${event.slug}`}
                  className="text-xs font-semibold text-[#5E5A54] hover:text-[#1A1918]"
                >
                  Details
                </Link>
                {event.status === "upcoming" ? (
                  <a
                    href={event.cuebase_event_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#1A1918] bg-[#F05A3E] px-3.5 py-1 text-xs font-bold text-white transition-colors hover:bg-[#D9482D]"
                  >
                    <Ticket size={13} weight="duotone" />
                    Register on Cuebase
                  </a>
                ) : (
                  <Link
                    href={`/events/${event.slug}`}
                    className="inline-flex items-center gap-1 text-xs font-bold text-[#1A1918] hover:text-[#F05A3E]"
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
    <section className="bg-[#FAF8F5] py-12 md:py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full border-[1.5px] border-[#1A1918] bg-[#FFD866] px-3 py-1 text-xs font-bold text-[#2B2308] -rotate-1 shadow-[2px_2px_0px_#1A1918]">
              Meetups, Labs &amp; Study Jams
            </span>
            <h1 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-[#1A1918] sm:text-5xl">
              Community Events
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-[#5E5A54] sm:text-base">
              Builder hangouts across Jalandhar and Punjab — all tickets and
              check-ins run on Cuebase Events.
            </p>
          </div>

          <a
            href="https://cuebase.netlify.app"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex w-fit shrink-0 items-center gap-2 rounded-full border-[1.5px] border-[#1A1918] bg-white px-4 py-2 text-xs font-bold text-[#1A1918] shadow-[2px_2px_0px_#1A1918] transition-all hover:-translate-x-0.5 hover:-translate-y-0.5 hover:bg-[#FFF0EC]"
          >
            <Ticket size={15} weight="duotone" className="text-[#F05A3E]" />
            Cuebase Events Partner
            <ArrowUpRight size={12} weight="bold" />
          </a>
        </div>

        <Suspense
          fallback={
            <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="h-80 animate-pulse rounded-2xl border border-[#E5DFD5] bg-white"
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
