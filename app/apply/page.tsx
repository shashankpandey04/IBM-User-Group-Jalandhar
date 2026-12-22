import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle,
  Lock,
  ShieldCheck,
} from "@phosphor-icons/react/dist/ssr";
import { getApplicationForms } from "@/lib/data";
import { getCurrentUserWithProfile } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Apply & Proposals",
  description:
    "Submit speaker proposals (CFP), Campus Lead applications, campus event pitches, or volunteer applications for IBM User Group Jalandhar.",
};

async function FormsGrid() {
  const [allForms, session] = await Promise.all([
    getApplicationForms(),
    getCurrentUserWithProfile(),
  ]);

  const forms = allForms.filter((f) => f.show_on_public);
  const userRole = session?.profile.role ?? null;

  if (forms.length === 0) {
    return (
      <div className="mt-12 rounded-2xl border border-border-hairline bg-surface p-10 text-center text-sm text-ink-muted">
        No public application forms are currently listed. Sign in to check your
        Member Portal for role-specific forms.
      </div>
    );
  }

  return (
    <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2">
      {forms.map((form) => {
        const roleAllowed =
          !userRole || form.allowed_roles.includes(userRole);
        const canApply = form.is_open && roleAllowed;

        return (
          <div
            key={form.type}
            className="flex flex-col justify-between rounded-2xl border border-border-hairline bg-surface p-7"
          >
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-medium ${
                    form.is_open
                      ? "border-track-oss/20 bg-track-oss-soft text-track-oss"
                      : "border-border-hairline bg-status-closed-bg text-status-closed-text"
                  }`}
                >
                  {form.is_open ? (
                    <CheckCircle size={13} weight="duotone" />
                  ) : (
                    <Lock size={13} weight="duotone" />
                  )}
                  {form.is_open ? "Open" : "Closed"}
                </span>

                <span className="meta-label text-[10px] text-ink-subtle">
                  {form.type.replace("_", " ")}
                </span>
              </div>

              <h2 className="mt-5 font-display text-2xl font-bold tracking-tight text-ink">
                {form.title}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                {form.description}
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-1.5">
                <span className="meta-label mr-1 text-[10px] text-ink-subtle">
                  Who can apply:
                </span>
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

            <div className="mt-7 flex items-center justify-between border-t border-border-hairline pt-5">
              {!form.is_open ? (
                <span className="text-xs font-medium text-ink-subtle">
                  Currently paused by organisers
                </span>
              ) : userRole && !roleAllowed ? (
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-track-cloud">
                  <ShieldCheck size={14} weight="duotone" />
                  Requires: {form.allowed_roles.join(", ")}
                </span>
              ) : (
                <span className="text-xs font-medium text-ink-muted">
                  {session ? "Eligible to apply" : "Sign in to apply"}
                </span>
              )}

              <Link
                href={`/apply/${form.type}`}
                className={`inline-flex items-center gap-1.5 rounded-full px-5 py-2 text-xs font-medium transition-colors ${
                  canApply
                    ? "bg-cobalt text-white hover:bg-cobalt-hover"
                    : "border border-border-hairline bg-canvas text-ink-muted hover:text-ink"
                }`}
              >
                {canApply ? "Open Form" : "View Details"}
                <ArrowRight size={13} weight="bold" />
              </Link>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default function ApplyDirectoryPage() {
  return (
    <section className="bg-canvas py-16 md:py-24">
      <div className="mx-auto max-w-7xl px-6 md:px-10">
        <div className="max-w-2xl">
          <span className="meta-label text-cobalt">
            Community Participation
          </span>
          <h1 className="mt-3 font-display text-4xl font-bold tracking-tight text-ink sm:text-5xl">
            Applications &amp; Proposals
          </h1>
          <p className="mt-4 text-base leading-relaxed text-ink-muted">
            Apply to speak at a meetup, volunteer with the Jalandhar chapter,
            step up as a Campus Lead, or pitch an on-campus workshop.
          </p>
        </div>

        <Suspense
          fallback={
            <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2">
              {[1, 2, 3, 4].map((i) => (
                <div
                  key={i}
                  className="h-64 animate-pulse rounded-2xl border border-border-hairline bg-surface"
                />
              ))}
            </div>
          }
        >
          <FormsGrid />
        </Suspense>
      </div>
    </section>
  );
}
