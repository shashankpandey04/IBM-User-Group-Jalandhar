"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Pizza } from "@phosphor-icons/react";
import HangoutHeader from "@/components/landing/HangoutHeader";
import TopicFilterPills, {
  type TopicFilter,
} from "@/components/landing/TopicFilterPills";
import EventGridCard from "@/components/landing/EventGridCard";
import type { EventItem, LeadershipMember } from "@/lib/types";

export default function HangoutBrowser({
  upcomingEvents,
  pastEvents,
  leaders,
  organizerSummary,
}: {
  upcomingEvents: EventItem[];
  pastEvents: EventItem[];
  leaders: LeadershipMember[];
  organizerSummary: string;
}) {
  const [query, setQuery] = useState("");
  const [statusTab, setStatusTab] = useState<"upcoming" | "past">("upcoming");
  const [activeTopic, setActiveTopic] = useState<TopicFilter>("all");

  const filteredEvents = useMemo(() => {
    const base = statusTab === "upcoming" ? upcomingEvents : pastEvents;
    const q = query.trim().toLowerCase();
    return base.filter((ev) => {
      if (activeTopic !== "all" && ev.track !== activeTopic) {
        return false;
      }
      if (!q) return true;
      return (
        ev.title.toLowerCase().includes(q) ||
        ev.summary.toLowerCase().includes(q) ||
        ev.venue.toLowerCase().includes(q) ||
        ev.city.toLowerCase().includes(q)
      );
    });
  }, [statusTab, upcomingEvents, pastEvents, activeTopic, query]);

  return (
    <>
      <HangoutHeader
        leaders={leaders}
        organizerSummary={organizerSummary}
        query={query}
        onQueryChange={setQuery}
        statusTab={statusTab}
        onStatusChange={setStatusTab}
        upcomingCount={upcomingEvents.length}
        pastCount={pastEvents.length}
      />

      <TopicFilterPills
        activeTopic={activeTopic}
        onSelect={setActiveTopic}
      />

      <section id="events" className="mx-auto max-w-6xl px-4 pb-12 sm:px-6">
        {filteredEvents.length === 0 ? (
          <div className="rounded-3xl border-[1.5px] border-[#1A1918]/15 bg-white p-10 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border-[1.5px] border-[#1A1918] bg-[#FFD866] text-[#2B2308] -rotate-3 shadow-[2px_2px_0px_#1A1918]">
              <Pizza size={24} weight="duotone" />
            </div>
            <p className="mx-auto mt-4 max-w-lg font-display text-lg font-bold text-[#1A1918]">
              Nothing on the calendar right this second — we&apos;re busy
              arguing over pizza toppings and speaker slides. Drop in later or
              pitch a session!
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-3">
              {(query || activeTopic !== "all") && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery("");
                    setActiveTopic("all");
                  }}
                  className="rounded-full border border-[#1A1918]/20 bg-[#FAF8F5] px-5 py-2 text-xs font-bold text-[#1A1918] hover:border-[#1A1918]"
                >
                  Clear filters
                </button>
              )}
              <Link
                href="/apply/cfp"
                className="rounded-full border-[1.5px] border-[#1A1918] bg-[#F05A3E] px-5 py-2 text-xs font-bold text-white shadow-[2px_2px_0px_#1A1918] hover:bg-[#D9482D]"
              >
                Pitch a Session
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredEvents.map((ev) => (
              <EventGridCard key={ev.id} event={ev} />
            ))}
          </div>
        )}
      </section>
    </>
  );
}
