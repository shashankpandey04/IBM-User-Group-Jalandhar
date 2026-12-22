import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowUpRight,
  CalendarBlank,
  Code,
  FileText,
  MapPin,
  Ticket,
} from "@phosphor-icons/react/dist/ssr";
import { getEventBySlug } from "@/lib/data";
import TrackBadge from "@/components/TrackBadge";

function formatEventDate(iso: string) {
  return new Intl.DateTimeFormat("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Kolkata",
  }).format(new Date(iso));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const event = await getEventBySlug(slug);
  if (!event) return { title: "Event Not Found" };
  return {
    title: event.title,
    description: event.summary,
  };
}

async function EventDetailContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const event = await getEventBySlug(slug);

  if (!event) {
    notFound();
  }

  const speakers = (event.event_speakers ?? []).filter((es) => es.speakers);

  return (
    <>
      <div className="mt-8 flex flex-wrap items-center gap-3">
        <TrackBadge track={event.track} />
        <span
          className={`meta-label rounded-full px-3 py-1 text-[10px] ${
            event.status === "upcoming"
              ? "bg-cobalt-soft text-cobalt"
              : "bg-status-closed-bg text-status-closed-text"
          }`}
        >
          {event.status}
        </span>
      </div>

      <h1 className="mt-5 font-display text-3xl font-bold leading-tight tracking-tight text-ink sm:text-5xl">
        {event.title}
      </h1>

      <p className="mt-4 text-lg leading-relaxed text-ink-muted">
        {event.summary}
      </p>

      {/* Meta & Primary Cuebase CTA */}
      <div className="mt-8 flex flex-col justify-between gap-6 rounded-2xl border border-border-hairline bg-surface p-6 sm:flex-row sm:items-center">
        <div className="space-y-2 text-sm text-ink-muted">
          <div className="flex flex-wrap items-center gap-2">
            <span className="meta-label text-[10px] text-cobalt">
              Hosted by{" "}
              {event.leader_groups?.name || "IBM User Group Jalandhar"}
            </span>
            {event.leader_groups?.maps_url && (
              <a
                href={event.leader_groups.maps_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-medium text-ink-muted hover:text-cobalt"
              >
                (View Map
                <ArrowUpRight size={11} weight="bold" />)
              </a>
            )}
          </div>
          <div className="flex items-center gap-2.5">
            <CalendarBlank size={16} weight="duotone" className="text-cobalt" />
            <span className="font-medium text-ink">
              {formatEventDate(event.event_date)} IST
            </span>
          </div>
          <div className="flex items-center gap-2.5">
            <MapPin size={16} weight="duotone" className="text-cobalt" />
            <span>
              {event.venue}, {event.city}
            </span>
          </div>
        </div>

        <a
          href={event.cuebase_event_url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-cobalt px-6 py-3 text-sm font-medium text-white transition-all hover:-translate-y-0.5 hover:bg-cobalt-hover"
        >
          <Ticket size={16} weight="duotone" />
          Register on Cuebase
          <ArrowUpRight size={15} weight="bold" />
        </a>
      </div>

      {/* Cover Image */}
      {event.cover_image_url && (
        <div className="relative mt-10 aspect-[16/9] w-full overflow-hidden rounded-2xl border border-border-hairline bg-mist">
          <Image
            src={event.cover_image_url}
            alt={event.title}
            fill
            priority
            className="object-cover"
            sizes="(max-width: 1024px) 100vw, 960px"
          />
        </div>
      )}

      {/* Description */}
      {event.description && (
        <div className="mt-10 rounded-2xl border border-border-hairline bg-surface p-8">
          <span className="meta-label text-cobalt">About This Session</span>
          <div className="mt-4 whitespace-pre-line text-base leading-relaxed text-ink-muted">
            {event.description}
          </div>
        </div>
      )}

      {/* Past Event Resources */}
      {(event.slides_url || event.repo_url) && (
        <div className="mt-8 flex flex-wrap gap-3">
          {event.slides_url && (
            <a
              href={event.slides_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-border-hairline bg-surface px-5 py-2.5 text-sm font-medium text-ink transition-colors hover:border-cobalt/40 hover:text-cobalt"
            >
              <FileText size={16} weight="duotone" className="text-cobalt" />
              Session Slides
              <ArrowUpRight size={13} weight="bold" />
            </a>
          )}
          {event.repo_url && (
            <a
              href={event.repo_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-border-hairline bg-surface px-5 py-2.5 text-sm font-medium text-ink transition-colors hover:border-cobalt/40 hover:text-cobalt"
            >
              <Code size={16} weight="duotone" className="text-cobalt" />
              Workshop Repository
              <ArrowUpRight size={13} weight="bold" />
            </a>
          )}
        </div>
      )}

      {/* Speakers Grid */}
      {speakers.length > 0 && (
        <div className="mt-14">
          <span className="meta-label text-cobalt">Lineup</span>
          <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-ink">
            Speakers &amp; Mentors
          </h2>

          <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
            {speakers.map((item) => {
              const sp = item.speakers!;
              return (
                <div
                  key={sp.id}
                  className="flex gap-4 rounded-2xl border border-border-hairline bg-surface p-6"
                >
                  <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-border-hairline bg-mist">
                    {sp.photo_url ? (
                      <Image
                        src={sp.photo_url}
                        alt={sp.name}
                        fill
                        className="object-cover"
                        sizes="64px"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center font-display text-lg font-bold text-ink-muted">
                        {sp.name[0]}
                      </div>
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <h3 className="font-display text-lg font-bold text-ink">
                      {sp.name}
                    </h3>
                    <p className="text-xs font-medium text-cobalt">
                      {sp.headline}
                      {sp.company ? ` • ${sp.company}` : ""}
                    </p>
                    {item.session_title && (
                      <p className="mt-2 text-sm font-medium text-ink">
                        “{item.session_title}”
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </>
  );
}

export default function EventDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <article className="bg-canvas py-16 md:py-24">
      <div className="mx-auto max-w-5xl px-6 md:px-10">
        <Link
          href="/events"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-muted transition-colors hover:text-ink"
        >
          <ArrowLeft size={15} weight="bold" />
          All events
        </Link>

        <Suspense
          fallback={
            <div className="mt-8 h-96 animate-pulse rounded-2xl border border-border-hairline bg-surface" />
          }
        >
          <EventDetailContent params={params} />
        </Suspense>
      </div>
    </article>
  );
}
