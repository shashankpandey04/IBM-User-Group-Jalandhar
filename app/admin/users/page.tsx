import { Suspense } from "react";
import Link from "next/link";
import { requireRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import UsersManager from "@/components/admin/UsersManager";
import type { Profile } from "@/lib/types";

const PAGE_SIZE = 20;

async function UsersContent({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const [, sp] = await Promise.all([
    requireRole(["admin"], "/admin/users"),
    searchParams,
  ]);

  const page = Math.max(1, Number(sp.page ?? "1") || 1);
  const from = (page - 1) * PAGE_SIZE;
  const to = from + PAGE_SIZE - 1;

  const supabase = await createClient();
  const { data, count } = await supabase
    .from("profiles")
    .select(
      "id, full_name, email, avatar_url, github_url, linkedin_url, role, assigned_track, is_public_profile, display_role, institution, tenure, bio, skills, created_at",
      { count: "exact" }
    )
    .order("created_at", { ascending: false })
    .range(from, to);

  const totalPages = Math.max(1, Math.ceil((count ?? 0) / PAGE_SIZE));

  return (
    <>
      <UsersManager users={(data ?? []) as Profile[]} />

      {totalPages > 1 && (
        <div className="flex items-center justify-between border-t border-border-hairline pt-4 text-xs text-ink-muted">
          <span>
            Page {page} of {totalPages} ({count} users)
          </span>
          <div className="flex gap-2">
            {page > 1 && (
              <Link
                href={`/admin/users?page=${page - 1}`}
                className="rounded-full border border-border-hairline bg-surface px-3 py-1"
              >
                Previous
              </Link>
            )}
            {page < totalPages && (
              <Link
                href={`/admin/users?page=${page + 1}`}
                className="rounded-full border border-border-hairline bg-surface px-3 py-1"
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

export default function AdminUsersPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  return (
    <div className="space-y-6">
      <div>
        <span className="meta-label text-cobalt">Admin Only</span>
        <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-ink">
          Registered Users &amp; Password Reset
        </h1>
      </div>

      <Suspense
        fallback={
          <div className="h-64 animate-pulse rounded-2xl border border-border-hairline bg-surface" />
        }
      >
        <UsersContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
