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
        <span className="meta-label text-cobalt">Open Calls</span>
        <h2 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-ink">
          Available Applications ({forms.length})
        </h2>

        {forms.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-border-hairline bg-surface p-10 text-center text-sm text-ink-muted">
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
                <SpotlightCard
                  key={form.type}
                  spotlightColor="rgba(15, 98, 254, 0.05)"
                  className="flex flex-col justify-between rounded-2xl border border-border-hairline bg-surface p-6"
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      {existingStage ? (
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${existingStage.badgeClass}`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${existingStage.dotClass}`}
                          />
                          Applied • {existingStage.label}
                        </span>
                      ) : (
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${
                            form.is_open
                              ? "border-track-oss/20 bg-track-oss-soft text-track-oss"
                              : "border-border-hairline bg-status-closed-bg text-status-closed-text"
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

                      <span className="meta-label text-[10px] text-ink-subtle">
                        {form.type.replace(/_/g, " ")}
                      </span>
                    </div>

                    <h3 className="mt-4 font-display text-xl font-bold tracking-tight text-ink">
                      {form.title}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-ink-muted">
                      {form.description}
                    </p>

                    <div className="mt-4 flex flex-wrap items-center gap-1">
                      <span className="meta-label mr-1 text-[10px] text-ink-subtle">
                        Eligible:
                      </span>
                      {form.allowed_roles.map((r) => (
                        <span
                          key={r}
                          className="rounded-full border border-border-hairline bg-canvas px-2 py-0.5 font-mono text-[10px] text-ink-muted"
                        >
                          {r}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="mt-6 flex items-center justify-between border-t border-border-hairline pt-4">
                    {existing ? (
                      <span className="text-xs font-medium text-ink-muted">
                        Already submitted
                      </span>
                    ) : !form.is_open ? (
                      <span className="text-xs text-ink-subtle">Paused</span>
                    ) : userRole && !roleAllowed ? (
                      <span className="inline-flex items-center gap-1 text-[11px] font-medium text-track-cloud">
                        <ShieldCheck size={13} weight="duotone" />
                        Role restricted
                      </span>
                    ) : (
                      <span className="text-xs text-ink-muted">
                        {session ? "Eligible" : "Sign in to apply"}
                      </span>
                    )}

                    <Link
                      href={`/apply/${form.type}`}
                      className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-medium transition-colors ${
                        existing
                          ? "border border-cobalt/30 bg-cobalt-soft text-cobalt hover:bg-cobalt hover:text-white"
                          : canApply
                            ? "bg-cobalt text-white hover:bg-cobalt-hover"
                            : "border border-border-hairline bg-canvas text-ink-muted hover:text-ink"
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
                </SpotlightCard>
              );
            })}
          </div>
        )}
      </div>

      {/* Right 4 Columns: Application Tracker Sidebar */}
      <aside className="space-y-5 lg:col-span-4">
        <div className="bg-blueprint-dots rounded-2xl border border-border-hairline bg-surface p-6">
          <span className="meta-label text-cobalt">Application Tracker</span>
          <h2 className="mt-1.5 font-display text-lg font-bold text-ink">
            Your Submissions
          </h2>

          {!session ? (
            <div className="mt-4 space-y-4">
              <p className="text-xs leading-relaxed text-ink-muted">
                Sign in to track your submitted applications across review
                stages (`Submitted`, `Under Review`, `Technical`, `Interview`,
                and final decision).
              </p>
              <Link
                href="/login?next=/apply"
                className="inline-flex items-center gap-1.5 rounded-full bg-ink px-5 py-2 text-xs font-medium text-white hover:bg-cobalt"
              >
                <SignIn size={14} weight="bold" />
                Sign in to Track
              </Link>
            </div>
          ) : myApps.length === 0 ? (
            <p className="mt-3 text-xs leading-relaxed text-ink-muted">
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
                    className="flex items-center justify-between gap-2 rounded-xl border border-border-hairline bg-canvas px-3.5 py-2.5 transition-colors hover:border-cobalt"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-mono text-xs font-semibold text-ink">
                        {app.form_type.replace(/_/g, " ")}
                      </p>
                      <p className="text-[10px] text-ink-subtle">
                        {new Date(app.created_at).toLocaleDateString("en-IN")}
                      </p>
                    </div>
                    <span
                      className={`meta-label shrink-0 rounded-full border px-2 py-0.5 text-[10px] ${st.badgeClass}`}
                    >
                      {st.label}
                    </span>
                  </Link>
                );
              })}

              <Link
                href="/dashboard"
                className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-cobalt hover:underline"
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
      <section className="border-b border-border-hairline bg-canvas py-12 md:py-16">
        <div className="mx-auto max-w-7xl px-6 md:px-10">
          <span className="meta-label text-cobalt">
            Community Participation
          </span>
          <h1 className="mt-3 font-display text-3xl font-bold tracking-tight text-ink sm:text-5xl">
            Applications &amp; Proposals
          </h1>
          <p className="mt-3 max-w-2xl text-base leading-relaxed text-ink-muted">
            Apply to speak at a meetup, volunteer with the Jalandhar chapter, or
            launch a university group — and follow every review stage in real
            time.
          </p>
        </div>
      </section>

      <section className="bg-mist py-12 md:py-16">
        <div className="mx-auto max-w-7xl px-6 md:px-10">
          <Suspense
            fallback={
              <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                {[1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="h-64 animate-pulse rounded-2xl border border-border-hairline bg-surface"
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
