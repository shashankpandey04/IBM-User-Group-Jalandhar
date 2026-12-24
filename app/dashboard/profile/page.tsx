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
    <section className="bg-[#FAF8F5] py-12 md:py-16">
      <div className="mx-auto max-w-4xl px-4 sm:px-6">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-1.5 rounded-full border border-[#E5DFD5] bg-white px-4 py-1.5 text-xs font-bold text-[#1A1918] transition-colors hover:border-[#1A1918]"
        >
          <ArrowLeft size={14} weight="bold" />
          Back to Portal
        </Link>

        <div className="mt-6">
          <span className="inline-flex rounded-full border border-[#1A1918] bg-[#FFD866] px-3 py-0.5 text-[11px] font-bold text-[#2B2308]">
            Your Profile
          </span>
          <h1 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-[#1A1918]">
            Profile &amp; Public Bio
          </h1>
          <p className="mt-2 text-sm text-[#5E5A54]">
            Keep your details, portrait, and links up to date. When an admin
            assigns you to a Leadership, Track Lead, or Campus Lead group, your
            profile is showcased automatically.
          </p>
        </div>

        <div className="mt-8">
          <Suspense
            fallback={
              <div className="h-96 animate-pulse rounded-3xl border border-[#E5DFD5] bg-white" />
            }
          >
            <ProfileLoader />
          </Suspense>
        </div>
      </div>
    </section>
  );
}
