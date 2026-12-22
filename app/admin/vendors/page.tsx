import { Suspense } from "react";
import { requireRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import VendorsManager from "@/components/admin/VendorsManager";
import type { VendorExpense } from "@/lib/types";

async function VendorsContent() {
  await requireRole(["admin"], "/admin/vendors");

  const supabase = await createClient();
  const [{ data: expensesData }, { data: eventsData }] = await Promise.all([
    supabase
      .from("vendor_expenses")
      .select(
        "id, event_id, vendor_name, category, amount_inr, payment_status, paid_date, notes, bill_path, created_at, events(title, slug)"
      )
      .order("created_at", { ascending: false })
      .range(0, 99),
    supabase
      .from("events")
      .select("id, title")
      .order("event_date", { ascending: false })
      .range(0, 49),
  ]);

  return (
    <VendorsManager
      expenses={(expensesData ?? []) as unknown as VendorExpense[]}
      events={(eventsData ?? []) as { id: string; title: string }[]}
    />
  );
}

export default function AdminVendorsPage() {
  return (
    <div className="space-y-6">
      <div>
        <span className="meta-label text-cobalt">Admin Only • Private</span>
        <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-ink">
          Reimbursements &amp; Vendor Bills
        </h1>
      </div>

      <Suspense
        fallback={
          <div className="h-64 animate-pulse rounded-2xl border border-border-hairline bg-surface" />
        }
      >
        <VendorsContent />
      </Suspense>
    </div>
  );
}
