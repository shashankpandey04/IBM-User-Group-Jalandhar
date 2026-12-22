import { Suspense } from "react";
import { requireRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import SpeakersManager from "@/components/admin/SpeakersManager";
import type { Speaker } from "@/lib/types";

async function SpeakersContent() {
  const session = await requireRole(
    ["admin", "track_lead"],
    "/admin/speakers"
  );

  const supabase = await createClient();
  let query = supabase
    .from("speakers")
    .select(
      "id, name, headline, company, bio, track, photo_url, github_url, linkedin_url, twitter_url"
    )
    .order("name", { ascending: true })
    .range(0, 99);

  if (session.profile.role === "track_lead" && session.profile.assigned_track) {
    query = query.eq("track", session.profile.assigned_track);
  }

  const { data } = await query;

  return (
    <SpeakersManager
      speakers={(data ?? []) as Speaker[]}
      lockedTrack={
        session.profile.role === "track_lead"
          ? session.profile.assigned_track
          : null
      }
    />
  );
}

export default function AdminSpeakersPage() {
  return (
    <div className="space-y-6">
      <div>
        <span className="meta-label text-cobalt">Roster</span>
        <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-ink">
          Speakers Directory
        </h1>
      </div>

      <Suspense
        fallback={
          <div className="h-64 animate-pulse rounded-2xl border border-border-hairline bg-surface" />
        }
      >
        <SpeakersContent />
      </Suspense>
    </div>
  );
}
