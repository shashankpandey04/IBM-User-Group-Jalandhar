import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "@phosphor-icons/react/dist/ssr";
import { requireUser } from "@/lib/auth";
import ProfileForm from "@/components/ProfileForm";

export const metadata: Metadata = {
  title: "Edit Profile",
};

async function ProfileLoader() {
  const session = await requireUser("/dashboard/profile");
  return <ProfileForm profile={session.profile} />;
}

export default function DashboardProfilePage() {
  return (
    <section className="bg-canvas py-14 md:py-20">
      <div className="mx-auto max-w-4xl px-6 md:px-10">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-muted transition-colors hover:text-ink"
        >
          <ArrowLeft size={15} weight="bold" />
          Back to Portal
        </Link>

        <div className="mt-6">
          <span className="meta-label text-cobalt">Your Profile</span>
          <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-ink">
            Profile &amp; Public Bio
          </h1>
          <p className="mt-2 text-sm text-ink-muted">
            Keep your details, portrait, and links up to date. When an admin
            assigns you to a Leadership, Track Lead, or Campus Lead group, your
            profile is showcased automatically.
          </p>
        </div>

        <div className="mt-8">
          <Suspense
            fallback={
              <div className="h-96 animate-pulse rounded-2xl border border-border-hairline bg-surface" />
            }
          >
            <ProfileLoader />
          </Suspense>
        </div>
      </div>
    </section>
  );
}
