import { Suspense } from "react";
import { requireRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import SettingsManager from "@/components/admin/SettingsManager";
import type { AnnouncementBannerSetting } from "@/lib/types";

async function SettingsContent() {
  await requireRole(["admin"], "/admin/settings");

  const supabase = await createClient();
  const { data } = await supabase
    .from("site_settings")
    .select("value")
    .eq("key", "announcement_banner")
    .maybeSingle();

  const banner: AnnouncementBannerSetting =
    (data?.value as AnnouncementBannerSetting) ?? {
      enabled: false,
      message: "",
      link_text: "Explore Events",
      link_url: "/events",
    };

  return <SettingsManager initialBanner={banner} />;
}

export default function AdminSettingsPage() {
  return (
    <div className="space-y-6">
      <div>
        <span className="meta-label text-cobalt">Admin Only</span>
        <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-ink">
          Site Settings
        </h1>
      </div>

      <Suspense
        fallback={
          <div className="h-64 animate-pulse rounded-2xl border border-border-hairline bg-surface" />
        }
      >
        <SettingsContent />
      </Suspense>
    </div>
  );
}
