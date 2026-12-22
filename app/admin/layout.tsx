import { Suspense } from "react";
import { requireRole } from "@/lib/auth";
import AdminNav from "@/components/admin/AdminNav";

async function AdminShell({ children }: { children: React.ReactNode }) {
  const session = await requireRole(
    ["admin", "track_lead"],
    "/admin/applications"
  );

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-8 px-6 py-10 md:px-10 lg:flex-row">
      <AdminNav role={session.profile.role} />
      <div className="min-w-0 flex-1">{children}</div>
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
