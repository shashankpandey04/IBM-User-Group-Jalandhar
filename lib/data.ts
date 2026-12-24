import { cacheLife, cacheTag } from "next/cache";
import { createPublicClient } from "@/lib/supabase/public";
import type {
  AnnouncementBannerSetting,
  ApplicationFormConfig,
  ApplicationFormType,
  EventItem,
  EventStatus,
  LeaderCategory,
  LeaderGroup,
  LeadershipMember,
  Profile,
  Speaker,
  TrackId,
} from "@/lib/types";

export async function getUpcomingEventsPreview(limit = 3): Promise<EventItem[]> {
  "use cache";
  cacheTag("events");
  cacheLife("minutes");

  const supabase = createPublicClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("events")
    .select(
      "id, slug, title, summary, description, track, status, event_date, end_date, venue, city, host_group_id, cover_image_url, cuebase_event_url, slides_url, repo_url, is_published, leader_groups(id, name, slug, thumbnail_url, maps_url), event_speakers(session_title, sort_order, speakers(id, name, headline, company, photo_url, track))"
    )
    .eq("is_published", true)
    .eq("status", "upcoming")
    .order("event_date", { ascending: true })
    .limit(limit);

  if (error || !data) return [];
  return data as unknown as EventItem[];
}

export async function getPublishedEvents(
  track?: TrackId,
  status?: EventStatus
): Promise<EventItem[]> {
  "use cache";
  cacheTag("events");
  cacheLife("minutes");

  const supabase = createPublicClient();
  if (!supabase) return [];

  let query = supabase
    .from("events")
    .select(
      "id, slug, title, summary, description, track, status, event_date, end_date, venue, city, host_group_id, cover_image_url, cuebase_event_url, slides_url, repo_url, is_published, leader_groups(id, name, slug, thumbnail_url, maps_url), event_speakers(session_title, sort_order, speakers(id, name, headline, company, photo_url, track))"
    )
    .eq("is_published", true)
    .order("event_date", { ascending: status === "upcoming" });

  if (track) query = query.eq("track", track);
  if (status) query = query.eq("status", status);

  const { data, error } = await query;
  if (error || !data) return [];
  return data as unknown as EventItem[];
}

export async function getEventBySlug(slug: string): Promise<EventItem | null> {
  "use cache";
  cacheTag("events");
  cacheLife("minutes");

  const supabase = createPublicClient();
  if (!supabase) return null;

  const { data, error } = await supabase
    .from("events")
    .select(
      "id, slug, title, summary, description, track, status, event_date, end_date, venue, city, host_group_id, cover_image_url, cuebase_event_url, slides_url, repo_url, is_published, leader_groups(id, name, slug, thumbnail_url, maps_url), event_speakers(session_title, sort_order, speakers(id, name, headline, company, bio, track, photo_url, github_url, linkedin_url, twitter_url))"
    )
    .eq("slug", slug)
    .eq("is_published", true)
    .maybeSingle();

  if (error || !data) return null;
  const event = data as unknown as EventItem;
  if (event.event_speakers) {
    event.event_speakers.sort((a, b) => a.sort_order - b.sort_order);
  }
  return event;
}

export async function getPublicSpeakers(track?: TrackId): Promise<Speaker[]> {
  "use cache";
  cacheTag("speakers");
  cacheLife("minutes");

  const supabase = createPublicClient();
  if (!supabase) return [];

  let query = supabase
    .from("speakers")
    .select(
      "id, name, headline, company, bio, track, photo_url, github_url, linkedin_url, twitter_url"
    )
    .order("name", { ascending: true });

  if (track) query = query.eq("track", track);

  const { data, error } = await query;
  if (error || !data) return [];
  return data as Speaker[];
}

export async function getFeaturedOrganisers(): Promise<Profile[]> {
  "use cache";
  cacheTag("organisers");
  cacheLife("minutes");

  const supabase = createPublicClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("profiles")
    .select(
      "id, full_name, email, avatar_url, github_url, linkedin_url, role, assigned_track, is_public_profile, display_role, tenure, bio, skills, created_at"
    )
    .eq("is_public_profile", true)
    .in("role", ["admin", "track_lead"])
    .order("created_at", { ascending: true });

  if (error || !data) return [];
  return data as Profile[];
}

export async function getApplicationForms(): Promise<ApplicationFormConfig[]> {
  "use cache";
  cacheTag("forms");
  cacheLife("minutes");

  const supabase = createPublicClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("application_forms")
    .select(
      "type, title, description, is_open, allowed_roles, show_on_public, show_on_dashboard, include_track, group_id, fields, updated_at"
    )
    .order("type", { ascending: true });

  if (error || !data) return [];
  return data as ApplicationFormConfig[];
}

export async function getApplicationFormByType(
  type: ApplicationFormType
): Promise<ApplicationFormConfig | null> {
  "use cache";
  cacheTag("forms");
  cacheLife("minutes");

  const supabase = createPublicClient();
  if (!supabase) return null;

  const { data, error } = await supabase
    .from("application_forms")
    .select(
      "type, title, description, is_open, allowed_roles, show_on_public, show_on_dashboard, include_track, group_id, fields, updated_at"
    )
    .eq("type", type)
    .maybeSingle();

  if (error || !data) return null;
  return data as ApplicationFormConfig;
}

