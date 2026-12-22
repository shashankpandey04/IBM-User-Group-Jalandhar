import { Suspense } from "react";
import { requireRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import EventsManager from "@/components/admin/EventsManager";
import type { EventItem, LeaderGroup, Speaker } from "@/lib/types";

async function EventsContent() {
  const session = await requireRole(
    ["admin", "track_lead"],
    "/admin/events"
  );

  const supabase = await createClient();
  let eventsQuery = supabase
    .from("events")
    .select(
      "id, slug, title, summary, description, track, status, event_date, end_date, venue, city, host_group_id, cover_image_url, cuebase_event_url, slides_url, repo_url, is_published, leader_groups(id, name, slug), event_speakers(session_title, sort_order, speakers(id, name, headline, company, track, photo_url))"
    )
    .order("event_date", { ascending: false })
    .range(0, 49);

  if (session.profile.role === "track_lead" && session.profile.assigned_track) {
    eventsQuery = eventsQuery.eq("track", session.profile.assigned_track);
  }

  const [{ data: eventsData }, { data: speakersData }, { data: groupsData }] =
    await Promise.all([
      eventsQuery,
      supabase
        .from("speakers")
        .select("id, name, headline, company, track")
        .order("name", { ascending: true }),
      supabase
        .from("leader_groups")
        .select("id, name, slug, description, sort_order")
        .order("sort_order", { ascending: true })
        .order("name", { ascending: true }),
    ]);

  return (
    <EventsManager
      events={(eventsData ?? []) as unknown as EventItem[]}
      speakers={(speakersData ?? []) as Speaker[]}
      groups={(groupsData ?? []) as LeaderGroup[]}
      lockedTrack={
        session.profile.role === "track_lead"
          ? session.profile.assigned_track
          : null
      }
    />
  );
}

export default function AdminEventsPage() {
  return (
    <div className="space-y-6">
      <div>
        <span className="meta-label text-cobalt">Programming</span>
        <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-ink">
          Events &amp; Sessions
        </h1>
      </div>

      <Suspense
        fallback={
          <div className="h-64 animate-pulse rounded-2xl border border-border-hairline bg-surface" />
        }
      >
        <EventsContent />
      </Suspense>
    </div>
  );
}
