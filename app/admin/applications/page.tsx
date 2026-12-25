import { Suspense } from "react";
import Link from "next/link";
import { requireRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import ApplicationsManager from "@/components/admin/ApplicationsManager";
import { APPLICATION_STAGES } from "@/lib/application-stages";
import type { ApplicationRecord, Profile } from "@/lib/types";

const PAGE_SIZE = 25;

function buildPageUrl(
  targetPage: number,
  type?: string,
  status?: string
) {
  const params = new URLSearchParams();
  if (type) params.set("type", type);
  if (status) params.set("status", status);
  if (targetPage > 1) params.set("page", String(targetPage));
  const qs = params.toString();
  return `/admin/applications${qs ? `?${qs}` : ""}`;
}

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
      <div className="rounded-2xl border border-[#da1e28]/30 bg-[#fff1f1] p-6 text-xs font-semibold text-[#da1e28]">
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
      {/* Filter Toolbar Card */}
      <div className="space-y-3 rounded-3xl border-[1.5px] border-[#E5DFD5] bg-white p-4 sm:p-5">
        {/* Dynamic Form Type Filter */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="mr-1 text-[10px] font-bold uppercase tracking-wider text-[#8B857C]">
            Form:
          </span>
          <Link
            href={buildPageUrl(1, undefined, sp.status)}
            className={`rounded-full border px-3.5 py-1 text-xs font-bold transition-all ${
              !(sp.type ?? "")
                ? "border-[#1A1918] bg-[#F05A3E] text-white shadow-[2px_2px_0px_#1A1918]"
                : "border-[#E5DFD5] bg-[#FAF8F5] text-[#5E5A54] hover:border-[#1A1918] hover:text-[#1A1918]"
            }`}
          >
            All Forms
          </Link>
          {forms.map((f) => (
            <Link
              key={f.type}
              href={buildPageUrl(1, f.type, sp.status)}
              className={`rounded-full border px-3.5 py-1 text-xs font-bold transition-all ${
                sp.type === f.type
                  ? "border-[#1A1918] bg-[#F05A3E] text-white shadow-[2px_2px_0px_#1A1918]"
                  : "border-[#E5DFD5] bg-[#FAF8F5] text-[#5E5A54] hover:border-[#1A1918] hover:text-[#1A1918]"
              }`}
            >
              {f.title}
            </Link>
          ))}
        </div>

        {/* Stage Filter Chips */}
        <div className="flex flex-wrap items-center gap-2 border-t border-[#E8E3D9] pt-3">
          <span className="mr-1 text-[10px] font-bold uppercase tracking-wider text-[#8B857C]">
            Stage:
          </span>
          {[
            { id: "", label: "All Stages" },
            ...APPLICATION_STAGES.map((s) => ({ id: s.id, label: s.label })),
          ].map((st) => (
            <Link
              key={st.id || "all-st"}
              href={buildPageUrl(1, sp.type, st.id || undefined)}
              className={`rounded-full border px-3 py-1 text-[11px] font-bold transition-colors ${
                (sp.status ?? "") === st.id
                  ? "border-[#1A1918] bg-[#1A1918] text-white"
                  : "border-[#E5DFD5] bg-[#FAF8F5] text-[#5E5A54] hover:border-[#1A1918] hover:text-[#1A1918]"
              }`}
            >
              {st.label}
            </Link>
          ))}
        </div>
      </div>

      <ApplicationsManager applications={applications} />

      {totalPages > 1 && (
        <div className="flex items-center justify-between border-t border-[#E8E3D9] pt-4 text-xs text-[#5E5A54]">
          <span className="font-mono font-bold">
            Page {page} of {totalPages} ({count} total)
          </span>
          <div className="flex gap-2">
            {page > 1 && (
              <Link
                href={buildPageUrl(page - 1, sp.type, sp.status)}
                className="rounded-full border border-[#E5DFD5] bg-white px-4 py-1.5 font-bold text-[#1A1918] hover:border-[#1A1918]"
              >
                Previous
              </Link>
            )}
            {page < totalPages && (
              <Link
                href={buildPageUrl(page + 1, sp.type, sp.status)}
                className="rounded-full border border-[#E5DFD5] bg-white px-4 py-1.5 font-bold text-[#1A1918] hover:border-[#1A1918]"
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
        <span className="inline-flex rounded-full border border-[#1A1918] bg-[#FFD866] px-3 py-0.5 text-[11px] font-bold text-[#2B2308]">
          Review Workbench
        </span>
        <h1 className="mt-2 font-display text-2xl font-extrabold tracking-tight text-[#1A1918]">
          Application Management
        </h1>
        <p className="mt-1 text-xs text-[#5E5A54]">
          Inspect applicant profiles, open attached files, and advance
          submissions through review stages.
        </p>
      </div>

      <Suspense
        fallback={
          <div className="h-72 animate-pulse rounded-3xl border border-[#E5DFD5] bg-white" />
        }
      >
        <ApplicationsContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
