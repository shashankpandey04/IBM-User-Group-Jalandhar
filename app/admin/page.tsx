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
      accent: "text-coral",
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
            className="rounded-2xl border-[1.5px] border-[#E5DFD5] bg-white p-5 transition-all hover:-translate-y-0.5 hover:border-[#1A1918] hover:shadow-[3px_3px_0px_#1A1918]"
          >
            <span className="block text-[10px] font-bold uppercase tracking-wider text-[#8B857C]">
              {item.label}
            </span>
            <p className="mt-2 font-display text-3xl font-extrabold text-[#1A1918] tabular-nums">
              {item.value}
            </p>
          </Link>
        ))}
      </div>

      {/* Quick Console Actions */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <Link
          href="/admin/applications"
          className="flex items-center justify-between rounded-2xl border-[1.5px] border-[#E5DFD5] bg-white p-5 transition-all hover:-translate-y-0.5 hover:border-[#1A1918] hover:shadow-[3px_3px_0px_#1A1918]"
        >
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#F05A3E]">
              Queue
            </span>
            <p className="mt-1 font-display text-base font-bold text-[#1A1918]">
              Review Applications
            </p>
          </div>
          <ArrowRight size={16} weight="bold" className="text-[#F05A3E]" />
        </Link>

        <Link
          href="/admin/events"
          className="flex items-center justify-between rounded-2xl border-[1.5px] border-[#E5DFD5] bg-white p-5 transition-all hover:-translate-y-0.5 hover:border-[#1A1918] hover:shadow-[3px_3px_0px_#1A1918]"
        >
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#F05A3E]">
              Calendar
            </span>
            <p className="mt-1 font-display text-base font-bold text-[#1A1918]">
              Manage Events
            </p>
          </div>
          <ArrowRight size={16} weight="bold" className="text-[#F05A3E]" />
        </Link>

        {isAdmin && (
          <Link
            href="/admin/forms"
            className="flex items-center justify-between rounded-2xl border-[1.5px] border-[#E5DFD5] bg-white p-5 transition-all hover:-translate-y-0.5 hover:border-[#1A1918] hover:shadow-[3px_3px_0px_#1A1918]"
          >
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#F05A3E]">
                Builder
              </span>
              <p className="mt-1 font-display text-base font-bold text-[#1A1918]">
                Application Creator
              </p>
            </div>
            <ArrowRight size={16} weight="bold" className="text-[#F05A3E]" />
          </Link>
        )}
      </div>

      {/* Recent Audit Logs (Admin Only) */}
      {isAdmin && (
        <div className="rounded-3xl border-[1.5px] border-[#E5DFD5] bg-white p-6">
          <div className="flex items-center justify-between border-b border-[#E8E3D9] pb-4">
            <div>
              <span className="inline-flex rounded-full bg-[#E8E0FF] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#382273]">
                Security &amp; Audit
              </span>
              <h2 className="mt-2 font-display text-lg font-extrabold text-[#1A1918]">
                Recent Activity Log
              </h2>
            </div>
          </div>

          {logs.length === 0 ? (
            <p className="mt-4 text-xs text-[#5E5A54]">
              No audit log entries recorded yet.
            </p>
          ) : (
            <div className="mt-4 divide-y divide-[#E8E3D9]">
              {logs.map((log) => (
                <div
                  key={log.id}
                  className="flex flex-wrap items-center justify-between gap-2 py-3 text-xs"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full border border-[#E5DFD5] bg-[#FAF8F5] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[#1A1918]">
                      {log.action}
                    </span>
                    <span className="font-mono text-[#5E5A54]">
                      {log.entity_type}
                      {log.entity_id ? `:${log.entity_id.slice(0, 8)}` : ""}
                    </span>
                  </div>
                  <span className="font-mono text-[10px] text-[#8B857C]">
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
        <span className="inline-flex rounded-full border border-[#1A1918] bg-[#FFD866] px-3 py-0.5 text-[11px] font-bold text-[#2B2308]">
          Operations
        </span>
        <h1 className="mt-2 font-display text-2xl font-extrabold tracking-tight text-[#1A1918]">
          Console Overview
        </h1>
      </div>

      <Suspense
        fallback={
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div
                key={i}
                className="h-24 animate-pulse rounded-2xl border border-[#E5DFD5] bg-white"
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
