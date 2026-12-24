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
    <div className="bg-canvas">
      {/* Top Hero Band */}
      <section className="border-b border-border-hairline bg-surface py-10 md:py-14">
        <div className="mx-auto max-w-6xl px-6 md:px-10">
          <Link
            href="/campus"
            className="mb-8 inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted transition-colors hover:text-ink"
          >
            <ArrowLeft size={14} weight="bold" />
            All Campus Groups
          </Link>

          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Left: Framed Group Thumbnail */}
            <div className="lg:col-span-6">
              <div className="relative">
                <div className="absolute -inset-2 -rotate-1 rounded-2xl border border-border-hairline bg-mist" />
                <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-border-hairline bg-canvas">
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
                    <div className="bg-blueprint-dots flex h-full w-full flex-col justify-between p-8">
                      <span className="meta-label text-cobalt">
                        IBM User Group • Campus Chapter
                      </span>
                      <p className="font-display text-2xl font-bold text-ink">
                        {group.name}
                      </p>
                      <span className="meta-label text-[10px] text-ink-subtle">
                        Jalandhar Region • Punjab
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Right: Group Title & Real Metadata */}
            <div className="lg:col-span-6">
              <p className="text-xs font-medium text-ink-muted">
                Part of{" "}
                <Link
                  href="/campus"
                  className="font-semibold text-cobalt hover:underline"
                >
                  IBM User Group Jalandhar
                </Link>
              </p>

              <h1 className="mt-2 font-display text-3xl font-bold leading-tight tracking-tight text-ink sm:text-4xl">
                {group.name}
              </h1>

              <div className="mt-5 space-y-2.5 text-sm text-ink-muted">
                {group.maps_url ? (
                  <div className="flex items-center gap-2">
                    <MapPin
                      size={16}
                      weight="duotone"
                      className="shrink-0 text-cobalt"
                    />
                    <a
                      href={group.maps_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-medium text-ink hover:text-cobalt"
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
                      className="shrink-0 text-cobalt"
                    />
                    <span>Jalandhar Region, Punjab</span>
                  </div>
                )}

                <div className="flex items-center gap-2">
                  <UsersThree
                    size={16}
                    weight="duotone"
                    className="shrink-0 text-cobalt"
                  />
                  <span>
                    {leads.length} Organizer{leads.length === 1 ? "" : "s"} •{" "}
                    {events.length} Hosted Event
                    {events.length === 1 ? "" : "s"}
                  </span>
                </div>
              </div>

              <div className="mt-6">
                <span className="meta-label block text-[10px] text-ink-subtle">
                  Share
                </span>
                <div className="mt-2 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleCopyLink}
                    className="inline-flex items-center gap-1.5 rounded-full border border-border-hairline bg-canvas px-3.5 py-1.5 text-xs font-medium text-ink transition-colors hover:border-cobalt hover:text-cobalt"
                  >
                    {copied ? (
                      <>
                        <Check
                          size={13}
                          weight="bold"
                          className="text-track-oss"
                        />
                        Copied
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
          <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-border-hairline pt-4">
            <div className="flex items-center gap-6">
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
                    className={`relative inline-flex items-center gap-2 pb-2 text-sm font-medium transition-colors ${
                      active
                        ? "text-ink"
                        : "text-ink-muted hover:text-ink"
                    }`}
                  >
                    <Icon
                      size={16}
                      weight="duotone"
                      className={active ? "text-cobalt" : "text-ink-subtle"}
                    />
                    {tab.label}
                    {active && (
                      <span className="absolute inset-x-0 -bottom-[17px] h-0.5 bg-cobalt" />
                    )}
                  </button>
                );
              })}
            </div>

            {/* <a
              href="https://community.ibm.com/community/user/home"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full bg-ink px-5 py-2 text-xs font-medium text-white transition-colors hover:bg-cobalt"
            >
              Join this group
              <ArrowUpRight size={13} weight="bold" />
            </a> */}
          </div>
        </div>
      </section>

      {/* Tab Body */}
      <section className="py-12 md:py-16">
        <div className="mx-auto max-w-6xl px-6 md:px-10">
          {activeTab === "about" && (
            <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12">
              {/* Left 8 Cols: About Us + Upcoming Events */}
              <div className="space-y-8 lg:col-span-8">
                <div className="rounded-2xl border border-border-hairline bg-surface p-6 md:p-8">
                  <h2 className="font-display text-2xl font-bold tracking-tight text-ink">
                    About us
                  </h2>
                  <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-ink-muted sm:text-base">
                    {group.description ||
                      `${group.name} is a student-led campus chapter of IBM User Group Jalandhar, bringing together curious builders for hands-on labs, study jams, and open engineering sessions.`}
                  </p>
                </div>

                {forms.length > 0 && (
                  <div className="rounded-2xl border border-border-hairline bg-surface p-6 md:p-8">
                    <span className="meta-label text-cobalt">
                      Join This Chapter
                    </span>
                    <h3 className="mt-1.5 font-display text-xl font-bold text-ink">
                      Open Campus Applications
                    </h3>
                    <div className="mt-4 space-y-3">
                      {forms.map((f) => (
                        <div
                          key={f.type}
                          className="flex flex-col justify-between gap-3 rounded-xl border border-border-hairline bg-canvas p-4 sm:flex-row sm:items-center"
                        >
                          <div>
                            <p className="font-display text-sm font-bold text-ink">
                              {f.title}
                            </p>
                            <p className="mt-0.5 text-xs text-ink-muted">
                              {f.description}
                            </p>
                          </div>
                          <Link
                            href={`/apply/${f.type}`}
                            className="inline-flex shrink-0 items-center gap-1 rounded-full bg-cobalt px-4 py-2 text-xs font-medium text-white hover:bg-cobalt-hover"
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
                      <h3 className="font-display text-xl font-bold text-ink">
                        Upcoming Events
                      </h3>
                      <button
                        type="button"
                        onClick={() => setActiveTab("events")}
                        className="text-xs font-medium text-cobalt hover:underline"
                      >
                        View all events
                      </button>
                    </div>
                    <div className="divide-y divide-border-hairline overflow-hidden rounded-2xl border border-border-hairline bg-surface">
                      {upcomingEvents.map((ev) => (
                        <div
                          key={ev.id}
                          className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center"
                        >
                          <div>
                            <div className="flex items-center gap-2">
                              <TrackBadge track={ev.track} />
                              <span className="text-xs text-ink-muted">
                                {formatEventDate(ev.event_date)} IST
                              </span>
                            </div>
                            <Link
                              href={`/events/${ev.slug}`}
                              className="mt-2 block font-display text-base font-bold text-ink hover:text-cobalt"
                            >
                              {ev.title}
                            </Link>
                            <p className="text-xs text-ink-muted">{ev.venue}</p>
                          </div>

                          <a
                            href={ev.cuebase_event_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-cobalt px-4 py-2 text-xs font-medium text-white hover:bg-cobalt-hover"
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
              <div className="rounded-2xl border border-border-hairline bg-surface p-6 lg:col-span-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-lg font-bold text-ink">
                    Organizers
                  </h2>
                  {leads.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setActiveTab("organizers")}
                      className="text-xs font-medium text-cobalt hover:underline"
                    >
                      View all
                    </button>
                  )}
                </div>

                {leads.length === 0 ? (
                  <p className="mt-4 text-xs text-ink-muted">
                    No organizers assigned to this group yet.
                  </p>
                ) : (
                  <div className="mt-5 space-y-4">
                    {leads.map((lead) => (
                      <div key={lead.id} className="flex items-center gap-3.5">
                        <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-full border border-border-hairline bg-mist">
                          {lead.avatar_url ? (
                            <Image
                              src={lead.avatar_url}
                              alt={lead.full_name}
                              fill
                              className="object-cover"
                              sizes="44px"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center font-display text-sm font-bold text-ink-muted">
                              {getInitials(lead.full_name)}
                            </div>
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold text-ink">
                            {lead.full_name}
                          </p>
                          <p className="truncate text-xs text-ink-muted">
                            {lead.display_role}
                          </p>
                        </div>
                        {lead.linkedin_url && (
                          <a
                            href={lead.linkedin_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs font-medium text-cobalt hover:underline"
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
                <h2 className="font-display text-2xl font-bold text-ink">
                  Upcoming Events ({upcomingEvents.length})
                </h2>
                {upcomingEvents.length === 0 ? (
                  <p className="mt-3 text-sm text-ink-muted">
                    No upcoming events scheduled for this group yet.
                  </p>
                ) : (
                  <div className="mt-4 divide-y divide-border-hairline overflow-hidden rounded-2xl border border-border-hairline bg-surface">
                    {upcomingEvents.map((ev) => (
                      <div
                        key={ev.id}
                        className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center sm:px-6"
                      >
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <TrackBadge track={ev.track} />
                            <span className="text-xs text-ink-muted">
                              {formatEventDate(ev.event_date)} IST
                            </span>
                          </div>
                          <Link
                            href={`/events/${ev.slug}`}
                            className="mt-2 block font-display text-lg font-bold text-ink hover:text-cobalt"
                          >
                            {ev.title}
                          </Link>
                          <p className="text-xs text-ink-muted">{ev.venue}</p>
                        </div>

                        <a
                          href={ev.cuebase_event_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-cobalt px-4 py-2 text-xs font-medium text-white hover:bg-cobalt-hover"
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
                <h2 className="font-display text-2xl font-bold text-ink">
                  Past Events ({pastEvents.length})
                </h2>
                {pastEvents.length === 0 ? (
                  <p className="mt-3 text-sm text-ink-muted">
                    No past events recorded for this group yet.
                  </p>
                ) : (
                  <div className="mt-4 divide-y divide-border-hairline overflow-hidden rounded-2xl border border-border-hairline bg-surface">
                    {pastEvents.map((ev) => (
                      <div
                        key={ev.id}
                        className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center sm:px-6"
                      >
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <TrackBadge track={ev.track} />
                            <span className="text-xs text-ink-muted">
                              {formatEventDate(ev.event_date)} IST
                            </span>
                          </div>
                          <Link
                            href={`/events/${ev.slug}`}
                            className="mt-2 block font-display text-lg font-bold text-ink hover:text-cobalt"
                          >
                            {ev.title}
                          </Link>
                          <p className="text-xs text-ink-muted">{ev.venue}</p>
                        </div>

                        <Link
                          href={`/events/${ev.slug}`}
                          className="inline-flex shrink-0 items-center gap-1 rounded-full border border-border-hairline bg-canvas px-4 py-2 text-xs font-medium text-ink hover:border-cobalt hover:text-cobalt"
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
              <h2 className="font-display text-2xl font-bold text-ink">
                Organizers ({leads.length})
              </h2>
              {leads.length === 0 ? (
                <p className="mt-3 text-sm text-ink-muted">
                  No organizers assigned to this group yet.
                </p>
              ) : (
                <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {leads.map((lead) => (
                    <div
                      key={lead.id}
                      className="rounded-2xl border border-border-hairline bg-surface p-6"
                    >
                      <div className="flex items-center gap-4">
                        <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-2xl border border-border-hairline bg-mist">
                          {lead.avatar_url ? (
                            <Image
                              src={lead.avatar_url}
                              alt={lead.full_name}
                              fill
                              className="object-cover"
                              sizes="56px"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center font-display text-lg font-bold text-ink-muted">
                              {getInitials(lead.full_name)}
                            </div>
                          )}
                        </div>
                        <div className="min-w-0">
                          <h3 className="truncate font-display text-lg font-bold text-ink">
                            {lead.full_name}
                          </h3>
                          <p className="truncate text-xs font-medium text-cobalt">
                            {lead.display_role}
                          </p>
                          {lead.institution && (
                            <p className="truncate text-xs text-ink-muted">
                              {lead.institution}
                            </p>
                          )}
                        </div>
                      </div>
                      {lead.bio && (
                        <p className="mt-4 text-sm leading-relaxed text-ink-muted">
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
