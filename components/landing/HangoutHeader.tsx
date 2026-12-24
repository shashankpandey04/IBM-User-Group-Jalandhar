"use client";

import Link from "next/link";
import Image from "next/image";
import { ArrowRight, MagnifyingGlass, MapPin } from "@phosphor-icons/react";
import type { LeadershipMember } from "@/lib/types";

function getInitials(name: string) {
  return name
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export default function HangoutHeader({
  leaders,
  organizerSummary,
  query,
  onQueryChange,
  statusTab,
  onStatusChange,
  upcomingCount,
  pastCount,
}: {
  leaders: LeadershipMember[];
  organizerSummary: string;
  query: string;
  onQueryChange: (val: string) => void;
  statusTab: "upcoming" | "past";
  onStatusChange: (val: "upcoming" | "past") => void;
  upcomingCount: number;
  pastCount: number;
}) {
  return (
    <section className="bg-[#FAF8F5] pt-8 pb-6 sm:pt-10">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-1.5 rounded-full border-[1.5px] border-[#1A1918] bg-[#FFD866] px-3.5 py-1 text-xs font-bold text-[#2B2308] -rotate-1 shadow-[2px_2px_0px_#1A1918]">
              <MapPin size={13} weight="bold" />
              IBM User Group Jalandhar · Punjab
            </div>

            <h1 className="mt-4 font-display text-3xl font-extrabold leading-[1.08] tracking-tight text-[#1A1918] sm:text-5xl">
              IBM User Group Jalandhar:{" "}
              <span className="text-[#F05A3E]">
                good code, questionable memes, actual meetups.
              </span>
            </h1>

            <p className="mt-3 text-sm leading-relaxed text-[#5E5A54] sm:text-base">
              Developer meetups for AI, Cloud, Quantum &amp; Open Source — where
              students and tinkerers build cool stuff together. Free food is a
              recurring plot point.
            </p>
          </div>

          {/* Facepile + Count me in */}
          <div className="flex flex-wrap items-center gap-4 lg:flex-col lg:items-end">
            <div className="flex items-center gap-3">
              {leaders.length > 0 && (
                <div className="flex -space-x-2.5">
                  {leaders.slice(0, 5).map((person) => (
                    <div
                      key={person.id}
                      title={person.full_name}
                      className="relative flex h-9 w-9 items-center justify-center overflow-hidden rounded-full border-2 border-[#FAF8F5] bg-[#E8E0FF] text-xs font-bold text-[#382273]"
                    >
                      {person.avatar_url ? (
                        <Image
                          src={person.avatar_url}
                          alt={person.full_name}
                          fill
                          className="object-cover"
                          sizes="36px"
                        />
                      ) : (
                        getInitials(person.full_name)
                      )}
                    </div>
                  ))}
                </div>
              )}
              <span className="text-xs font-medium text-[#625D55]">
                Hosted by{" "}
                <strong className="font-semibold text-[#1A1918]">
                  {organizerSummary}
                </strong>
              </span>
            </div>

            <Link
              href="/login"
              className="inline-flex items-center gap-2 rounded-full border-[1.5px] border-[#1A1918] bg-[#F05A3E] px-6 py-2.5 text-sm font-bold text-white shadow-[3px_3px_0px_#1A1918] transition-all hover:-translate-x-0.5 hover:-translate-y-0.5 hover:bg-[#D9482D] hover:shadow-[4px_4px_0px_#1A1918]"
            >
              Count me in!
              <ArrowRight size={15} weight="bold" />
            </Link>
          </div>
        </div>

        {/* Search + Upcoming/Past Switch Bar */}
        <div className="mt-7 flex flex-col gap-3 rounded-2xl border-[1.5px] border-[#1A1918]/15 bg-white p-2.5 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1">
            <MagnifyingGlass
              size={16}
              weight="bold"
              className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-[#625D55]"
            />
            <input
              type="search"
              placeholder="Search meetups, venues, or topics..."
              value={query}
              onChange={(e) => onQueryChange(e.target.value)}
              className="w-full rounded-xl bg-transparent py-2 pr-4 pl-10 text-sm text-[#1A1918] placeholder:text-[#625D55]/70 focus:outline-none"
            />
          </div>

          <div className="inline-flex shrink-0 rounded-full border border-[#E5DFD5] bg-[#FAF8F5] p-1 text-xs">
            <button
              type="button"
              onClick={() => onStatusChange("upcoming")}
              className={`rounded-full px-4 py-1.5 font-semibold transition-colors tabular-nums ${
                statusTab === "upcoming"
                  ? "bg-[#F05A3E] text-white"
                  : "text-[#625D55] hover:text-[#1A1918]"
              }`}
            >
              Upcoming ({upcomingCount})
            </button>
            <button
              type="button"
              onClick={() => onStatusChange("past")}
              className={`rounded-full px-4 py-1.5 font-semibold transition-colors tabular-nums ${
                statusTab === "past"
                  ? "bg-[#1A1918] text-white"
                  : "text-[#625D55] hover:text-[#1A1918]"
              }`}
            >
              Past ({pastCount})
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
