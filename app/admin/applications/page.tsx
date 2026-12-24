import { Suspense } from "react";
import Link from "next/link";
import { requireRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import ApplicationsManager from "@/components/admin/ApplicationsManager";
import { APPLICATION_STAGES } from "@/lib/application-stages";
import type { ApplicationRecord, Profile } from "@/lib/types";

const PAGE_SIZE = 25;

async function ApplicationsContent({
  searchParams,
}: {
  searchParams: Promise<{ type?: string; status?: string; page?: string }>;
}) {
  const [session, sp] = await Promise.all([
    requireRole(["admin", "track_lead"], "/admin/applications"),
    searchParams,
  ]);

  const page = Math.max(1, Number(sp.page ?? "1") || 1);
  const from = (page - 1) * PAGE_SIZE;
  const to = from + PAGE_SIZE - 1;

  const supabase = await createClient();
  let query = supabase
    .from("applications")
    .select("*", { count: "exact" })
    .order("created_at", { ascending: false })
    .range(from, to);

  if (session.profile.role === "track_lead" && session.profile.assigned_track) {
    query = query.eq("track", session.profile.assigned_track);
  }
  if (sp.type) query = query.eq("form_type", sp.type);
  if (sp.status) query = query.eq("status", sp.status);

  const [{ data, count, error: appsError }, { data: formsData }] =
    await Promise.all([
      query,
      supabase
        .from("application_forms")
        .select("type, title")
        .order("type", { ascending: true }),
    ]);

  if (appsError) {
    return (
      <div className="rounded-2xl border border-track-cloud/30 bg-track-cloud-soft p-6 text-xs font-medium text-track-cloud">
        Failed to load applications: {appsError.message}
      </div>
    );
  }

  const rawApps = (data ?? []) as unknown as ApplicationRecord[];
  const userIds = Array.from(
    new Set(rawApps.map((a) => a.user_id).filter(Boolean))
  );

  const profileMap = new Map<string, Profile>();
  if (userIds.length > 0) {
    const { data: profilesData } = await supabase
      .from("profiles")
      .select("*")
      .in("id", userIds);

    for (const p of (profilesData ?? []) as Profile[]) {
      profileMap.set(p.id, p);
    }
  }

  const applications: ApplicationRecord[] = rawApps.map((app) => ({
    ...app,
    profiles: profileMap.get(app.user_id) ?? null,
  }));

  const forms = (formsData ?? []) as { type: string; title: string }[];
  const totalPages = Math.max(1, Math.ceil((count ?? 0) / PAGE_SIZE));

  return (
    <div className="space-y-5">
      {/* Dynamic Form Type Filter */}
      <div className="flex flex-wrap items-center gap-2">
        <Link
          href={`/admin/applications${sp.status ? `?status=${sp.status}` : ""}`}
          className={`rounded-full border px-3 py-1 text-xs font-medium ${
            !(sp.type ?? "")
              ? "border-cobalt bg-cobalt text-white"
              : "border-border-hairline bg-surface text-ink-muted hover:text-ink"
          }`}
        >
          All Forms
        </Link>
        {forms.map((f) => {
          const params = new URLSearchParams();
          params.set("type", f.type);
          if (sp.status) params.set("status", sp.status);
          return (
            <Link
              key={f.type}
              href={`/admin/applications?${params.toString()}`}
              className={`rounded-full border px-3 py-1 text-xs font-medium ${
                sp.type === f.type
                  ? "border-cobalt bg-cobalt text-white"
                  : "border-border-hairline bg-surface text-ink-muted hover:text-ink"
              }`}
            >
              {f.title}
            </Link>
          );
        })}
      </div>

      {/* Stage Filter Chips */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: "", label: "All Stages" },
          ...APPLICATION_STAGES.map((s) => ({ id: s.id, label: s.label })),
        ].map((st) => {
          const params = new URLSearchParams();
          if (sp.type) params.set("type", sp.type);
          if (st.id) params.set("status", st.id);
          const qs = params.toString();
          return (
            <Link
              key={st.id || "all-st"}
              href={`/admin/applications${qs ? `?${qs}` : ""}`}
              className={`rounded-full border px-3 py-1 text-xs font-medium ${
                (sp.status ?? "") === st.id
                  ? "border-ink bg-ink text-white"
                  : "border-border-hairline bg-surface text-ink-muted hover:text-ink"
              }`}
            >
              {st.label}
            </Link>
          );
        })}
      </div>

      <ApplicationsManager applications={applications} />

      {totalPages > 1 && (
        <div className="flex items-center justify-between border-t border-border-hairline pt-4 text-xs text-ink-muted">
          <span>
            Page {page} of {totalPages} ({count} total)
          </span>
          <div className="flex gap-2">
            {page > 1 && (
              <Link
                href={`/admin/applications?page=${page - 1}`}
                className="rounded-full border border-border-hairline bg-surface px-3 py-1 hover:border-border-strong"
              >
                Previous
              </Link>
            )}
            {page < totalPages && (
              <Link
                href={`/admin/applications?page=${page + 1}`}
                className="rounded-full border border-border-hairline bg-surface px-3 py-1 hover:border-border-strong"
              >
                Next
              </Link>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default function AdminApplicationsPage({
  searchParams,
}: {
  searchParams: Promise<{ type?: string; status?: string; page?: string }>;
}) {
  return (
    <div className="space-y-6">
      <div>
        <span className="meta-label text-cobalt">Review Queue</span>
        <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-ink">
          Application Management
        </h1>
      </div>

      <Suspense
        fallback={
          <div className="h-64 animate-pulse rounded-2xl border border-border-hairline bg-surface" />
        }
      >
        <ApplicationsContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
