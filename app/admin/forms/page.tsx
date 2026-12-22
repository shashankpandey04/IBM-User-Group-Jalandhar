import { Suspense } from "react";
import { requireRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import FormsManager from "@/components/admin/FormsManager";
import type { ApplicationFormConfig } from "@/lib/types";

async function FormsContent() {
  await requireRole(["admin"], "/admin/forms");

  const supabase = await createClient();
  const { data } = await supabase
    .from("application_forms")
    .select(
      "type, title, description, is_open, allowed_roles, show_on_public, show_on_dashboard, include_track, fields, updated_at"
    )
    .order("type", { ascending: true });

  return <FormsManager forms={(data ?? []) as ApplicationFormConfig[]} />;
}

export default function AdminFormsPage() {
  return (
    <div className="space-y-6">
      <div>
        <span className="meta-label text-cobalt">Admin Only</span>
        <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-ink">
          Application Creator &amp; Visibility
        </h1>
        <p className="mt-1 text-xs text-ink-muted">
          Create custom application forms, configure dynamic fields, and choose
          whether each form appears on the public /apply page or inside the
          Member Portal for specific roles.
        </p>
      </div>

      <Suspense
        fallback={
          <div className="h-64 animate-pulse rounded-2xl border border-border-hairline bg-surface" />
        }
      >
        <FormsContent />
      </Suspense>
    </div>
  );
}
