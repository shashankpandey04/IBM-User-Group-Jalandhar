"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { updateAnnouncementBannerAction } from "@/app/admin/actions";
import type { AnnouncementBannerSetting } from "@/lib/types";

export default function SettingsManager({
  initialBanner,
}: {
  initialBanner: AnnouncementBannerSetting;
}) {
  const router = useRouter();
  const [banner, setBanner] =
    useState<AnnouncementBannerSetting>(initialBanner);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSaved(false);
    setError(null);
    const res = await updateAnnouncementBannerAction(banner);
    setSaving(false);
    if (!res.ok) {
      setError(res.error || "Failed to save settings");
      return;
    }
    setSaved(true);
    router.refresh();
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-5 rounded-2xl border border-border-hairline bg-surface p-6"
    >
      <div className="flex items-center justify-between">
        <h2 className="font-display text-lg font-bold text-ink">
          Global Announcement Banner
        </h2>
        <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-ink">
          <input
            type="checkbox"
            checked={banner.enabled}
            onChange={(e) =>
              setBanner((prev) => ({ ...prev, enabled: e.target.checked }))
            }
          />
          Enabled
        </label>
      </div>

      {error && (
        <div className="rounded-xl border border-track-cloud/30 bg-track-cloud-soft px-4 py-3 text-xs font-medium text-track-cloud">
          {error}
        </div>
      )}

      {saved && (
        <div className="rounded-xl border border-track-oss/30 bg-track-oss-soft px-4 py-3 text-xs font-medium text-track-oss">
          Banner settings updated and cache invalidated.
        </div>
      )}

      <div className="space-y-4">
        <div>
          <label className="meta-label block text-ink-muted">Message</label>
          <input
            required
            value={banner.message}
            onChange={(e) =>
              setBanner((prev) => ({ ...prev, message: e.target.value }))
            }
            className="mt-2 w-full rounded-xl border border-border-hairline bg-canvas px-4 py-2.5 text-sm text-ink"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="meta-label block text-ink-muted">
              Link Text (optional)
            </label>
            <input
              value={banner.link_text ?? ""}
              onChange={(e) =>
                setBanner((prev) => ({ ...prev, link_text: e.target.value }))
              }
              className="mt-2 w-full rounded-xl border border-border-hairline bg-canvas px-4 py-2.5 text-sm text-ink"
            />
          </div>

          <div>
            <label className="meta-label block text-ink-muted">
              Link URL (optional)
            </label>
            <input
              value={banner.link_url ?? ""}
              onChange={(e) =>
                setBanner((prev) => ({ ...prev, link_url: e.target.value }))
              }
              className="mt-2 w-full rounded-xl border border-border-hairline bg-canvas px-4 py-2.5 text-sm text-ink"
            />
          </div>
        </div>
      </div>

      <button
        type="submit"
        disabled={saving}
        className="rounded-full bg-cobalt px-6 py-2.5 text-xs font-medium text-white hover:bg-cobalt-hover disabled:opacity-60"
      >
        {saving ? "Saving..." : "Save Banner Settings"}
      </button>
    </form>
  );
}
