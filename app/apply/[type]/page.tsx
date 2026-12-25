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
      .select("*")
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
        <div className="rounded-3xl border-[1.5px] border-[#1A1918] bg-white p-6 shadow-[4px_4px_0px_#1A1918] md:p-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span
              className={`rounded-full border px-3 py-1 text-[11px] font-bold ${
                form.is_open
                  ? "border-[#19472B]/20 bg-[#D7F0E0] text-[#19472B]"
                  : "border-[#E5DFD5] bg-[#FAF8F5] text-[#5E5A54]"
              }`}
            >
              {form.is_open ? "Open for Submissions" : "Currently Closed"}
            </span>
            <span className="font-mono text-[10px] font-bold uppercase text-[#8B857C]">
              {form.type.replace(/_/g, " ")}
            </span>
          </div>

          <h1 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-[#1A1918]">
            {form.title}
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[#5E5A54]">
            {form.description}
          </p>

          <div className="mt-6 border-t border-[#E8E3D9] pt-4">
            <span className="block text-[10px] font-bold uppercase tracking-wider text-[#8B857C]">
              Eligible Roles
            </span>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {form.allowed_roles.map((r) => (
                <span
                  key={r}
                  className="rounded-full border border-[#E5DFD5] bg-[#FAF8F5] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[#5E5A54]"
                >
                  {r}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="rounded-3xl border-[1.5px] border-[#1A1918]/15 bg-[#FFD866] p-6">
          <span className="text-xs font-extrabold uppercase tracking-wider text-[#2B2308]">
            Review Process
          </span>
          <p className="mt-2 text-xs leading-relaxed text-[#2B2308]/85">
            Every submission moves through tracked stages: Submitted → Under
            Review → Technical / Interview → Final Decision. One submission per
            account.
          </p>
        </div>
      </div>

      {/* Right 7 Columns: Existing Tracker OR Form */}
      <div className="rounded-3xl border-[1.5px] border-[#E5DFD5] bg-white p-6 md:p-8 lg:col-span-7">
        {existingApp ? (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E8E3D9] pb-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-[#F05A3E]">
                  Application Submitted
                </span>
                <h2 className="mt-1 font-display text-xl font-bold text-[#1A1918]">
                  Track Your Progress
                </h2>
              </div>

              <span
                className={`rounded-full border px-3 py-1 text-[11px] font-bold ${
                  (STAGE_MAP[existingApp.status] ?? STAGE_MAP.submitted)
                    .badgeClass
                }`}
              >
                {(STAGE_MAP[existingApp.status] ?? STAGE_MAP.submitted).label}
              </span>
            </div>

            <div>
              <span className="mb-3 block text-[10px] font-bold uppercase tracking-wider text-[#8B857C]">
                Status Timeline
              </span>
              <ApplicationTimeline
                timeline={existingApp.timeline}
                fallbackStatus={existingApp.status}
                createdAt={existingApp.created_at}
              />
            </div>

            <div className="space-y-2 border-t border-[#E8E3D9] pt-4">
              <span className="block text-[10px] font-bold uppercase tracking-wider text-[#8B857C]">
                Your Submitted Details
              </span>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {Object.entries(existingApp.payload ?? {}).map(([k, v]) => (
                  <div key={k} className="rounded-xl bg-[#FAF8F5] p-3 text-xs">
                    <span className="block text-[10px] font-bold uppercase tracking-wider text-[#8B857C]">
                      {k.replace(/_/g, " ")}
                    </span>
                    {typeof v === "string" && v.startsWith("https://") ? (
                      <a
                        href={v}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-1 inline-flex items-center gap-1 font-bold text-[#F05A3E] hover:underline"
                      >
                        Open Attached File / Link ↗
                      </a>
                    ) : (
                      <p className="mt-1 whitespace-pre-line text-[#1A1918]">{v}</p>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <Link
              href="/dashboard"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#F05A3E] hover:underline"
            >
              View all applications in Member Portal
              <ArrowRight size={12} weight="bold" />
            </Link>
          </div>
        ) : !form.is_open ? (
          <div className="flex items-start gap-3 rounded-2xl border border-[#E5DFD5] bg-[#FAF8F5] p-5 text-sm text-[#5E5A54]">
            <Lock
              size={18}
              weight="duotone"
              className="mt-0.5 shrink-0 text-[#8B857C]"
            />
            <div>
              <p className="font-bold text-[#1A1918]">
                This form is currently closed.
              </p>
              <p className="mt-1 text-xs">
                Organisers open and close forms from the Console as cohorts
                rotate.
              </p>
            </div>
          </div>
        ) : !session ? (
          <div className="rounded-2xl border border-[#E5DFD5] bg-[#FAF8F5] p-6 text-center">
            <p className="text-sm font-bold text-[#1A1918]">
              Sign in to submit this application.
            </p>
            <p className="mt-1 text-xs text-[#5E5A54]">
              Your account will be linked so you can track review updates in
              your portal.
            </p>
            <Link
              href={`/login?next=${encodeURIComponent(`/apply/${type}`)}`}
              className="mt-5 inline-flex items-center gap-2 rounded-full border-[1.5px] border-[#1A1918] bg-[#F05A3E] px-6 py-2.5 text-xs font-bold text-white shadow-[2px_2px_0px_#1A1918] hover:bg-[#D9482D]"
            >
              <SignIn size={15} weight="bold" />
              Sign in
            </Link>
          </div>
        ) : !isAllowed ? (
          <div className="flex items-start gap-3 rounded-2xl border border-[#da1e28]/30 bg-[#fff1f1] p-5 text-sm text-[#da1e28]">
            <ShieldCheck
              size={18}
              weight="duotone"
              className="mt-0.5 shrink-0"
            />
            <div>
              <p className="font-bold">Role eligibility required</p>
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
    <section className="bg-[#FAF8F5] py-12 md:py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <Link
          href="/apply"
          className="inline-flex items-center gap-1.5 rounded-full border border-[#E5DFD5] bg-white px-4 py-1.5 text-xs font-bold text-[#1A1918] transition-colors hover:border-[#1A1918]"
        >
          <ArrowLeft size={14} weight="bold" />
          All applications
        </Link>

        <Suspense
          fallback={
            <div className="mt-8 h-96 animate-pulse rounded-3xl border border-[#E5DFD5] bg-white" />
          }
        >
          <ApplyFormLoader params={params} />
        </Suspense>
      </div>
    </section>
  );
}
