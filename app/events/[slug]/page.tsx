import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowUpRight,
  CalendarBlank,
  CheckCircle,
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

function getInitials(name: string) {
  return name
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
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
  const hostName = event.leader_groups?.name || "IBM User Group Jalandhar";

  return (
    <>
      {/* Top Warm White Header Band */}
      <section className="border-b border-[#E8E3D9] bg-white py-8">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <Link
            href="/events"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5E5A54] transition-colors hover:text-[#1A1918]"
          >
            <ArrowLeft size={14} weight="bold" />
            All events
          </Link>

          <div className="mt-4 flex flex-wrap items-center gap-2.5">
            <TrackBadge track={event.track} />
            <span
              className={`rounded-full px-3 py-0.5 font-mono text-[10px] font-semibold uppercase ${
                event.status === "upcoming"
                  ? "bg-[#FFF0EC] text-[#F05A3E]"
                  : "bg-[#FAF8F5] text-[#5E5A54]"
              }`}
            >
              {event.status}
            </span>
          </div>

          <h1 className="mt-3 font-display text-3xl font-extrabold leading-tight tracking-tight text-[#1A1918] sm:text-4xl">
            {event.title}
          </h1>

          {/* Host Badge + Speaker Avatars */}
          <div className="mt-4 flex flex-wrap items-center gap-4">
            <div className="inline-flex items-center gap-2 rounded-full bg-[#FAF8F5] px-3.5 py-1.5 text-xs text-[#5E5A54]">
              <span>Hosted by</span>
              {event.leader_groups?.slug ? (
                <Link
                  href={`/campus/${event.leader_groups.slug}`}
                  className="font-bold text-[#1A1918] hover:text-[#F05A3E]"
                >
                  {hostName}
                </Link>
              ) : (
                <strong className="font-bold text-[#1A1918]">{hostName}</strong>
              )}
            </div>

            {speakers.length > 0 && (
              <div className="flex items-center gap-2">
                <div className="flex -space-x-2">
                  {speakers.slice(0, 4).map((item) => {
                    const sp = item.speakers!;
                    return (
                      <div
                        key={sp.id}
                        title={sp.name}
                        className="relative flex h-7 w-7 items-center justify-center overflow-hidden rounded-full border-2 border-white bg-[#FAF8F5] text-[10px] font-bold text-[#5E5A54]"
                      >
                        {sp.photo_url ? (
                          <Image
                            src={sp.photo_url}
                            alt={sp.name}
                            fill
                            className="object-cover"
                            sizes="28px"
                          />
                        ) : (
                          getInitials(sp.name)
                        )}
                      </div>
                    );
                  })}
                </div>
                <span className="text-xs font-medium text-[#5E5A54]">
                  {speakers.map((s) => s.speakers!.name).join(", ")}
                </span>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Main Two-Column Body */}
      <section className="bg-[#FAF8F5] py-8">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
            {/* Left 8 Columns */}
            <div className="space-y-6 lg:col-span-8">
              {event.cover_image_url && (
                <div className="relative aspect-[16/9] w-full overflow-hidden rounded-3xl border border-[#E8E3D9] bg-white">
                  <Image
                    src={event.cover_image_url}
                    alt={event.title}
                    fill
                    priority
                    className="object-cover"
                    sizes="(max-width: 1024px) 100vw, 720px"
                  />
                </div>
              )}

              <div className="rounded-3xl border border-[#E8E3D9] bg-white p-6 shadow-[0_1px_6px_rgba(26,25,24,0.03)]">
                <h2 className="font-display text-lg font-bold text-[#1A1918]">
                  What we&apos;ll do
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-[#5E5A54] sm:text-base">
                  {event.summary}
                </p>
                {event.description && (
                  <div className="mt-4 whitespace-pre-line border-t border-[#E8E3D9] pt-4 text-sm leading-relaxed text-[#5E5A54]">
                    {event.description}
                  </div>
                )}
              </div>

              {(event.slides_url || event.repo_url) && (
                <div className="flex flex-wrap gap-3">
                  {event.slides_url && (
                    <a
                      href={event.slides_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-full border border-[#E8E3D9] bg-white px-4 py-2 text-xs font-semibold text-[#1A1918] transition-colors hover:border-[#F05A3E] hover:text-[#F05A3E]"
                    >
                      <FileText
                        size={15}
                        weight="duotone"
                        className="text-[#F05A3E]"
                      />
                      Session Slides
                      <ArrowUpRight size={12} weight="bold" />
                    </a>
                  )}
                  {event.repo_url && (
                    <a
                      href={event.repo_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-full border border-[#E8E3D9] bg-white px-4 py-2 text-xs font-semibold text-[#1A1918] transition-colors hover:border-[#F05A3E] hover:text-[#F05A3E]"
                    >
                      <Code
                        size={15}
                        weight="duotone"
                        className="text-[#F05A3E]"
                      />
                      Workshop Repo
                      <ArrowUpRight size={12} weight="bold" />
                    </a>
                  )}
                </div>
              )}

              {/* Speakers */}
              {speakers.length > 0 && (
                <div className="rounded-3xl border border-[#E8E3D9] bg-white p-6 shadow-[0_1px_6px_rgba(26,25,24,0.03)]">
                  <h2 className="font-display text-lg font-bold text-[#1A1918]">
                    Speakers ({speakers.length})
                  </h2>
                  <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                    {speakers.map((item) => {
                      const sp = item.speakers!;
                      return (
                        <div
                          key={sp.id}
                          className="flex items-start gap-3.5 rounded-2xl border border-[#E8E3D9] bg-[#FAF8F5] p-4"
                        >
                          <div className="relative flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#E8E3D9] bg-white text-sm font-bold text-[#5E5A54]">
                            {sp.photo_url ? (
                              <Image
                                src={sp.photo_url}
                                alt={sp.name}
                                fill
                                className="object-cover"
                                sizes="48px"
                              />
                            ) : (
                              getInitials(sp.name)
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="font-display text-sm font-bold text-[#1A1918]">
                              {sp.name}
                            </p>
                            <p className="text-xs font-semibold text-[#F05A3E]">
                              {sp.headline}
                              {sp.company ? ` · ${sp.company}` : ""}
                            </p>
                            {item.session_title && (
                              <p className="mt-1.5 text-xs text-[#5E5A54]">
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
            </div>

            {/* Right 4 Columns: Sticky Playful RSVP Card */}
            <aside className="lg:sticky lg:top-24 lg:col-span-4">
              <div className="rounded-3xl border-[1.5px] border-[#1A1918] bg-white p-6 shadow-[4px_4px_0px_#1A1918]">
                <div className="space-y-4 text-sm">
                  <div className="flex items-start gap-3">
                    <CalendarBlank
                      size={18}
                      weight="duotone"
                      className="mt-0.5 shrink-0 text-[#F05A3E]"
                    />
                    <div>
                      <p className="font-bold text-[#1A1918] tabular-nums">
                        {formatEventDate(event.event_date)} IST
                      </p>
                      <p className="text-xs text-[#625D55]">In-person hangout</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <MapPin
                      size={18}
                      weight="duotone"
                      className="mt-0.5 shrink-0 text-[#F05A3E]"
                    />
                    <div>
                      <p className="font-bold text-[#1A1918]">{event.venue}</p>
                      <p className="text-xs text-[#625D55]">{event.city}</p>
                      {event.leader_groups?.maps_url && (
                        <a
                          href={event.leader_groups.maps_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-[#F05A3E] hover:underline"
                        >
                          Open Google Maps
                          <ArrowUpRight size={11} weight="bold" />
                        </a>
                      )}
                    </div>
                  </div>

                  {speakers.length > 0 && (
                    <div className="flex items-center gap-2.5 border-t border-[#E5DFD5] pt-4">
                      <div className="flex -space-x-2">
                        {speakers.slice(0, 4).map((item) => {
                          const sp = item.speakers!;
                          return (
                            <div
                              key={sp.id}
                              className="relative flex h-7 w-7 items-center justify-center overflow-hidden rounded-full border-2 border-white bg-[#FFD866] text-[10px] font-bold text-[#2B2308]"
                            >
                              {sp.photo_url ? (
                                <Image
                                  src={sp.photo_url}
                                  alt={sp.name}
                                  fill
                                  className="object-cover"
                                  sizes="28px"
                                />
                              ) : (
                                getInitials(sp.name)
                              )}
                            </div>
                          );
                        })}
                      </div>
                      <span className="text-xs font-medium text-[#625D55]">
                        {speakers.length} speaker
                        {speakers.length === 1 ? "" : "s"} lined up
                      </span>
                    </div>
                  )}

                  <div className="flex items-start gap-3 border-t border-[#E5DFD5] pt-4 text-xs text-[#625D55]">
                    <CheckCircle
                      size={16}
                      weight="duotone"
                      className="mt-0.5 shrink-0 text-[#F05A3E]"
                    />
                    <span>
                      Ticketing &amp; check-ins are powered by Cuebase Events.
                    </span>
                  </div>
                </div>

                <a
                  href={event.cuebase_event_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-5 flex w-full items-center justify-center gap-2 rounded-full border-[1.5px] border-[#1A1918] bg-[#F05A3E] px-5 py-3 text-sm font-bold text-white shadow-[3px_3px_0px_#1A1918] transition-all hover:-translate-x-0.5 hover:-translate-y-0.5 hover:bg-[#D9482D] hover:shadow-[4px_4px_0px_#1A1918]"
                >
                  <Ticket size={16} weight="duotone" />
                  Count me in
                  <ArrowUpRight size={14} weight="bold" />
                </a>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </>
  );
}

export default function EventDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
          <div className="h-72 animate-pulse rounded-3xl border border-[#E8E3D9] bg-white" />
        </div>
      }
    >
      <EventDetailContent params={params} />
    </Suspense>
  );
}
