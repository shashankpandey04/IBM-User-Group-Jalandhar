import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, MapPin, Ticket } from "@phosphor-icons/react/dist/ssr";
import type { EventItem } from "@/lib/types";

function formatEventDate(iso: string) {
  return new Intl.DateTimeFormat("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Kolkata",
  })
    .format(new Date(iso))
    .toUpperCase();
}

function getInitials(name: string) {
  return name
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export default function EventCard({ event }: { event: EventItem }) {
  const speakers = (event.event_speakers ?? [])
    .filter((es) => es.speakers)
    .map((es) => es.speakers!);

  return (
    <article className="group flex flex-col justify-between gap-4 rounded-2xl border border-[#E8E3D9] bg-white p-4 shadow-[0_1px_6px_rgba(26,25,24,0.03)] transition-all hover:-translate-y-0.5 hover:border-[#F05A3E] sm:flex-row sm:p-5">
      <div className="flex min-w-0 flex-1 flex-col justify-between">
        <div>
          <span className="inline-block rounded-full bg-[#FFF0EC] px-3 py-1 text-[11px] font-semibold tracking-wide text-[#F05A3E] tabular-nums">
            {formatEventDate(event.event_date)} IST
          </span>

          <Link href={`/events/${event.slug}`} className="block">
            <h3 className="mt-2 font-display text-lg font-bold text-[#1A1918] transition-colors group-hover:text-[#F05A3E]">
              {event.title}
            </h3>
          </Link>

          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#5E5A54]">
            <span className="inline-flex items-center gap-1">
              <MapPin size={14} weight="duotone" className="text-[#F05A3E]" />
              {event.venue}, {event.city}
            </span>
            <span className="text-[#E8E3D9]">•</span>
            <span>
              Hosted by{" "}
              <strong className="font-semibold text-[#1A1918]">
                {event.leader_groups?.name || "IBM User Group Jalandhar"}
              </strong>
            </span>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#E8E3D9] pt-3">
          <div className="flex items-center gap-2">
            {speakers.length > 0 ? (
              <>
                <div className="flex -space-x-2">
                  {speakers.slice(0, 3).map((sp) => (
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
                  ))}
                </div>
                <span className="text-xs text-[#5E5A54] tabular-nums">
                  {speakers.length} speaker{speakers.length === 1 ? "" : "s"}
                </span>
              </>
            ) : (
              <span className="text-xs text-[#5E5A54]">
                Open builder hangout
              </span>
            )}
          </div>

          <div className="flex items-center gap-2.5 text-xs font-semibold">
            <Link
              href={`/events/${event.slug}`}
              className="rounded-full px-3 py-1 text-[#5E5A54] transition-colors hover:bg-[#FAF8F5] hover:text-[#1A1918]"
            >
              View details
            </Link>
            {event.status === "upcoming" && (
              <a
                href={event.cuebase_event_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-full bg-[#F05A3E] px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#D9482D]"
              >
                <Ticket size={13} weight="duotone" />
                RSVP on Cuebase
                <ArrowUpRight size={11} weight="bold" />
              </a>
            )}
          </div>
        </div>
      </div>

      {/* Right Thumbnail with subtle playful tilt on hover */}
      <Link
        href={`/events/${event.slug}`}
        className="relative aspect-[16/10] w-full shrink-0 overflow-hidden rounded-xl border border-[#E8E3D9] bg-[#FAF8F5] transition-transform duration-200 group-hover:-rotate-1 sm:w-44"
      >
        {event.cover_image_url ? (
          <Image
            src={event.cover_image_url}
            alt={event.title}
            fill
            className="object-cover"
            sizes="(max-width: 640px) 100vw, 176px"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-[#FFD866]/35 p-3 text-center">
            <span className="rounded-full bg-white px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#2B2308]">
              {event.track}
            </span>
          </div>
        )}
      </Link>
    </article>
  );
}
