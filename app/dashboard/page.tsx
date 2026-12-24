import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  CalendarBlank,
  CheckCircle,
  Lightbulb,
  MicrophoneStage,
  ShieldCheck,
} from "@phosphor-icons/react/dist/ssr";
import { requireUser } from "@/lib/auth";
import { getApplicationForms } from "@/lib/data";
import { createClient } from "@/lib/supabase/server";
import PasskeyManager from "@/components/PasskeyManager";
import SpotlightCard from "@/components/SpotlightCard";
import ApplicationTimeline from "@/components/ApplicationTimeline";
import { STAGE_MAP } from "@/lib/application-stages";
import type { ApplicationRecord } from "@/lib/types";

export const metadata: Metadata = {
  title: "Member Portal",
  description:
    "Manage your profile, Passkeys, and track your IBM User Group Jalandhar application stages.",
};

async function DashboardContent({
  searchParams,
}: {
  searchParams: Promise<{ submitted?: string }>;
}) {
  const [session, sp] = await Promise.all([
    requireUser("/dashboard"),
    searchParams,
  ]);
  const { profile } = session;

  const supabase = await createClient();
  const [{ data: apps }, allForms] = await Promise.all([
    supabase
      .from("applications")
      .select("*")
      .eq("user_id", profile.id)
      .order("created_at", { ascending: false }),
    getApplicationForms(),
  ]);

  const dashboardForms = allForms.filter(
    (f) =>
      f.show_on_dashboard &&
      f.is_open &&
      f.allowed_roles.includes(profile.role)
  );

  const applications = (apps ?? []) as unknown as ApplicationRecord[];
  const approvedCount = applications.filter(
    (a) => a.status === "approved"
  ).length;

  return (
    <>
      {/* Band 1: Open Editorial Header + 3-Col Hairline Stats */}
      <section className="border-b border-border-hairline bg-canvas py-14 md:py-20">
        <div className="mx-auto max-w-7xl px-6 md:px-10">
          {sp.submitted === "1" && (
            <div className="mb-8 flex items-center gap-2.5 rounded-xl border border-track-oss/30 bg-track-oss-soft px-4 py-3 text-sm font-medium text-track-oss">
              <CheckCircle size={18} weight="duotone" />
              Your application has been submitted and is queued for review.
            </div>
          )}

          <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
            <div className="flex items-start gap-5">
              <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-2xl border border-border-hairline bg-mist">
                {profile.avatar_url ? (
                  <Image
                    src={profile.avatar_url}
                    alt={profile.full_name}
                    fill
                    className="object-cover"
                    sizes="64px"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center font-display text-xl font-bold text-ink-muted">
                    {profile.full_name[0]}
                  </div>
                )}
              </div>

              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="meta-label text-cobalt">Member Portal</span>
                  <span className="text-border-strong">•</span>
                  <span className="meta-label rounded-full border border-border-hairline bg-surface px-2.5 py-0.5 text-[10px] text-ink">
                    {profile.role}
                  </span>
                  {profile.assigned_track && (
                    <span className="meta-label rounded-full border border-border-hairline bg-surface px-2.5 py-0.5 text-[10px] text-ink-muted">
                      {profile.assigned_track}
                    </span>
                  )}
                </div>

                <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
                  Welcome back, {profile.full_name}
                </h1>
                {profile.email && (
                  <p className="mt-1 text-sm text-ink-muted">{profile.email}</p>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                href="/dashboard/profile"
                className="inline-flex items-center gap-1.5 rounded-full border border-border-hairline bg-surface px-5 py-2.5 text-xs font-medium text-ink transition-colors hover:border-cobalt hover:text-cobalt"
              >
                Edit Profile
              </Link>
              {(profile.role === "campus_lead" || profile.role === "admin") && (
                <>
                  <Link
                    href="/campus/manage"
                    className="inline-flex items-center gap-1.5 rounded-full bg-cobalt px-5 py-2.5 text-xs font-medium text-white transition-colors hover:bg-cobalt-hover"
                  >
                    Manage Campus Group
                  </Link>
                  <Link
                    href="/apply/event_pitch"
                    className="inline-flex items-center gap-1.5 rounded-full border border-cobalt/30 bg-cobalt-soft px-5 py-2.5 text-xs font-medium text-cobalt transition-colors hover:bg-cobalt hover:text-white"
                  >
                    <Lightbulb size={15} weight="duotone" />
                    Pitch Campus Event
                  </Link>
                </>
              )}
              {(profile.role === "admin" || profile.role === "track_lead") && (
                <Link
                  href="/admin/applications"
                  className="inline-flex items-center gap-1.5 rounded-full border border-cobalt/30 bg-cobalt-soft px-5 py-2.5 text-xs font-medium text-cobalt transition-colors hover:bg-cobalt hover:text-white"
                >
                  <ShieldCheck size={15} weight="duotone" />
                  Open Console
                </Link>
              )}
              <Link
                href="/apply"
                className="inline-flex items-center gap-1.5 rounded-full border border-border-hairline bg-surface px-5 py-2.5 text-xs font-medium text-ink transition-colors hover:border-border-strong"
              >
                Browse Forms
                <ArrowRight size={13} weight="bold" />
              </Link>
            </div>
          </div>

          {/* 3-Column Open Hairline Summary */}
          <div className="mt-12 grid grid-cols-1 divide-y divide-border-hairline border-y border-border-hairline sm:grid-cols-3 sm:divide-x sm:divide-y-0">
            <div className="py-5 sm:pr-8">
              <span className="meta-label text-ink-subtle">
                Total Submissions
              </span>
              <p className="mt-2 font-display text-3xl font-bold text-ink">
                {applications.length}
              </p>
            </div>
            <div className="py-5 sm:px-8">
              <span className="meta-label text-ink-subtle">Approved</span>
              <p className="mt-2 font-display text-3xl font-bold text-track-oss">
                {approvedCount}
              </p>
            </div>
            <div className="py-5 sm:pl-8">
              <span className="meta-label text-ink-subtle">Access Role</span>
              <p className="mt-2 font-display text-3xl font-bold capitalize text-cobalt">
                {profile.role.replace("_", " ")}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Band 2: Two-Column Workspace (Applications 8-col + Security & Quick Links 4-col) */}
      <section className="bg-mist py-16 md:py-20">
        <div className="mx-auto max-w-7xl px-6 md:px-10">
          <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12">
            {/* Applications Grid (8 cols) */}
            <div className="lg:col-span-8">
              <div className="flex items-end justify-between gap-4 pb-6">
                <div>
                  <span className="meta-label text-cobalt">Submissions</span>
                  <h2 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-ink">
                    Your Applications
                  </h2>
                </div>
                <Link
                  href="/apply"
                  className="inline-flex items-center gap-1 text-xs font-medium text-cobalt hover:underline"
                >
                  New submission
                  <ArrowRight size={12} weight="bold" />
                </Link>
              </div>

              {applications.length === 0 ? (
                <div className="bg-blueprint-dots rounded-2xl border border-border-hairline bg-surface p-10 text-center">
                  <p className="font-display text-xl font-semibold text-ink">
                    No applications submitted yet.
                  </p>
                  <p className="mx-auto mt-2 max-w-md text-sm text-ink-muted">
                    Propose a technical talk for an upcoming Jalandhar meetup,
                    volunteer with the chapter, or apply as a Campus Lead.
                  </p>
                  <div className="mt-6 flex flex-wrap justify-center gap-3">
                    <Link
                      href="/apply/cfp"
                      className="inline-flex items-center gap-1.5 rounded-full bg-cobalt px-5 py-2.5 text-xs font-medium text-white hover:bg-cobalt-hover"
                    >
                      <MicrophoneStage size={15} weight="duotone" />
                      Submit a Talk (CFP)
                    </Link>
                    <Link
                      href="/apply"
                      className="inline-flex items-center gap-1.5 rounded-full border border-border-hairline bg-canvas px-5 py-2.5 text-xs font-medium text-ink hover:border-border-strong"
                    >
                      All Forms
                    </Link>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                  {applications.map((app) => {
                    const st = STAGE_MAP[app.status] ?? STAGE_MAP.submitted;
                    return (
                      <SpotlightCard
                        key={app.id}
                        spotlightColor="rgba(15, 98, 254, 0.05)"
                        className="flex flex-col justify-between rounded-2xl border border-border-hairline bg-surface p-6"
                      >
                        <div>
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <span className="meta-label text-ink">
                                {app.form_type.replace(/_/g, " ")}
                              </span>
                              {app.track && (
                                <span className="meta-label rounded-full border border-border-hairline bg-canvas px-2 py-0.5 text-[10px] text-ink-muted">
                                  {app.track}
                                </span>
                              )}
                            </div>

                            <span
                              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${st.badgeClass}`}
                            >
                              <span
                                className={`h-1.5 w-1.5 rounded-full ${st.dotClass}`}
                              />
                              {st.label}
                            </span>
                          </div>

                          <div className="mt-4 space-y-2 text-xs text-ink-muted">
                            {Object.entries(app.payload ?? {})
                              .slice(0, 2)
                              .map(([k, v]) => (
                                <div
                                  key={k}
                                  className="rounded-xl bg-canvas px-3 py-2"
                                >
                                  <span className="meta-label block text-[10px] text-ink-subtle">
                                    {k.replace(/_/g, " ")}
                                  </span>
                                  <p className="mt-0.5 line-clamp-2 text-ink">
                                    {v}
                                  </p>
                                </div>
                              ))}
                          </div>

                          <div className="mt-4 border-t border-border-hairline pt-4">
                            <span className="meta-label mb-2.5 block text-[10px] text-ink-subtle">
                              Review Timeline
                            </span>
                            <ApplicationTimeline
                              timeline={app.timeline}
                              fallbackStatus={app.status}
                              createdAt={app.created_at}
                            />
                          </div>
                        </div>

                        <div className="mt-4 flex items-center justify-between border-t border-border-hairline pt-3">
                          <span className="meta-label text-[10px] text-ink-subtle">
                            {new Date(app.created_at).toLocaleDateString(
                              "en-IN"
                            )}
                          </span>
                          <Link
                            href={`/apply/${app.form_type}`}
                            className="text-xs font-semibold text-cobalt hover:underline"
                          >
                            Full details →
                          </Link>
                        </div>
                      </SpotlightCard>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Right Sidebar: Passkeys + Quick Links (4 cols) */}
            <div className="space-y-6 lg:col-span-4">
              <PasskeyManager />

              <div className="bg-blueprint-dots rounded-2xl border border-border-hairline bg-surface p-6">
                <span className="meta-label text-ink-subtle">
                  Available For Your Role ({profile.role})
                </span>
                <div className="mt-4 space-y-2.5">
                  {dashboardForms.map((f) => (
                    <Link
                      key={f.type}
                      href={`/apply/${f.type}`}
                      className="flex items-center justify-between rounded-xl border border-cobalt/20 bg-cobalt-soft px-4 py-3 text-xs font-medium text-cobalt transition-colors hover:bg-cobalt hover:text-white"
                    >
                      <span>{f.title}</span>
                      <ArrowRight size={13} weight="bold" />
                    </Link>
                  ))}
                  <Link
                    href="/events"
                    className="flex items-center justify-between rounded-xl border border-border-hairline bg-canvas px-4 py-3 text-xs font-medium text-ink transition-colors hover:border-cobalt hover:text-cobalt"
                  >
                    <span className="inline-flex items-center gap-2">
                      <CalendarBlank
                        size={15}
                        weight="duotone"
                        className="text-cobalt"
                      />
                      Upcoming Events
                    </span>
                    <ArrowRight size={13} weight="bold" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

export default function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ submitted?: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-6 py-16 md:px-10">
          <div className="h-56 animate-pulse rounded-2xl bg-surface" />
        </div>
      }
    >
      <DashboardContent searchParams={searchParams} />
    </Suspense>
  );
}
