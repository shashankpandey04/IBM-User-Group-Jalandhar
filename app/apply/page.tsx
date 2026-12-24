import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle,
  Lock,
  ShieldCheck,
  SignIn,
} from "@phosphor-icons/react/dist/ssr";
import { getApplicationForms } from "@/lib/data";
import { getCurrentUserWithProfile } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { STAGE_MAP } from "@/lib/application-stages";
import SpotlightCard from "@/components/SpotlightCard";
import type { ApplicationRecord } from "@/lib/types";

export const metadata: Metadata = {
  title: "Apply & Track Applications",
  description:
    "Submit speaker proposals (CFP), Campus Lead applications, or volunteer applications for IBM User Group Jalandhar and track your review timeline.",
};

async function ApplyHubContent() {
  const [allForms, session] = await Promise.all([
    getApplicationForms(),
    getCurrentUserWithProfile(),
  ]);

  const forms = allForms.filter((f) => f.show_on_public && !f.group_id);
  const userRole = session?.profile.role ?? null;

  let myApps: ApplicationRecord[] = [];
  if (session) {
    const supabase = await createClient();
    const { data } = await supabase
      .from("applications")
      .select("id, form_type, status, created_at")
      .eq("user_id", session.userId)
      .order("created_at", { ascending: false });
    myApps = (data ?? []) as unknown as ApplicationRecord[];
  }

  const submittedMap = new Map(myApps.map((a) => [a.form_type, a]));

  return (
    <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12">
      {/* Left 8 Columns: Public Application Forms */}
      <div className="lg:col-span-8">
        <span className="inline-flex rounded-full border border-[#1A1918]/15 bg-[#D7F0E0] px-3 py-0.5 text-[11px] font-bold text-[#19472B]">
          Open Calls
        </span>
        <h2 className="mt-2 font-display text-2xl font-extrabold tracking-tight text-[#1A1918]">
          Available Applications ({forms.length})
        </h2>

        {forms.length === 0 ? (
          <div className="mt-6 rounded-3xl border-[1.5px] border-dashed border-[#1A1918]/25 bg-white p-10 text-center text-sm text-[#5E5A54]">
            No public application forms are currently listed. Sign in to check
            your Member Portal for role-specific forms.
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
            {forms.map((form) => {
              const existing = submittedMap.get(form.type);
              const existingStage = existing
                ? (STAGE_MAP[existing.status] ?? STAGE_MAP.submitted)
                : null;
              const roleAllowed =
                !userRole || form.allowed_roles.includes(userRole);
              const canApply = !existing && form.is_open && roleAllowed;

              return (
                <div
                  key={form.type}
                  className="flex flex-col justify-between rounded-2xl border-[1.5px] border-[#E5DFD5] bg-white p-6 transition-all hover:-translate-x-0.5 hover:-translate-y-0.5 hover:border-[#1A1918] hover:shadow-[4px_4px_0px_#1A1918]"
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      {existingStage ? (
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${existingStage.badgeClass}`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${existingStage.dotClass}`}
                          />
                          Applied · {existingStage.label}
                        </span>
                      ) : (
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${
                            form.is_open
                              ? "border-[#19472B]/20 bg-[#D7F0E0] text-[#19472B]"
                              : "border-[#E5DFD5] bg-[#FAF8F5] text-[#5E5A54]"
                          }`}
                        >
                          {form.is_open ? (
                            <CheckCircle size={12} weight="duotone" />
                          ) : (
                            <Lock size={12} weight="duotone" />
                          )}
                          {form.is_open ? "Open" : "Closed"}
                        </span>
                      )}

                      <span className="font-mono text-[10px] font-bold uppercase text-[#8B857C]">
                        {form.type.replace(/_/g, " ")}
                      </span>
                    </div>

                    <h3 className="mt-4 font-display text-xl font-bold tracking-tight text-[#1A1918]">
                      {form.title}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-[#5E5A54]">
                      {form.description}
                    </p>

                    <div className="mt-4 flex flex-wrap items-center gap-1">
                      <span className="mr-1 text-[10px] font-bold uppercase tracking-wider text-[#8B857C]">
                        Eligible:
                      </span>
                      {form.allowed_roles.map((r) => (
                        <span
                          key={r}
                          className="rounded-full border border-[#E5DFD5] bg-[#FAF8F5] px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[#5E5A54]"
                        >
                          {r}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="mt-6 flex items-center justify-between border-t border-[#E8E3D9] pt-4">
                    {existing ? (
                      <span className="text-xs font-semibold text-[#5E5A54]">
                        Already submitted
                      </span>
                    ) : !form.is_open ? (
                      <span className="text-xs text-[#8B857C]">Paused</span>
                    ) : userRole && !roleAllowed ? (
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#da1e28]">
                        <ShieldCheck size={13} weight="duotone" />
                        Role restricted
                      </span>
                    ) : (
                      <span className="text-xs font-medium text-[#5E5A54]">
                        {session ? "Eligible" : "Sign in to apply"}
                      </span>
                    )}

                    <Link
                      href={`/apply/${form.type}`}
                      className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-bold transition-all ${
                        existing
                          ? "border border-[#1A1918] bg-[#FFD866] text-[#2B2308] shadow-[2px_2px_0px_#1A1918]"
                          : canApply
                            ? "border border-[#1A1918] bg-[#F05A3E] text-white shadow-[2px_2px_0px_#1A1918] hover:bg-[#D9482D]"
                            : "border border-[#E5DFD5] bg-[#FAF8F5] text-[#5E5A54] hover:border-[#1A1918] hover:text-[#1A1918]"
                      }`}
                    >
                      {existing
                        ? "Track Status"
                        : canApply
                          ? "Apply Now"
                          : "Details"}
                      <ArrowRight size={12} weight="bold" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Right 4 Columns: Application Tracker Sidebar */}
      <aside className="space-y-5 lg:col-span-4">
        <div className="rounded-3xl border-[1.5px] border-[#1A1918] bg-white p-6 shadow-[4px_4px_0px_#1A1918]">
          <span className="inline-flex rounded-full border border-[#1A1918]/15 bg-[#E8E0FF] px-3 py-0.5 text-[11px] font-bold text-[#382273]">
            Application Tracker
          </span>
          <h2 className="mt-2 font-display text-lg font-extrabold text-[#1A1918]">
            Your Submissions
          </h2>

          {!session ? (
            <div className="mt-4 space-y-4">
              <p className="text-xs leading-relaxed text-[#5E5A54]">
                Sign in to track your submitted applications across review
                stages (`Submitted`, `Under Review`, `Technical`, `Interview`,
                and final decision).
              </p>
              <Link
                href="/login?next=/apply"
                className="inline-flex items-center gap-1.5 rounded-full border-[1.5px] border-[#1A1918] bg-[#F05A3E] px-5 py-2 text-xs font-bold text-white shadow-[2px_2px_0px_#1A1918] hover:bg-[#D9482D]"
              >
                <SignIn size={14} weight="bold" />
                Sign in to Track
              </Link>
            </div>
          ) : myApps.length === 0 ? (
            <p className="mt-3 text-xs leading-relaxed text-[#5E5A54]">
              You haven&apos;t submitted any applications yet. Pick an open form
              to get started.
            </p>
          ) : (
            <div className="mt-4 space-y-2.5">
              {myApps.map((app) => {
                const st = STAGE_MAP[app.status] ?? STAGE_MAP.submitted;
                return (
                  <Link
                    key={app.id}
                    href={`/apply/${app.form_type}`}
                    className="flex items-center justify-between gap-2 rounded-2xl border border-[#E5DFD5] bg-[#FAF8F5] px-3.5 py-2.5 transition-colors hover:border-[#1A1918]"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-mono text-xs font-bold text-[#1A1918]">
                        {app.form_type.replace(/_/g, " ")}
                      </p>
                      <p className="text-[10px] text-[#8B857C]">
                        {new Date(app.created_at).toLocaleDateString("en-IN")}
                      </p>
                    </div>
                    <span
                      className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${st.badgeClass}`}
                    >
                      {st.label}
                    </span>
                  </Link>
                );
              })}

              <Link
                href="/dashboard"
                className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-[#F05A3E] hover:underline"
              >
                Open full timeline in Portal
                <ArrowRight size={12} weight="bold" />
              </Link>
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}

export default function ApplyDirectoryPage() {
  return (
    <>
      <section className="border-b border-[#E8E3D9] bg-[#FAF8F5] py-12 md:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <span className="inline-flex items-center gap-1.5 rounded-full border-[1.5px] border-[#1A1918] bg-[#FFD866] px-3 py-1 text-xs font-bold text-[#2B2308] -rotate-1 shadow-[2px_2px_0px_#1A1918]">
            Community Participation
          </span>
          <h1 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-[#1A1918] sm:text-5xl">
            Applications &amp; Proposals
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#5E5A54] sm:text-base">
            Pitch a talk, volunteer with the Jalandhar crew, or launch a campus
            chapter — and follow every review stage in real time.
          </p>
        </div>
      </section>

      <section className="bg-[#FAF8F5] py-12 md:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <Suspense
            fallback={
              <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                {[1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="h-64 animate-pulse rounded-2xl border border-[#E5DFD5] bg-white"
                  />
                ))}
              </div>
            }
          >
            <ApplyHubContent />
          </Suspense>
        </div>
      </section>
    </>
  );
}