export async function getAnnouncementBanner(): Promise<AnnouncementBannerSetting | null> {
  "use cache";
  cacheTag("settings");
  cacheLife("minutes");

  const supabase = createPublicClient();
  if (!supabase) return null;

  const { data, error } = await supabase
    .from("site_settings")
    .select("value")
    .eq("key", "announcement_banner")
    .maybeSingle();

  if (error || !data?.value) return null;
  return data.value as AnnouncementBannerSetting;
}

export async function getLeaderGroups(): Promise<LeaderGroup[]> {
  "use cache";
  cacheTag("leadership");
  cacheLife("minutes");

  const supabase = createPublicClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("leader_groups")
    .select("id, name, slug, description, thumbnail_url, maps_url, sort_order")
    .order("sort_order", { ascending: true })
    .order("name", { ascending: true });

  if (error || !data) return [];
  return data as LeaderGroup[];
}

export async function getPublishedLeadership(
  category?: LeaderCategory
): Promise<LeadershipMember[]> {
  "use cache";
  cacheTag("leadership");
  cacheLife("minutes");

  const supabase = createPublicClient();
  if (!supabase) return [];

  let query = supabase
    .from("leadership_members")
    .select(
      "id, profile_id, full_name, role_category, group_id, track, display_role, institution, tenure, bio, skills, avatar_url, linkedin_url, github_url, is_published, sort_order, leader_groups(id, name, slug), profiles(id, full_name, institution, bio, skills, avatar_url, linkedin_url, github_url)"
    )
    .eq("is_published", true)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });

  if (category) {
    query = query.eq("role_category", category);
  }

  const { data, error } = await query;
  if (error || !data) return [];

  const rows = data as unknown as LeadershipMember[];
  return rows.map((m) => ({
    ...m,
    full_name: m.full_name || m.profiles?.full_name || "",
    institution: m.institution ?? m.profiles?.institution ?? null,
    bio: m.bio ?? m.profiles?.bio ?? null,
    skills:
      m.skills && m.skills.length > 0
        ? m.skills
        : (m.profiles?.skills ?? []),
    avatar_url: m.avatar_url ?? m.profiles?.avatar_url ?? null,
    linkedin_url: m.linkedin_url ?? m.profiles?.linkedin_url ?? null,
    github_url: m.github_url ?? m.profiles?.github_url ?? null,
  }));
}

export async function getLeaderGroupBySlug(
  slug: string
): Promise<LeaderGroup | null> {
  "use cache";
  cacheTag("leadership");
  cacheLife("minutes");

  const supabase = createPublicClient();
  if (!supabase) return null;

  const { data, error } = await supabase
    .from("leader_groups")
    .select(
      "id, name, slug, description, thumbnail_url, maps_url, sort_order"
    )
    .eq("slug", slug)
    .maybeSingle();

  if (error || !data) return null;
  return data as LeaderGroup;
}

export async function getGroupMembers(
  groupId: string
): Promise<LeadershipMember[]> {
  "use cache";
  cacheTag("leadership");
  cacheLife("minutes");

  const supabase = createPublicClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("leadership_members")
    .select(
      "id, profile_id, full_name, role_category, group_id, track, display_role, institution, tenure, bio, skills, avatar_url, linkedin_url, github_url, is_published, sort_order, leader_groups(id, name, slug), profiles(id, full_name, institution, bio, skills, avatar_url, linkedin_url, github_url)"
    )
    .eq("is_published", true)
    .eq("group_id", groupId)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });

  if (error || !data) return [];

  const rows = data as unknown as LeadershipMember[];
  return rows.map((m) => ({
    ...m,
    full_name: m.full_name || m.profiles?.full_name || "",
    institution: m.institution ?? m.profiles?.institution ?? null,
    bio: m.bio ?? m.profiles?.bio ?? null,
    skills:
      m.skills && m.skills.length > 0
        ? m.skills
        : (m.profiles?.skills ?? []),
    avatar_url: m.avatar_url ?? m.profiles?.avatar_url ?? null,
    linkedin_url: m.linkedin_url ?? m.profiles?.linkedin_url ?? null,
    github_url: m.github_url ?? m.profiles?.github_url ?? null,
  }));
}

export async function getEventsByHostGroup(
  groupId: string
): Promise<EventItem[]> {
  "use cache";
  cacheTag("events");
  cacheLife("minutes");

  const supabase = createPublicClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("events")
    .select(
      "id, slug, title, summary, description, track, status, event_date, end_date, venue, city, host_group_id, cover_image_url, cuebase_event_url, slides_url, repo_url, is_published, leader_groups(id, name, slug, thumbnail_url, maps_url)"
    )
    .eq("is_published", true)
    .eq("host_group_id", groupId)
    .order("event_date", { ascending: false });

  if (error || !data) return [];
  return data as unknown as EventItem[];
}

export async function getGroupApplicationForms(
  groupId: string
): Promise<ApplicationFormConfig[]> {
  "use cache";
  cacheTag("forms");
  cacheLife("minutes");

  const supabase = createPublicClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("application_forms")
    .select(
      "type, title, description, is_open, allowed_roles, show_on_public, show_on_dashboard, include_track, group_id, fields, updated_at"
    )
    .eq("group_id", groupId)
    .eq("is_open", true)
    .order("type", { ascending: true });

  if (error || !data) return [];
  return data as ApplicationFormConfig[];
}
