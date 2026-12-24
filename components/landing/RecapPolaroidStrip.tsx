import Link from "next/link";
import Image from "next/image";
import { Camera } from "@phosphor-icons/react/dist/ssr";
import type { EventItem } from "@/lib/types";

const TILTS = ["-rotate-2", "rotate-1", "-rotate-1", "rotate-2"];

function formatMonthYear(iso: string) {
  return new Intl.DateTimeFormat("en-IN", {
    month: "short",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  }).format(new Date(iso));
}

export default function RecapPolaroidStrip({
  pastEvents,
}: {
  pastEvents: EventItem[];
}) {
  const snapshots = pastEvents.filter((e) => e.cover_image_url);

  return (
    <section className="border-y border-[#E5DFD5] bg-white py-10">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl border-[1.5px] border-[#1A1918] bg-[#DCEEFF] text-[#143B66] -rotate-3">
              <Camera size={16} weight="duotone" />
            </span>
            <h2 className="font-display text-lg font-extrabold text-[#1A1918] sm:text-xl">
              Snapshots from the last hangout
            </h2>
          </div>

          <Link
            href="/events?status=past"
            className="text-xs font-bold text-[#F05A3E] hover:underline"
          >
            Past archive →
          </Link>
        </div>

        {snapshots.length === 0 ? (
          <div className="mt-5 rounded-2xl border-[1.5px] border-dashed border-[#E5DFD5] bg-[#FAF8F5] px-6 py-7 text-center text-xs font-medium text-[#625D55]">
            First polaroids drop right after our next Jalandhar meetup (complete
            with questionable whiteboard diagrams).
          </div>
        ) : (
          <div className="mt-6 flex gap-5 overflow-x-auto px-1 pt-2 pb-4 no-scrollbar">
            {snapshots.map((ev, idx) => (
              <Link
                key={ev.id}
                href={`/events/${ev.slug}`}
                className={`group w-60 shrink-0 rounded-2xl border-[1.5px] border-[#1A1918] bg-white p-2.5 shadow-[3px_3px_0px_#1A1918] transition-all duration-200 hover:rotate-0 hover:-translate-y-1 ${
                  TILTS[idx % TILTS.length]
                }`}
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl border border-[#E5DFD5] bg-[#FAF8F5]">
                  <Image
                    src={ev.cover_image_url!}
                    alt={ev.title}
                    fill
                    className="object-cover"
                    sizes="240px"
                  />
                </div>
                <p className="mt-2.5 line-clamp-1 font-display text-xs font-bold text-[#1A1918] group-hover:text-[#F05A3E]">
                  {ev.title}
                </p>
                <p className="mt-0.5 font-mono text-[10px] text-[#625D55]">
                  {formatMonthYear(ev.event_date)} · {ev.city}
                </p>
              </Link>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
