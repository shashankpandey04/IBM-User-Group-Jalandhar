import { Suspense } from "react";
import { requireRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import OfferIssuerManager from "@/components/offers/OfferIssuerManager";
import type { LeaderGroup, OfferLetter } from "@/lib/types";

async function AdminOffersContent() {
  await requireRole(["admin"], "/admin/offers");
  const supabase = await createClient();

  const [{ data: offersData }, { data: groupsData }] = await Promise.all([
    supabase
      .from("offer_letters")
      .select("*, leader_groups(id, name, slug)")
      .in("role_category", ["campus_lead", "track_lead", "leadership"])
      .order("created_at", { ascending: false }),
    supabase
      .from("leader_groups")
      .select("id, name, slug, description, sort_order")
      .order("sort_order", { ascending: true }),
  ]);

  return (
    <OfferIssuerManager
      mode="admin"
      offers={(offersData ?? []) as unknown as OfferLetter[]}
      allowedCategories={["campus_lead", "track_lead", "leadership"]}
      groups={(groupsData ?? []) as LeaderGroup[]}
    />
  );
}

export default function AdminOffersPage() {
  return (
    <div className="space-y-6">
      <div>
        <span className="inline-flex rounded-full border border-[#1A1918] bg-[#FFD866] px-3 py-0.5 text-[11px] font-bold text-[#2B2308]">
          Appointments
        </span>
        <h1 className="mt-2 font-display text-2xl font-extrabold tracking-tight text-[#1A1918]">
          Offer Letters (Campus &amp; Regional Leads)
        </h1>
        <p className="mt-1 text-sm text-[#5E5A54]">
          Issue and track digital offer letters for Campus Leads, Track Leads,
          and Regional Leadership. Campus Core Team &amp; Volunteer offers are
          managed by each group&apos;s Campus Lead.
        </p>
      </div>

      <Suspense
        fallback={
          <div className="h-72 animate-pulse rounded-3xl border border-[#E5DFD5] bg-white" />
        }
      >
        <AdminOffersContent />
      </Suspense>
    </div>
  );
}
