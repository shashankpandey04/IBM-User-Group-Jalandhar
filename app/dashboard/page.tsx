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
import OfferLetterCard from "@/components/offers/OfferLetterCard";
import SpotlightCard from "@/components/SpotlightCard";
import ApplicationTimeline from "@/components/ApplicationTimeline";
import { STAGE_MAP } from "@/lib/application-stages";
import type { ApplicationRecord, OfferLetter } from "@/lib/types";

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
  const [{ data: apps }, allForms, { data: offerRows }] = await Promise.all([
    supabase
      .from("applications")
      .select("*")
      .eq("user_id", profile.id)
      .order("created_at", { ascending: false }),
    getApplicationForms(),
    supabase
      .from("offer_letters")
      .select("*, leader_groups(id, name, slug)")
      .or(
        profile.email
          ? `recipient_profile_id.eq.${profile.id},recipient_email.ilike.${profile.email}`
          : `recipient_profile_id.eq.${profile.id}`
      )
      .order("created_at", { ascending: false }),
  ]);

  const dashboardForms = allForms.filter(
    (f) =>
      f.show_on_dashboard &&
      f.is_open &&
      f.allowed_roles.includes(profile.role)
  );

  const applications = (apps ?? []) as unknown as ApplicationRecord[];
  const offers = (offerRows ?? []) as unknown as OfferLetter[];
  const pendingOffersCount = offers.filter((o) => o.status === "pending").length;
  const approvedCount = applications.filter(
    (a) => a.status === "approved"
  ).length;

  return (
    <>
      {/* Band 1: Warm Sticker Header + 3-Col Summary */}
      <section className="border-b border-[#E8E3D9] bg-[#FAF8F5] py-12 md:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          {sp.submitted === "1" && (
            <div className="mb-8 flex items-center gap-2.5 rounded-2xl border-[1.5px] border-[#1A1918] bg-[#D7F0E0] px-4 py-3 text-sm font-bold text-[#19472B] shadow-[2px_2px_0px_#1A1918]">
              <CheckCircle size={18} weight="duotone" />
              Your application has been submitted and is queued for review.
            </div>
          )}

          <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
            <div className="flex items-start gap-5">
              <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-2xl border-[1.5px] border-[#1A1918] bg-white shadow-[2px_2px_0px_#1A1918]">
                {profile.avatar_url ? (
                  <Image
                    src={profile.avatar_url}
                    alt={profile.full_name}
                    fill
                    className="object-cover"
                    sizes="64px"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-[#E8E0FF] font-display text-xl font-bold text-[#382273]">
                    {profile.full_name[0]}
                  </div>
                )}
              </div>

              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex rounded-full border border-[#1A1918] bg-[#FFD866] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#2B2308]">
                    Member Portal
                  </span>
                  <span className="rounded-full border border-[#E5DFD5] bg-white px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase text-[#1A1918]">
                    {profile.role}
                  </span>
                  {profile.assigned_track && (
                    <span className="rounded-full border border-[#E5DFD5] bg-white px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[#5E5A54]">
                      {profile.assigned_track}
                    </span>
                  )}
                </div>

                <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-[#1A1918] sm:text-4xl">
                  Welcome back, {profile.full_name}
                </h1>
                {profile.email && (
                  <p className="mt-1 text-sm text-[#5E5A54]">{profile.email}</p>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <Link
                href="/dashboard/profile"
                className="inline-flex items-center gap-1.5 rounded-full border-[1.5px] border-[#1A1918]/20 bg-white px-4 py-2 text-xs font-bold text-[#1A1918] transition-all hover:border-[#1A1918] hover:shadow-[2px_2px_0px_#1A1918]"
              >
                Edit Profile
              </Link>
              {(profile.role === "campus_lead" || profile.role === "admin") && (
                <>
                  <Link
                    href="/campus/manage"
                    className="inline-flex items-center gap-1.5 rounded-full border-[1.5px] border-[#1A1918] bg-[#F05A3E] px-5 py-2 text-xs font-bold text-white shadow-[2px_2px_0px_#1A1918] hover:bg-[#D9482D]"
                  >
                    Manage Campus Group
                  </Link>
                  <Link
                    href="/apply/event_pitch"
                    className="inline-flex items-center gap-1.5 rounded-full border-[1.5px] border-[#1A1918] bg-[#FFD866] px-4 py-2 text-xs font-bold text-[#2B2308] shadow-[2px_2px_0px_#1A1918]"
                  >
                    <Lightbulb size={15} weight="duotone" />
                    Pitch Campus Event
                  </Link>
                </>
              )}
              {(profile.role === "admin" || profile.role === "track_lead") && (
                <Link
                  href="/admin/applications"
                  className="inline-flex items-center gap-1.5 rounded-full border-[1.5px] border-[#1A1918] bg-[#E8E0FF] px-4 py-2 text-xs font-bold text-[#382273] shadow-[2px_2px_0px_#1A1918]"
                >
                  <ShieldCheck size={15} weight="duotone" />
                  Open Console
                </Link>
              )}
              <Link
                href="/apply"
                className="inline-flex items-center gap-1.5 rounded-full border-[1.5px] border-[#1A1918]/20 bg-white px-4 py-2 text-xs font-bold text-[#1A1918] transition-all hover:border-[#1A1918]"
              >
                Browse Forms
                <ArrowRight size={13} weight="bold" />
              </Link>
            </div>
          </div>

          {/* 3-Column Sticker Summary */}
          <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border-[1.5px] border-[#E5DFD5] bg-white p-5">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#8B857C]">
                Total Submissions
              </span>
              <p className="mt-1.5 font-display text-3xl font-extrabold text-[#1A1918] tabular-nums">
                {applications.length}
              </p>
            </div>
            <div className="rounded-2xl border-[1.5px] border-[#E5DFD5] bg-white p-5">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#8B857C]">
                Approved
              </span>
              <p className="mt-1.5 font-display text-3xl font-extrabold text-[#19472B] tabular-nums">
                {approvedCount}
              </p>
            </div>
            <div className="rounded-2xl border-[1.5px] border-[#E5DFD5] bg-white p-5">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#8B857C]">
                Access Role
              </span>
              <p className="mt-1.5 font-display text-3xl font-extrabold capitalize text-[#F05A3E]">
                {profile.role.replace("_", " ")}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Band 2: Two-Column Workspace (Applications 8-col + Security & Quick Links 4-col) */}
      <section className="bg-[#FAF8F5] py-12 md:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
            {/* Left Workspace (8 cols): Offer Letters + Applications */}
            <div className="space-y-10 lg:col-span-8">
              {offers.length > 0 && (
                <div>
                  <div className="flex flex-wrap items-end justify-between gap-4 pb-4">
                    <div>
                      <span className="inline-flex rounded-full border border-[#1A1918] bg-[#FFD866] px-3 py-0.5 text-[11px] font-bold text-[#2B2308]">
                        Official Appointments
                        {pendingOffersCount > 0
                          ? ` · ${pendingOffersCount} Pending Signature`
                          : ""}
                      </span>
                      <h2 className="mt-2 font-display text-2xl font-extrabold tracking-tight text-[#1A1918]">
                        Your Offer Letters
                      </h2>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    {offers.map((offer) => (
                      <OfferLetterCard key={offer.id} offer={offer} />
                    ))}
                  </div>
                </div>
              )}

              <div>
                <div className="flex items-end justify-between gap-4 pb-5">
                <div>
                  <span className="inline-flex rounded-full bg-[#DCEEFF] px-3 py-0.5 text-[11px] font-bold text-[#143B66]">
                    Submissions
                  </span>
                  <h2 className="mt-2 font-display text-2xl font-extrabold tracking-tight text-[#1A1918]">
                    Your Applications
                  </h2>
                </div>
                <Link
                  href="/apply"
                  className="inline-flex items-center gap-1 text-xs font-bold text-[#F05A3E] hover:underline"
                >
                  New submission
                  <ArrowRight size={12} weight="bold" />
                </Link>
              </div>

              {applications.length === 0 ? (
                <div className="rounded-3xl border-[1.5px] border-dashed border-[#1A1918]/25 bg-white p-10 text-center">
                  <p className="font-display text-xl font-bold text-[#1A1918]">
                    No applications submitted yet.
                  </p>
                  <p className="mx-auto mt-2 max-w-md text-sm text-[#5E5A54]">
                    Propose a technical talk for an upcoming Jalandhar meetup,
                    volunteer with a chapter, or apply as a Campus Lead.
                  </p>
                  <div className="mt-6 flex flex-wrap justify-center gap-3">
                    <Link
                      href="/apply/cfp"
                      className="inline-flex items-center gap-1.5 rounded-full border-[1.5px] border-[#1A1918] bg-[#F05A3E] px-5 py-2.5 text-xs font-bold text-white shadow-[2px_2px_0px_#1A1918] hover:bg-[#D9482D]"
                    >
                      <MicrophoneStage size={15} weight="duotone" />
                      Submit a Talk (CFP)
                    </Link>
                    <Link
                      href="/apply"
                      className="inline-flex items-center gap-1.5 rounded-full border-[1.5px] border-[#1A1918]/20 bg-[#FAF8F5] px-5 py-2.5 text-xs font-bold text-[#1A1918] hover:border-[#1A1918]"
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
                      <div
                        key={app.id}
                        className="flex flex-col justify-between rounded-2xl border-[1.5px] border-[#E5DFD5] bg-white p-6 transition-all hover:border-[#1A1918] hover:shadow-[4px_4px_0px_#1A1918]"
                      >
                        <div>
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <span className="font-mono text-xs font-bold uppercase text-[#1A1918]">
                                {app.form_type.replace(/_/g, " ")}
                              </span>
                              {app.track && (
                                <span className="rounded-full border border-[#E5DFD5] bg-[#FAF8F5] px-2 py-0.5 font-mono text-[10px] font-semibold text-[#5E5A54]">
                                  {app.track}
                                </span>
                              )}
                            </div>

                            <span
                              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${st.badgeClass}`}
                            >
                              <span
                                className={`h-1.5 w-1.5 rounded-full ${st.dotClass}`}
                              />
                              {st.label}
                            </span>
                          </div>

                          <div className="mt-4 space-y-2 text-xs text-[#5E5A54]">
                            {Object.entries(app.payload ?? {})
                              .slice(0, 2)
                              .map(([k, v]) => (
                                <div
                                  key={k}
                                  className="rounded-xl bg-[#FAF8F5] px-3 py-2"
                                >
                                  <span className="block text-[10px] font-bold uppercase tracking-wider text-[#8B857C]">
                                    {k.replace(/_/g, " ")}
                                  </span>
                                  <p className="mt-0.5 line-clamp-2 text-[#1A1918]">
                                    {v}
                                  </p>
                                </div>
                              ))}
                          </div>

                          <div className="mt-4 border-t border-[#E8E3D9] pt-4">
                            <span className="mb-2.5 block text-[10px] font-bold uppercase tracking-wider text-[#8B857C]">
                              Review Timeline
                            </span>
                            <ApplicationTimeline
                              timeline={app.timeline}
                              fallbackStatus={app.status}
                              createdAt={app.created_at}
                            />
                          </div>
                        </div>

                        <div className="mt-4 flex items-center justify-between border-t border-[#E8E3D9] pt-3">
                          <span className="font-mono text-[10px] text-[#8B857C]">
                            {new Date(app.created_at).toLocaleDateString(
                              "en-IN"
                            )}
                          </span>
                          <Link
                            href={`/apply/${app.form_type}`}
                            className="text-xs font-bold text-[#F05A3E] hover:underline"
                          >
                            Full details →
                          </Link>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
              </div>
            </div>

            {/* Right Sidebar: Passkeys + Quick Links (4 cols) */}
            <div className="space-y-6 lg:col-span-4">
              <PasskeyManager />

              <div className="rounded-3xl border-[1.5px] border-[#E5DFD5] bg-white p-6">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#8B857C]">
                  Available For Your Role ({profile.role})
                </span>
                <div className="mt-4 space-y-2.5">
                  {dashboardForms.map((f) => (
                    <Link
                      key={f.type}
                      href={`/apply/${f.type}`}
                      className="flex items-center justify-between rounded-2xl border-[1.5px] border-[#1A1918] bg-[#FFF0EC] px-4 py-3 text-xs font-bold text-[#F05A3E] transition-all hover:bg-[#F05A3E] hover:text-white"
                    >
                      <span>{f.title}</span>
                      <ArrowRight size={13} weight="bold" />
                    </Link>
                  ))}
                  <Link
                    href="/events"
                    className="flex items-center justify-between rounded-2xl border border-[#E5DFD5] bg-[#FAF8F5] px-4 py-3 text-xs font-bold text-[#1A1918] transition-colors hover:border-[#1A1918]"
                  >
                    <span className="inline-flex items-center gap-2">
                      <CalendarBlank
                        size={15}
                        weight="duotone"
                        className="text-[#F05A3E]"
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
