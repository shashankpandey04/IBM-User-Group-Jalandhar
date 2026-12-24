import { Suspense } from "react";
import Link from "next/link";
import { ArrowRight } from "@phosphor-icons/react/dist/ssr";
import { requireRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

async function OverviewContent() {
  const session = await requireRole(["admin", "track_lead"], "/admin");
  const isAdmin = session.profile.role === "admin";
  const supabase = await createClient();

  const [
    { count: totalApps },
    { count: pendingApps },
    { count: upcomingEvents },
    { count: speakersCount },
    { count: usersCount },
    { count: groupsCount },
    { data: auditRows },
  ] = await Promise.all([
    supabase
      .from("applications")
      .select("id", { count: "exact", head: true }),
    supabase
      .from("applications")
      .select("id", { count: "exact", head: true })
      .in("status", ["submitted", "under_review", "technical", "interview"]),
    supabase
      .from("events")
      .select("id", { count: "exact", head: true })
      .eq("status", "upcoming"),
    supabase.from("speakers").select("id", { count: "exact", head: true }),
    isAdmin
      ? supabase.from("profiles").select("id", { count: "exact", head: true })
      : Promise.resolve({ count: 0 }),
    isAdmin
      ? supabase
          .from("leader_groups")
          .select("id", { count: "exact", head: true })
      : Promise.resolve({ count: 0 }),
    isAdmin
      ? supabase
          .from("audit_logs")
          .select("id, action, entity_type, entity_id, metadata, created_at")
          .order("created_at", { ascending: false })
          .limit(10)
      : Promise.resolve({ data: [] }),
  ]);

  const kpis = [
    {
      label: "Active Reviews",
      value: pendingApps ?? 0,
      href: "/admin/applications",
      accent: "text-cobalt",
    },
    {
      label: "Total Applications",
      value: totalApps ?? 0,
      href: "/admin/applications",
      accent: "text-ink",
    },
    {
      label: "Upcoming Events",
      value: upcomingEvents ?? 0,
      href: "/admin/events",
      accent: "text-track-oss",
    },
    {
      label: "Speakers",
      value: speakersCount ?? 0,
      href: "/admin/speakers",
      accent: "text-ink",
    },
    ...(isAdmin
      ? [
          {
            label: "Campus Groups",
            value: groupsCount ?? 0,
            href: "/admin/leadership",
            accent: "text-ink",
          },
          {
            label: "Registered Users",
            value: usersCount ?? 0,
            href: "/admin/users",
            accent: "text-ink",
          },
        ]
      : []),
  ];

  const logs = (auditRows ?? []) as {
    id: string;
    action: string;
    entity_type: string;
    entity_id: string | null;
    metadata: Record<string, unknown>;
    created_at: string;
  }[];

  return (
    <div className="space-y-8">
      {/* KPI Grid */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
        {kpis.map((item) => (
          <Link
            key={item.label}
            href={item.href}
            className="rounded-2xl border border-border-hairline bg-surface p-5 transition-colors hover:border-cobalt"
          >
            <span className="meta-label block text-[10px] text-ink-subtle">
              {item.label}
            </span>
            <p className={`mt-2 font-display text-3xl font-bold ${item.accent}`}>
              {item.value}
            </p>
          </Link>
        ))}
      </div>

      {/* Quick Console Actions */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <Link
          href="/admin/applications"
          className="flex items-center justify-between rounded-2xl border border-border-hairline bg-surface p-5 transition-colors hover:border-cobalt"
        >
          <div>
            <span className="meta-label text-[10px] text-cobalt">Queue</span>
            <p className="mt-1 font-display text-base font-bold text-ink">
              Review Applications
            </p>
          </div>
          <ArrowRight size={16} weight="bold" className="text-cobalt" />
        </Link>

        <Link
          href="/admin/events"
          className="flex items-center justify-between rounded-2xl border border-border-hairline bg-surface p-5 transition-colors hover:border-cobalt"
        >
          <div>
            <span className="meta-label text-[10px] text-cobalt">
              Calendar
            </span>
            <p className="mt-1 font-display text-base font-bold text-ink">
              Manage Events
            </p>
          </div>
          <ArrowRight size={16} weight="bold" className="text-cobalt" />
        </Link>

        {isAdmin && (
          <Link
            href="/admin/forms"
            className="flex items-center justify-between rounded-2xl border border-border-hairline bg-surface p-5 transition-colors hover:border-cobalt"
          >
            <div>
              <span className="meta-label text-[10px] text-cobalt">
                Builder
              </span>
              <p className="mt-1 font-display text-base font-bold text-ink">
                Application Creator
              </p>
            </div>
            <ArrowRight size={16} weight="bold" className="text-cobalt" />
          </Link>
        )}
      </div>

      {/* Recent Audit Logs (Admin Only) */}
      {isAdmin && (
        <div className="rounded-2xl border border-border-hairline bg-surface p-6">
          <div className="flex items-center justify-between border-b border-border-hairline pb-4">
            <div>
              <span className="meta-label text-cobalt">Security &amp; Audit</span>
              <h2 className="mt-1 font-display text-lg font-bold text-ink">
                Recent Activity Log
              </h2>
            </div>
          </div>

          {logs.length === 0 ? (
            <p className="mt-4 text-xs text-ink-muted">
              No audit log entries recorded yet.
            </p>
          ) : (
            <div className="mt-4 divide-y divide-border-hairline">
              {logs.map((log) => (
                <div
                  key={log.id}
                  className="flex flex-wrap items-center justify-between gap-2 py-3 text-xs"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full border border-border-hairline bg-canvas px-2.5 py-0.5 font-mono text-[11px] font-semibold text-ink">
                      {log.action}
                    </span>
                    <span className="font-mono text-ink-muted">
                      {log.entity_type}
                      {log.entity_id ? `:${log.entity_id.slice(0, 8)}` : ""}
                    </span>
                  </div>
                  <span className="font-mono text-[10px] text-ink-subtle">
                    {new Date(log.created_at).toLocaleString("en-IN")}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function AdminOverviewPage() {
  return (
    <div className="space-y-6">
      <div>
        <span className="meta-label text-cobalt">Operations</span>
        <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-ink">
          Console Overview
        </h1>
      </div>

      <Suspense
        fallback={
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div
                key={i}
                className="h-24 animate-pulse rounded-2xl border border-border-hairline bg-surface"
              />
            ))}
          </div>
        }
      >
        <OverviewContent />
      </Suspense>
    </div>
  );
}
