import { Suspense } from "react";
import Link from "next/link";
import { requireRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import ApplicationsManager from "@/components/admin/ApplicationsManager";
import type { ApplicationRecord } from "@/lib/types";

const PAGE_SIZE = 20;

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
    .select(
      "id, form_type, user_id, track, status, payload, reviewer_notes, reviewed_by, reviewed_at, created_at, profiles!applications_user_id_fkey(full_name, email, avatar_url, github_url)",
      { count: "exact" }
    )
    .order("created_at", { ascending: false })
    .range(from, to);

  if (session.profile.role === "track_lead" && session.profile.assigned_track) {
    query = query.eq("track", session.profile.assigned_track);
  }
  if (sp.type) query = query.eq("form_type", sp.type);
  if (sp.status) query = query.eq("status", sp.status);

  const { data, count } = await query;
  const applications = (data ?? []) as unknown as ApplicationRecord[];
  const totalPages = Math.max(1, Math.ceil((count ?? 0) / PAGE_SIZE));

  return (
    <>
      <div className="flex flex-wrap gap-2">
        {["", "campus_lead", "event_pitch", "cfp", "volunteer"].map((t) => (
          <Link
            key={t || "all"}
            href={`/admin/applications${t ? `?type=${t}` : ""}`}
            className={`rounded-full border px-3 py-1 text-xs font-medium ${
              (sp.type ?? "") === t
                ? "border-cobalt bg-cobalt text-white"
                : "border-border-hairline bg-surface text-ink-muted hover:text-ink"
            }`}
          >
            {t ? t.replace("_", " ") : "All Forms"}
          </Link>
        ))}
      </div>

      <div className="flex flex-wrap gap-2">
        {["", "submitted", "under_review", "approved", "rejected"].map((st) => {
          const params = new URLSearchParams();
          if (sp.type) params.set("type", sp.type);
          if (st) params.set("status", st);
          const qs = params.toString();
          return (
            <Link
              key={st || "all-st"}
              href={`/admin/applications${qs ? `?${qs}` : ""}`}
              className={`rounded-full border px-3 py-1 text-xs font-medium capitalize ${
                (sp.status ?? "") === st
                  ? "border-ink bg-ink text-white"
                  : "border-border-hairline bg-surface text-ink-muted hover:text-ink"
              }`}
            >
              {st ? st.replace("_", " ") : "All Statuses"}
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
    </>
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
          Applications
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
