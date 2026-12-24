"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Coffee } from "@phosphor-icons/react";
import EventCard from "@/components/landing/EventCard";
import type { EventItem } from "@/lib/types";

export default function EventsFeed({
  upcomingEvents,
  pastEvents,
}: {
  upcomingEvents: EventItem[];
  pastEvents: EventItem[];
}) {
  const [tab, setTab] = useState<"upcoming" | "past">("upcoming");
  const list = tab === "upcoming" ? upcomingEvents : pastEvents;

  return (
    <section id="events" className="scroll-mt-32 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <h2 className="font-display text-xl font-bold text-[#1A1918]">
            Events
          </h2>
          <div className="inline-flex rounded-full border border-[#E8E3D9] bg-white p-1 text-xs">
            <button
              type="button"
              onClick={() => setTab("upcoming")}
              className={`rounded-full px-3.5 py-1 font-semibold transition-colors ${
                tab === "upcoming"
                  ? "bg-[#F05A3E] text-white"
                  : "text-[#5E5A54] hover:text-[#1A1918]"
              }`}
            >
              Upcoming ({upcomingEvents.length})
            </button>
            <button
              type="button"
              onClick={() => setTab("past")}
              className={`rounded-full px-3.5 py-1 font-semibold transition-colors ${
                tab === "past"
                  ? "bg-[#1A1918] text-white"
                  : "text-[#5E5A54] hover:text-[#1A1918]"
              }`}
            >
              Past ({pastEvents.length})
            </button>
          </div>
        </div>

        <Link
          href="/events"
          className="inline-flex items-center gap-1 text-xs font-semibold text-[#F05A3E] hover:underline"
        >
          See all events
          <ArrowRight size={12} weight="bold" />
        </Link>
      </div>

      {list.length === 0 ? (
        <div className="rounded-3xl border border-[#E8E3D9] bg-white p-8 text-center shadow-[0_1px_6px_rgba(26,25,24,0.03)]">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FFD866] text-[#2B2308]">
            <Coffee size={24} weight="duotone" />
          </div>
          <p className="mt-4 font-display text-base font-bold text-[#1A1918]">
            {tab === "upcoming"
              ? "We're cooking up the next meetup (and debating the samosa-to-chai ratio). Stay tuned!"
              : "No past events in the archive yet."}
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-2.5">
            <Link
              href="/login"
              className="rounded-full bg-[#F05A3E] px-5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#D9482D]"
            >
              Count me in!
            </Link>
            <Link
              href="/apply/cfp"
              className="rounded-full border border-[#E8E3D9] bg-[#FAF8F5] px-5 py-2 text-xs font-semibold text-[#1A1918] transition-colors hover:border-[#F05A3E] hover:text-[#F05A3E]"
            >
              Propose a Talk (CFP)
            </Link>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {list.map((ev) => (
            <EventCard key={ev.id} event={ev} />
          ))}
        </div>
      )}
    </section>
  );
}
