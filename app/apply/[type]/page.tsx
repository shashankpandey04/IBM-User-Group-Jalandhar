import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  Lock,
  ShieldCheck,
  SignIn,
} from "@phosphor-icons/react/dist/ssr";
import { getApplicationFormByType } from "@/lib/data";
import { getCurrentUserWithProfile } from "@/lib/auth";
import ApplyFormClient from "@/components/ApplyFormClient";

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

  const userRole = session?.profile.role ?? null;
  const isAllowed = userRole ? form.allowed_roles.includes(userRole) : false;

  return (
    <div className="mt-8 rounded-2xl border border-border-hairline bg-surface p-8">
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
          Allowed: {form.allowed_roles.join(", ")}
        </span>
      </div>

      <h1 className="mt-5 font-display text-3xl font-bold tracking-tight text-ink">
        {form.title}
      </h1>
      <p className="mt-2 text-sm leading-relaxed text-ink-muted">
        {form.description}
      </p>

      <div className="mt-8 border-t border-border-hairline pt-8">
        {!form.is_open ? (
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
    <section className="bg-canvas py-16 md:py-24">
      <div className="mx-auto max-w-3xl px-6 md:px-10">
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
