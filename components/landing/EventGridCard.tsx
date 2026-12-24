import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, MapPin, Ticket } from "@phosphor-icons/react/dist/ssr";
import type { EventItem } from "@/lib/types";

function formatStickerDate(iso: string) {
  return new Intl.DateTimeFormat("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
    timeZone: "Asia/Kolkata",
  })
    .format(new Date(iso))
    .replace(",", " ·")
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

export default function EventGridCard({ event }: { event: EventItem }) {
  const speakers = (event.event_speakers ?? [])
    .filter((es) => es.speakers)
    .map((es) => es.speakers!);

  return (
    <article className="group flex flex-col justify-between overflow-hidden rounded-2xl border-[1.5px] border-[#1A1918]/15 bg-white transition-all hover:-translate-x-0.5 hover:-translate-y-0.5 hover:border-[#1A1918] hover:shadow-[4px_4px_0px_#1A1918]">
      <div>
        {/* Top Cover + Floating Date Sticker */}
        <Link
          href={`/events/${event.slug}`}
          className="relative block aspect-[16/10] w-full overflow-hidden border-b border-[#E5DFD5] bg-[#FAF8F5]"
        >
          {event.cover_image_url ? (
            <Image
              src={event.cover_image_url}
              alt={event.title}
              fill
              className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
              sizes="(max-width: 768px) 100vw, 380px"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-[#E8E0FF]/45 p-6 text-center">
              <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#382273]">
                {event.track} hangout
              </span>
            </div>
          )}

          <span className="absolute top-3 left-3 rounded-full border-[1.5px] border-[#1A1918] bg-[#FFD866] px-3 py-1 text-[11px] font-bold text-[#2B2308] -rotate-1 shadow-[2px_2px_0px_#1A1918] tabular-nums">
            {formatStickerDate(event.event_date)}
          </span>
        </Link>

        {/* Body */}
        <div className="p-5">
          <Link href={`/events/${event.slug}`} className="block">
            <h3 className="font-display text-lg font-extrabold leading-snug text-[#1A1918] transition-colors group-hover:text-[#F05A3E]">
              {event.title}
            </h3>
          </Link>

          <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#625D55]">
            {event.summary}
          </p>

          <div className="mt-3 flex items-center gap-1.5 text-xs text-[#625D55]">
            <MapPin
              size={14}
              weight="duotone"
              className="shrink-0 text-[#F05A3E]"
            />
            <span className="truncate">
              {event.venue} · {event.city}
            </span>
          </div>
        </div>
      </div>

      {/* Footer Bar */}
      <div className="flex items-center justify-between gap-2 border-t border-[#E5DFD5] bg-[#FAF8F5]/60 px-5 py-3">
        <div className="flex items-center gap-2">
          {speakers.length > 0 ? (
            <>
              <div className="flex -space-x-2">
                {speakers.slice(0, 3).map((sp) => (
                  <div
                    key={sp.id}
                    title={sp.name}
                    className="relative flex h-7 w-7 items-center justify-center overflow-hidden rounded-full border-2 border-white bg-[#D7F0E0] text-[10px] font-bold text-[#19472B]"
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
              <span className="text-[11px] font-medium text-[#625D55] tabular-nums">
                {speakers.length} speaker{speakers.length === 1 ? "" : "s"}
              </span>
            </>
          ) : (
            <span className="text-[11px] font-medium text-[#625D55]">
              {event.leader_groups?.name || "IBM UG Jalandhar"}
            </span>
          )}
        </div>

        {event.status === "upcoming" ? (
          <a
            href={event.cuebase_event_url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 rounded-full border-[1.5px] border-[#1A1918] bg-[#F05A3E] px-3.5 py-1 text-[11px] font-bold text-white transition-colors hover:bg-[#D9482D]"
          >
            <Ticket size={12} weight="duotone" />
            Grab a spot
            <ArrowUpRight size={10} weight="bold" />
          </a>
        ) : (
          <Link
            href={`/events/${event.slug}`}
            className="inline-flex items-center gap-1 rounded-full border border-[#1A1918]/20 bg-white px-3.5 py-1 text-[11px] font-bold text-[#1A1918] hover:border-[#1A1918]"
          >
            Recap
            <ArrowUpRight size={10} weight="bold" />
          </Link>
        )}
      </div>
    </article>
  );
}
