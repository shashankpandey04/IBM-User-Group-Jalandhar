import { Suspense } from "react";
import type { Metadata } from "next";
import { requireRole } from "@/lib/auth";
import AdminNav from "@/components/admin/AdminNav";

export const metadata: Metadata = {
  title: "Admin Console",
  robots: { index: false, follow: false },
};

async function AdminShell({ children }: { children: React.ReactNode }) {
  const session = await requireRole(
    ["admin", "track_lead"],
    "/admin"
  );

  return (
    <div className="flex min-h-[calc(100dvh-4rem)] flex-col bg-[#FAF8F5] lg:flex-row">
      <AdminNav
        role={session.profile.role}
        fullName={session.profile.full_name}
      />
      <div className="min-w-0 flex-1 p-5 sm:p-8 lg:p-10">
        <div className="mx-auto max-w-6xl">{children}</div>
      </div>
    </div>
  );
}

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-6 py-10 md:px-10">
          <div className="h-64 animate-pulse rounded-2xl bg-surface" />
        </div>
      }
    >
      <AdminShell>{children}</AdminShell>
    </Suspense>
  );
}
