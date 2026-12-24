import { Suspense } from "react";
import fs from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Lock,
  ShieldCheck,
  SignIn,
} from "@phosphor-icons/react/dist/ssr";
import { getApplicationFormByType } from "@/lib/data";
import { getCurrentUserWithProfile } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { STAGE_MAP } from "@/lib/application-stages";
import ApplyFormClient from "@/components/ApplyFormClient";
import ApplicationTimeline from "@/components/ApplicationTimeline";
import type { ApplicationRecord } from "@/lib/types";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ type: string }>;
}): Promise<Metadata> {
  const { type } = await params;
  const form = await getApplicationFormByType(type);
  if (!form) return { title: "Application Not Found" };

  const safeType = type.replace(/[^a-zA-Z0-9_-]/g, "");
  const customImagePath = path.join(
    process.cwd(),
    "public",
    "applications",
    `${safeType}.png`
  );
  const ogImage = fs.existsSync(customImagePath)
    ? `/applications/${safeType}.png`
    : "/og-image.png";

  return {
    title: form.title,
    description: form.description,
    openGraph: {
      title: form.title,
      description: form.description,
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: form.title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: form.title,
      description: form.description,
      images: [ogImage],
    },
  };
}

async function ApplyFormLoader({
  params,
}: {
  params: Promise<{ type: string }>;
}) {
  const { type } = await params;
  const [form, session] = await Promise.all([
    getApplicationFormByType(type),
    getCurrentUserWithProfile(),
  ]);

  if (!form) {
    notFound();
  }

  let existingApp: ApplicationRecord | null = null;
  if (session) {
    const supabase = await createClient();
    const { data } = await supabase
      .from("applications")
      .select(
        "id, form_type, track, status, payload, reviewer_notes, timeline, created_at"
      )
      .eq("form_type", form.type)
      .eq("user_id", session.userId)
      .maybeSingle();
    existingApp = (data as unknown as ApplicationRecord) ?? null;
  }

  const userRole = session?.profile.role ?? null;
  const isAllowed = userRole ? form.allowed_roles.includes(userRole) : false;

  return (
    <div className="mt-8 grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
      {/* Left 5 Columns: Form Info & Review Stages */}
      <div className="space-y-6 lg:col-span-5">
        <div className="rounded-2xl border border-border-hairline bg-surface p-6 md:p-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span
              className={`meta-label rounded-full px-3 py-1 text-[10px] ${
                form.is_open
                  ? "bg-track-oss-soft text-track-oss"
                  : "bg-status-closed-bg text-status-closed-text"
              }`}
            >
              {form.is_open ? "Open for Submissions" : "Currently Closed"}
            </span>
            <span className="meta-label text-[10px] text-ink-subtle">
              {form.type.replace(/_/g, " ")}
            </span>
          </div>

          <h1 className="mt-4 font-display text-3xl font-bold tracking-tight text-ink">
            {form.title}
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-ink-muted">
            {form.description}
          </p>

          <div className="mt-6 border-t border-border-hairline pt-4">
            <span className="meta-label block text-[10px] text-ink-subtle">
              Eligible Roles
            </span>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {form.allowed_roles.map((r) => (
                <span
                  key={r}
                  className="rounded-full border border-border-hairline bg-canvas px-2.5 py-0.5 font-mono text-[11px] text-ink-muted"
                >
                  {r}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="bg-blueprint-dots rounded-2xl border border-border-hairline bg-surface p-6">
          <span className="meta-label text-cobalt">Review Process</span>
          <p className="mt-2 text-xs leading-relaxed text-ink-muted">
            Every submission moves through tracked stages: Submitted → Under
            Review → Technical / Interview → Final Decision. One submission per
            account.
          </p>
        </div>
      </div>

      {/* Right 7 Columns: Existing Tracker OR Form */}
      <div className="rounded-2xl border border-border-hairline bg-surface p-6 md:p-8 lg:col-span-7">
        {existingApp ? (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-hairline pb-4">
              <div>
                <span className="meta-label text-cobalt">
                  Application Submitted
                </span>
                <h2 className="mt-1 font-display text-xl font-bold text-ink">
                  Track Your Progress
                </h2>
              </div>

              <span
                className={`meta-label rounded-full border px-3 py-1 text-[10px] ${
                  (STAGE_MAP[existingApp.status] ?? STAGE_MAP.submitted)
                    .badgeClass
                }`}
              >
                {(STAGE_MAP[existingApp.status] ?? STAGE_MAP.submitted).label}
              </span>
            </div>

            <div>
              <span className="meta-label mb-3 block text-[10px] text-ink-subtle">
                Status Timeline
              </span>
              <ApplicationTimeline
                timeline={existingApp.timeline}
                fallbackStatus={existingApp.status}
                createdAt={existingApp.created_at}
              />
            </div>

            <div className="space-y-2 border-t border-border-hairline pt-4">
              <span className="meta-label block text-[10px] text-ink-subtle">
                Your Submitted Details
              </span>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {Object.entries(existingApp.payload ?? {}).map(([k, v]) => (
                  <div key={k} className="rounded-xl bg-canvas p-3 text-xs">
                    <span className="meta-label block text-[10px] text-ink-subtle">
                      {k.replace(/_/g, " ")}
                    </span>
                    <p className="mt-1 whitespace-pre-line text-ink">{v}</p>
                  </div>
                ))}
              </div>
            </div>

            <Link
              href="/dashboard"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-cobalt hover:underline"
            >
              View all applications in Member Portal
              <ArrowRight size={12} weight="bold" />
            </Link>
          </div>
        ) : !form.is_open ? (
          <div className="flex items-start gap-3 rounded-xl border border-border-hairline bg-canvas p-5 text-sm text-ink-muted">
            <Lock
              size={18}
              weight="duotone"
              className="mt-0.5 shrink-0 text-ink-subtle"
            />
            <div>
              <p className="font-medium text-ink">
                This form is currently closed.
              </p>
              <p className="mt-1 text-xs">
                Organisers open and close forms from the Admin Console as
                cohorts rotate.
              </p>
            </div>
          </div>
        ) : !session ? (
          <div className="rounded-xl border border-border-hairline bg-canvas p-6 text-center">
            <p className="text-sm font-medium text-ink">
              Sign in to submit this application.
            </p>
            <p className="mt-1 text-xs text-ink-muted">
              Your account will be linked so you can track review updates in
              your portal.
            </p>
            <Link
              href={`/login?next=${encodeURIComponent(`/apply/${type}`)}`}
              className="mt-5 inline-flex items-center gap-2 rounded-full bg-ink px-6 py-2.5 text-xs font-medium text-white hover:bg-cobalt"
            >
              <SignIn size={15} weight="bold" />
              Sign in
            </Link>
          </div>
        ) : !isAllowed ? (
          <div className="flex items-start gap-3 rounded-xl border border-track-cloud/30 bg-track-cloud-soft p-5 text-sm text-track-cloud">
            <ShieldCheck
              size={18}
              weight="duotone"
              className="mt-0.5 shrink-0"
            />
            <div>
              <p className="font-semibold">Role eligibility required</p>
              <p className="mt-1 text-xs">
                Your current role is{" "}
                <code className="font-mono font-bold">{userRole}</code>. This
                form is restricted to:{" "}
                <code className="font-mono font-bold">
                  {form.allowed_roles.join(", ")}
                </code>
                .
              </p>
            </div>
          </div>
        ) : (
          <ApplyFormClient
            formType={form.type}
            fields={Array.isArray(form.fields) ? form.fields : []}
            includeTrack={form.include_track ?? true}
          />
        )}
      </div>
    </div>
  );
}

export default function ApplyTypePage({
  params,
}: {
  params: Promise<{ type: string }>;
}) {
  return (
    <section className="bg-canvas py-12 md:py-16">
      <div className="mx-auto max-w-7xl px-6 md:px-10">
        <Link
          href="/apply"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-muted transition-colors hover:text-ink"
        >
          <ArrowLeft size={15} weight="bold" />
          All applications
        </Link>

        <Suspense
          fallback={
            <div className="mt-8 h-96 animate-pulse rounded-2xl border border-border-hairline bg-surface" />
          }
        >
          <ApplyFormLoader params={params} />
        </Suspense>
      </div>
    </section>
  );
}
