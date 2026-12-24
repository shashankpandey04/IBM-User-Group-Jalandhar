"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowLeft,
  ArrowUpRight,
  CalendarBlank,
  Check,
  LinkSimple,
  MapPin,
  Sparkle,
  Ticket,
  UsersThree,
} from "@phosphor-icons/react";
import TrackBadge from "@/components/TrackBadge";
import type {
  ApplicationFormConfig,
  EventItem,
  LeaderGroup,
  LeadershipMember,
} from "@/lib/types";

type GroupTab = "about" | "events" | "organizers";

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

function getInitials(name: string) {
  return name
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export default function CampusGroupDetailClient({
  group,
  leads,
  events,
  forms = [],
}: {
  group: LeaderGroup;
  leads: LeadershipMember[];
  events: EventItem[];
  forms?: ApplicationFormConfig[];
}) {
  const [activeTab, setActiveTab] = useState<GroupTab>("about");
  const [copied, setCopied] = useState(false);

  const upcomingEvents = events.filter((e) => e.status === "upcoming");
  const pastEvents = events.filter((e) => e.status === "past");

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div className="bg-[#FAF8F5]">
      {/* Top Hero Band */}
      <section className="border-b border-[#E8E3D9] bg-white py-10 md:py-12">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <Link
            href="/campus"
            className="mb-6 inline-flex items-center gap-1.5 rounded-full border border-[#E5DFD5] bg-[#FAF8F5] px-4 py-1.5 text-xs font-bold text-[#1A1918] transition-colors hover:border-[#1A1918]"
          >
            <ArrowLeft size={14} weight="bold" />
            All Campus Groups
          </Link>

          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Left: Framed Group Thumbnail */}
            <div className="lg:col-span-6">
              <div className="relative">
                <div className="absolute -inset-2 -rotate-1 rounded-3xl border-[1.5px] border-[#1A1918] bg-[#FFD866]" />
                <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl border-[1.5px] border-[#1A1918] bg-[#FAF8F5]">
                  {group.thumbnail_url ? (
                    <Image
                      src={group.thumbnail_url}
                      alt={group.name}
                      fill
                      priority
                      className="object-cover"
                      sizes="(max-width: 1024px) 100vw, 540px"
                    />
                  ) : (
                    <div className="flex h-full w-full flex-col justify-between bg-[#DCEEFF] p-8">
                      <span className="inline-flex w-fit rounded-full border border-[#1A1918] bg-white px-3 py-1 text-xs font-bold text-[#143B66]">
                        IBM User Group · Campus Chapter
                      </span>
                      <p className="font-display text-2xl font-extrabold text-[#1A1918]">
                        {group.name}
                      </p>
                      <span className="text-xs font-semibold text-[#143B66]">
                        Jalandhar Region · Punjab
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Right: Group Title & Real Metadata */}
            <div className="lg:col-span-6">
              <p className="text-xs font-semibold text-[#5E5A54]">
                Part of{" "}
                <Link
                  href="/campus"
                  className="font-bold text-[#F05A3E] hover:underline"
                >
                  IBM User Group Jalandhar
                </Link>
              </p>

              <h1 className="mt-2 font-display text-3xl font-extrabold leading-tight tracking-tight text-[#1A1918] sm:text-4xl">
                {group.name}
              </h1>

              <div className="mt-5 space-y-2.5 text-sm text-[#5E5A54]">
                {group.maps_url ? (
                  <div className="flex items-center gap-2">
                    <MapPin
                      size={16}
                      weight="duotone"
                      className="shrink-0 text-[#F05A3E]"
                    />
                    <a
                      href={group.maps_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-semibold text-[#1A1918] hover:text-[#F05A3E]"
                    >
                      View Location on Google Maps
                      <ArrowUpRight size={13} weight="bold" />
                    </a>
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <MapPin
                      size={16}
                      weight="duotone"
                      className="shrink-0 text-[#F05A3E]"
                    />
                    <span>Jalandhar Region, Punjab</span>
                  </div>
                )}

                <div className="flex items-center gap-2">
                  <UsersThree
                    size={16}
                    weight="duotone"
                    className="shrink-0 text-[#F05A3E]"
                  />
                  <span>
                    {leads.length} Organizer{leads.length === 1 ? "" : "s"} ·{" "}
                    {events.length} Hosted Event
                    {events.length === 1 ? "" : "s"}
                  </span>
                </div>
              </div>

              <div className="mt-6">
                <span className="block text-[10px] font-bold uppercase tracking-wider text-[#8B857C]">
                  Share
                </span>
                <div className="mt-2 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleCopyLink}
                    className="inline-flex items-center gap-1.5 rounded-full border-[1.5px] border-[#1A1918] bg-white px-4 py-1.5 text-xs font-bold text-[#1A1918] shadow-[2px_2px_0px_#1A1918] transition-all hover:-translate-y-0.5 hover:bg-[#FFD866]"
                  >
                    {copied ? (
                      <>
                        <Check
                          size={13}
                          weight="bold"
                          className="text-[#19472B]"
                        />
                        Copied!
                      </>
                    ) : (
                      <>
                        <LinkSimple size={13} weight="bold" />
                        Copy link
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Horizontal Tabs Bar */}
          <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-[#E8E3D9] pt-4">
            <div className="flex items-center gap-3">
              {(
                [
                  {
                    id: "about",
                    label: "About",
                    icon: Sparkle,
                  },
                  {
                    id: "events",
                    label: `Events (${events.length})`,
                    icon: CalendarBlank,
                  },
                  {
                    id: "organizers",
                    label: `Organizers (${leads.length})`,
                    icon: UsersThree,
                  },
                ] as const
              ).map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`inline-flex items-center gap-2 rounded-full border-[1.5px] px-4 py-1.5 text-xs font-bold transition-all ${
                      active
                        ? "border-[#1A1918] bg-[#F05A3E] text-white shadow-[2px_2px_0px_#1A1918]"
                        : "border-transparent text-[#5E5A54] hover:border-[#E5DFD5] hover:bg-[#FAF8F5] hover:text-[#1A1918]"
                    }`}
                  >
                    <Icon size={15} weight="duotone" />
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Tab Body */}
      <section className="py-12 md:py-14">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          {activeTab === "about" && (
            <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
              {/* Left 8 Cols: About Us + Upcoming Events */}
              <div className="space-y-8 lg:col-span-8">
                <div className="rounded-3xl border-[1.5px] border-[#E5DFD5] bg-white p-6 md:p-8">
                  <h2 className="font-display text-2xl font-extrabold tracking-tight text-[#1A1918]">
                    About us
                  </h2>
                  <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-[#5E5A54] sm:text-base">
                    {group.description ||
                      `${group.name} is a student-led campus chapter of IBM User Group Jalandhar, bringing together curious builders for hands-on labs, study jams, and open engineering sessions.`}
                  </p>
                </div>

                {forms.length > 0 && (
                  <div className="rounded-3xl border-[1.5px] border-[#E5DFD5] bg-white p-6 md:p-8">
                    <span className="inline-flex rounded-full bg-[#D7F0E0] px-3 py-0.5 text-[11px] font-bold text-[#19472B]">
                      Join This Chapter
                    </span>
                    <h3 className="mt-2 font-display text-xl font-extrabold text-[#1A1918]">
                      Open Campus Applications
                    </h3>
                    <div className="mt-4 space-y-3">
                      {forms.map((f) => (
                        <div
                          key={f.type}
                          className="flex flex-col justify-between gap-3 rounded-2xl border border-[#E5DFD5] bg-[#FAF8F5] p-4 sm:flex-row sm:items-center"
                        >
                          <div>
                            <p className="font-display text-sm font-bold text-[#1A1918]">
                              {f.title}
                            </p>
                            <p className="mt-0.5 text-xs text-[#5E5A54]">
                              {f.description}
                            </p>
                          </div>
                          <Link
                            href={`/apply/${f.type}`}
                            className="inline-flex shrink-0 items-center gap-1 rounded-full border-[1.5px] border-[#1A1918] bg-[#F05A3E] px-4 py-2 text-xs font-bold text-white shadow-[2px_2px_0px_#1A1918] hover:bg-[#D9482D]"
                          >
                            Apply
                            <ArrowUpRight size={12} weight="bold" />
                          </Link>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {upcomingEvents.length > 0 && (
                  <div>
                    <div className="mb-4 flex items-center justify-between">
                      <h3 className="font-display text-xl font-extrabold text-[#1A1918]">
                        Upcoming Events
                      </h3>
                      <button
                        type="button"
                        onClick={() => setActiveTab("events")}
                        className="text-xs font-bold text-[#F05A3E] hover:underline"
                      >
                        View all events
                      </button>
                    </div>
                    <div className="divide-y divide-[#E8E3D9] overflow-hidden rounded-3xl border-[1.5px] border-[#E5DFD5] bg-white">
                      {upcomingEvents.map((ev) => (
                        <div
                          key={ev.id}
                          className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center"
                        >
                          <div>
                            <div className="flex items-center gap-2">
                              <TrackBadge track={ev.track} />
                              <span className="text-xs font-medium text-[#5E5A54] tabular-nums">
                                {formatEventDate(ev.event_date)} IST
                              </span>
                            </div>
                            <Link
                              href={`/events/${ev.slug}`}
                              className="mt-2 block font-display text-base font-bold text-[#1A1918] hover:text-[#F05A3E]"
                            >
                              {ev.title}
                            </Link>
                            <p className="text-xs text-[#5E5A54]">{ev.venue}</p>
                          </div>

                          <a
                            href={ev.cuebase_event_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex shrink-0 items-center gap-1.5 rounded-full border-[1.5px] border-[#1A1918] bg-[#F05A3E] px-4 py-2 text-xs font-bold text-white shadow-[2px_2px_0px_#1A1918] hover:bg-[#D9482D]"
                          >
                            <Ticket size={14} weight="duotone" />
                            Register on Cuebase
                          </a>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Right 4 Cols: Organizers Card */}
              <div className="rounded-3xl border-[1.5px] border-[#1A1918] bg-white p-6 shadow-[4px_4px_0px_#1A1918] lg:col-span-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-lg font-extrabold text-[#1A1918]">
                    Organizers
                  </h2>
                  {leads.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setActiveTab("organizers")}
                      className="text-xs font-bold text-[#F05A3E] hover:underline"
                    >
                      View all
                    </button>
                  )}
                </div>

                {leads.length === 0 ? (
                  <p className="mt-4 text-xs text-[#5E5A54]">
                    No organizers assigned to this group yet.
                  </p>
                ) : (
                  <div className="mt-5 space-y-4">
                    {leads.map((lead) => (
                      <div key={lead.id} className="flex items-center gap-3.5">
                        <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-full border-[1.5px] border-[#1A1918]/20 bg-[#FAF8F5]">
                          {lead.avatar_url ? (
                            <Image
                              src={lead.avatar_url}
                              alt={lead.full_name}
                              fill
                              className="object-cover"
                              sizes="44px"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center bg-[#E8E0FF] font-display text-sm font-bold text-[#382273]">
                              {getInitials(lead.full_name)}
                            </div>
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-bold text-[#1A1918]">
                            {lead.full_name}
                          </p>
                          <p className="truncate text-xs text-[#5E5A54]">
                            {lead.display_role}
                          </p>
                        </div>
                        {lead.linkedin_url && (
                          <a
                            href={lead.linkedin_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs font-bold text-[#F05A3E] hover:underline"
                          >
                            In
                          </a>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === "events" && (
            <div className="space-y-10">
              <div>
                <h2 className="font-display text-2xl font-extrabold text-[#1A1918]">
                  Upcoming Events ({upcomingEvents.length})
                </h2>
                {upcomingEvents.length === 0 ? (
                  <p className="mt-3 text-sm text-[#5E5A54]">
                    No upcoming events scheduled for this group yet.
                  </p>
                ) : (
                  <div className="mt-4 divide-y divide-[#E8E3D9] overflow-hidden rounded-3xl border-[1.5px] border-[#E5DFD5] bg-white">
                    {upcomingEvents.map((ev) => (
                      <div
                        key={ev.id}
                        className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center sm:px-6"
                      >
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <TrackBadge track={ev.track} />
                            <span className="text-xs font-medium text-[#5E5A54] tabular-nums">
                              {formatEventDate(ev.event_date)} IST
                            </span>
                          </div>
                          <Link
                            href={`/events/${ev.slug}`}
                            className="mt-2 block font-display text-lg font-bold text-[#1A1918] hover:text-[#F05A3E]"
                          >
                            {ev.title}
                          </Link>
                          <p className="text-xs text-[#5E5A54]">{ev.venue}</p>
                        </div>

                        <a
                          href={ev.cuebase_event_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex shrink-0 items-center gap-1.5 rounded-full border-[1.5px] border-[#1A1918] bg-[#F05A3E] px-4 py-2 text-xs font-bold text-white shadow-[2px_2px_0px_#1A1918] hover:bg-[#D9482D]"
                        >
                          <Ticket size={14} weight="duotone" />
                          Register on Cuebase
                          <ArrowUpRight size={12} weight="bold" />
                        </a>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <h2 className="font-display text-2xl font-extrabold text-[#1A1918]">
                  Past Events ({pastEvents.length})
                </h2>
                {pastEvents.length === 0 ? (
                  <p className="mt-3 text-sm text-[#5E5A54]">
                    No past events recorded for this group yet.
                  </p>
                ) : (
                  <div className="mt-4 divide-y divide-[#E8E3D9] overflow-hidden rounded-3xl border-[1.5px] border-[#E5DFD5] bg-white">
                    {pastEvents.map((ev) => (
                      <div
                        key={ev.id}
                        className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center sm:px-6"
                      >
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <TrackBadge track={ev.track} />
                            <span className="text-xs font-medium text-[#5E5A54] tabular-nums">
                              {formatEventDate(ev.event_date)} IST
                            </span>
                          </div>
                          <Link
                            href={`/events/${ev.slug}`}
                            className="mt-2 block font-display text-lg font-bold text-[#1A1918] hover:text-[#F05A3E]"
                          >
                            {ev.title}
                          </Link>
                          <p className="text-xs text-[#5E5A54]">{ev.venue}</p>
                        </div>

                        <Link
                          href={`/events/${ev.slug}`}
                          className="inline-flex shrink-0 items-center gap-1 rounded-full border-[1.5px] border-[#1A1918] bg-white px-4 py-2 text-xs font-bold text-[#1A1918] shadow-[2px_2px_0px_#1A1918] hover:bg-[#FFD866]"
                        >
                          Recap &amp; Resources
                          <ArrowUpRight size={12} weight="bold" />
                        </Link>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === "organizers" && (
            <div>
              <h2 className="font-display text-2xl font-extrabold text-[#1A1918]">
                Organizers ({leads.length})
              </h2>
              {leads.length === 0 ? (
                <p className="mt-3 text-sm text-[#5E5A54]">
                  No organizers assigned to this group yet.
                </p>
              ) : (
                <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {leads.map((lead) => (
                    <div
                      key={lead.id}
                      className="rounded-2xl border-[1.5px] border-[#E5DFD5] bg-white p-6 transition-all hover:border-[#1A1918] hover:shadow-[4px_4px_0px_#1A1918]"
                    >
                      <div className="flex items-center gap-4">
                        <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-2xl border-[1.5px] border-[#1A1918]/15 bg-[#FAF8F5]">
                          {lead.avatar_url ? (
                            <Image
                              src={lead.avatar_url}
                              alt={lead.full_name}
                              fill
                              className="object-cover"
                              sizes="56px"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center bg-[#E8E0FF] font-display text-lg font-bold text-[#382273]">
                              {getInitials(lead.full_name)}
                            </div>
                          )}
                        </div>
                        <div className="min-w-0">
                          <h3 className="truncate font-display text-lg font-bold text-[#1A1918]">
                            {lead.full_name}
                          </h3>
                          <p className="truncate text-xs font-semibold text-[#F05A3E]">
                            {lead.display_role}
                          </p>
                          {lead.institution && (
                            <p className="truncate text-xs text-[#5E5A54]">
                              {lead.institution}
                            </p>
                          )}
                        </div>
                      </div>
                      {lead.bio && (
                        <p className="mt-4 text-sm leading-relaxed text-[#5E5A54]">
                          {lead.bio}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
