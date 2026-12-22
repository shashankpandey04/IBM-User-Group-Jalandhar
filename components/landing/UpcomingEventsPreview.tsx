import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  ArrowUpRight,
  CalendarBlank,
  MapPin,
  Ticket,
} from "@phosphor-icons/react/dist/ssr";
import { getUpcomingEventsPreview } from "@/lib/data";
import TrackBadge from "@/components/TrackBadge";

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

export default async function UpcomingEventsPreview() {
  const events = await getUpcomingEventsPreview(3);

  return (
    <section
      id="events"
      className="border-b border-border-hairline bg-mist py-20 md:py-28"
    >
      <div className="mx-auto max-w-7xl px-6 md:px-10">
        <div className="flex flex-col justify-between gap-4 pb-12 md:flex-row md:items-end">
          <div>
            <span className="meta-label text-cobalt">
              Upcoming Sessions &amp; Labs
            </span>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
              Next on the calendar
            </h2>
          </div>

          <Link
            href="/events"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-ink transition-colors hover:text-cobalt"
          >
            View all events
            <ArrowRight size={15} weight="bold" />
          </Link>
        </div>

        {events.length === 0 ? (
          <div className="bg-blueprint-dots rounded-2xl border border-border-hairline bg-surface p-10 text-center">
            <p className="font-display text-xl font-semibold text-ink">
              Upcoming meetups are being finalized.
            </p>
            <p className="mx-auto mt-2 max-w-md text-sm text-ink-muted">
              Ticketing and check-ins are powered by Cuebase Events. Want to
              lead a hands-on workshop or talk in Jalandhar?
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link
                href="/apply/cfp"
                className="inline-flex items-center gap-1.5 rounded-full bg-cobalt px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-cobalt-hover"
              >
                Submit a Talk (CFP)
                <ArrowRight size={14} weight="bold" />
              </Link>
              <Link
                href="/events"
                className="inline-flex items-center gap-1.5 rounded-full border border-border-hairline bg-canvas px-5 py-2.5 text-sm font-medium text-ink transition-colors hover:border-border-strong"
              >
                Browse Past Archive
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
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
                        className="object-cover transition-transform duration-300 hover:scale-[1.02]"
                        sizes="(max-width: 768px) 100vw, 400px"
                      />
                    ) : (
                      <div className="bg-blueprint-dots flex h-full w-full items-center justify-center p-6">
                        <span className="meta-label text-ink-subtle">
                          IBM UG Jalandhar
                        </span>
                      </div>
                    )}
                  </Link>

                  <div className="p-6">
                    <div className="flex items-center justify-between gap-2">
                      <TrackBadge track={event.track} />
                      <span className="meta-label text-[10px] text-ink-subtle">
                        {event.city}
                      </span>
                    </div>

                    <Link href={`/events/${event.slug}`} className="group block">
                      <h3 className="mt-4 font-display text-xl font-bold tracking-tight text-ink group-hover:text-cobalt">
                        {event.title}
                      </h3>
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
                    Session details
                  </Link>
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
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
