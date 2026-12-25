"use server";

import { revalidatePath, updateTag } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { maybeAutoIssueOfferLetter } from "@/lib/auto-offer";
import type {
  AnnouncementBannerSetting,
  ApplicationFormType,
  ApplicationStatus,
  EventStatus,
  FormFieldSpec,
  LeaderCategory,
  PaymentStatus,
  TrackId,
  UserRole,
  VendorCategory,
} from "@/lib/types";

interface ActionResult<T = unknown> {
  ok: boolean;
  error?: string;
  data?: T;
}

async function verifyStaff(allowedRoles: UserRole[]) {
  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    throw new Error("Unauthorized");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("id, role, assigned_track")
    .eq("id", user.id)
    .maybeSingle();

  if (!profile || !allowedRoles.includes(profile.role as UserRole)) {
    throw new Error("Forbidden: insufficient role permissions");
  }

  return {
    supabase,
    userId: user.id,
    role: profile.role as UserRole,
    assignedTrack: profile.assigned_track as TrackId | null,
  };
}

async function logAudit(
  supabase: Awaited<ReturnType<typeof createClient>>,
  actorId: string,
  action: string,
  entityType: string,
  entityId: string | null,
  metadata: Record<string, unknown> = {}
) {
  await supabase.from("audit_logs").insert({
    actor_id: actorId,
    action,
    entity_type: entityType,
    entity_id: entityId,
    metadata,
  });
}

// ----------------------------------------------------------------------------
// Events CRUD
// ----------------------------------------------------------------------------
export async function saveEventAction(input: {
  id?: string;
  slug: string;
  title: string;
  summary: string;
  description: string;
  track: TrackId;
  status: EventStatus;
  event_date: string;
  venue: string;
  city: string;
  host_group_id?: string | null;
  cover_image_url: string | null;
  cuebase_event_url: string;
  slides_url: string | null;
  repo_url: string | null;
  is_published: boolean;
  speakers: { speaker_id: string; session_title: string; sort_order: number }[];
}): Promise<ActionResult> {
  try {
    const { supabase, userId, role, assignedTrack } = await verifyStaff([
      "admin",
      "track_lead",
    ]);

    if (role === "track_lead" && input.track !== assignedTrack) {
      return {
        ok: false,
        error: `Track leads can only manage events in their assigned track (${assignedTrack}).`,
      };
    }

    const payload = {
      slug: input.slug.trim().toLowerCase(),
      title: input.title.trim(),
      summary: input.summary.trim(),
      description: input.description.trim(),
      track: input.track,
      status: input.status,
      event_date: input.event_date,
      venue: input.venue.trim(),
      city: input.city.trim() || "Jalandhar",
      host_group_id: input.host_group_id || null,
      cover_image_url: input.cover_image_url || null,
      cuebase_event_url: input.cuebase_event_url.trim(),
      slides_url: input.slides_url?.trim() || null,
      repo_url: input.repo_url?.trim() || null,
      is_published: input.is_published,
    };

    let eventId = input.id;
    if (eventId) {
      const { error } = await supabase
        .from("events")
        .update(payload)
        .eq("id", eventId);
      if (error) return { ok: false, error: error.message };
    } else {
      const { data, error } = await supabase
        .from("events")
        .insert({ ...payload, created_by: userId })
        .select("id")
        .single();
      if (error) return { ok: false, error: error.message };
      eventId = data.id;
    }

    // Replace event_speakers ordering
    if (eventId) {
      await supabase.from("event_speakers").delete().eq("event_id", eventId);
      if (input.speakers.length > 0) {
        const rows = input.speakers.map((s, idx) => ({
          event_id: eventId!,
          speaker_id: s.speaker_id,
          session_title: s.session_title.trim() || null,
          sort_order: idx,
        }));
        const { error: spErr } = await supabase
          .from("event_speakers")
          .insert(rows);
        if (spErr) return { ok: false, error: spErr.message };
      }
    }

    await logAudit(
      supabase,
      userId,
      input.id ? "update_event" : "create_event",
      "events",
      eventId ?? null,
      { slug: payload.slug }
    );

    updateTag("events");
    revalidatePath("/events");
    revalidatePath(`/events/${payload.slug}`);
    revalidatePath("/admin/events");
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to save event",
    };
  }
}

export async function deleteEventAction(id: string): Promise<ActionResult> {
  try {
    const { supabase, userId } = await verifyStaff(["admin", "track_lead"]);
    const { error } = await supabase.from("events").delete().eq("id", id);
    if (error) return { ok: false, error: error.message };

    await logAudit(supabase, userId, "delete_event", "events", id);
    updateTag("events");
    revalidatePath("/events");
    revalidatePath("/admin/events");
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to delete event",
    };
  }
}

// ----------------------------------------------------------------------------
// Speakers CRUD
// ----------------------------------------------------------------------------
export async function saveSpeakerAction(input: {
  id?: string;
  name: string;
  headline: string;
  company: string | null;
  bio: string | null;
  track: TrackId;
  photo_url: string | null;
  github_url: string | null;
  linkedin_url: string | null;
  twitter_url: string | null;
}): Promise<ActionResult> {
  try {
    const { supabase, userId, role, assignedTrack } = await verifyStaff([
      "admin",
      "track_lead",
    ]);

    if (role === "track_lead" && input.track !== assignedTrack) {
      return {
        ok: false,
        error: `Track leads can only manage speakers in ${assignedTrack}.`,
      };
    }

    const payload = {
      name: input.name.trim(),
      headline: input.headline.trim(),
      company: input.company?.trim() || null,
      bio: input.bio?.trim() || null,
      track: input.track,
      photo_url: input.photo_url || null,
      github_url: input.github_url?.trim() || null,
      linkedin_url: input.linkedin_url?.trim() || null,
      twitter_url: input.twitter_url?.trim() || null,
    };

    if (input.id) {
      const { error } = await supabase
        .from("speakers")
        .update(payload)
        .eq("id", input.id);
      if (error) return { ok: false, error: error.message };
    } else {
      const { error } = await supabase.from("speakers").insert(payload);
      if (error) return { ok: false, error: error.message };
    }

    await logAudit(
      supabase,
      userId,
      input.id ? "update_speaker" : "create_speaker",
      "speakers",
      input.id ?? null,
      { name: payload.name }
    );

    updateTag("speakers");
    updateTag("events");
    revalidatePath("/speakers");
    revalidatePath("/admin/speakers");
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to save speaker",
    };
  }
}

export async function deleteSpeakerAction(id: string): Promise<ActionResult> {
  try {
    const { supabase, userId } = await verifyStaff(["admin", "track_lead"]);
    const { error } = await supabase.from("speakers").delete().eq("id", id);
    if (error) return { ok: false, error: error.message };

    await logAudit(supabase, userId, "delete_speaker", "speakers", id);
    updateTag("speakers");
    updateTag("events");
    revalidatePath("/speakers");
    revalidatePath("/admin/speakers");
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to delete speaker",
    };
  }
}

// ----------------------------------------------------------------------------
// Applications Review
// ----------------------------------------------------------------------------
export async function reviewApplicationAction(input: {
  id: string;
  status: ApplicationStatus;
  reviewer_notes: string;
}): Promise<ActionResult> {
  try {
    const { supabase, userId, role, assignedTrack } = await verifyStaff([
      "admin",
      "track_lead",
    ]);

    const [{ data: app }, { data: reviewerProfile }] = await Promise.all([
      supabase
        .from("applications")
        .select("user_id, form_type, track, status, timeline")
        .eq("id", input.id)
        .maybeSingle(),
      supabase
        .from("profiles")
        .select("full_name")
        .eq("id", userId)
        .maybeSingle(),
    ]);

    if (!app) {
      return { ok: false, error: "Application not found." };
    }

    if (role === "track_lead" && app.track !== assignedTrack) {
      return {
        ok: false,
        error: "Track leads can only review applications in their track.",
      };
    }

    const existingTimeline = Array.isArray(app.timeline) ? app.timeline : [];
    const nextTimeline = [
      ...existingTimeline,
      {
        status: input.status,
        note: input.reviewer_notes.trim() || null,
        actor_name: reviewerProfile?.full_name || "Reviewer",
        created_at: new Date().toISOString(),
      },
    ];

    const { error } = await supabase
      .from("applications")
      .update({
        status: input.status,
        reviewer_notes: input.reviewer_notes.trim() || null,
        reviewed_by: userId,
        reviewed_at: new Date().toISOString(),
        timeline: nextTimeline,
      })
      .eq("id", input.id);

    if (error) return { ok: false, error: error.message };

    if (input.status === "approved") {
      await maybeAutoIssueOfferLetter({
        supabase,
        formType: app.form_type,
        applicantUserId: app.user_id,
        issuerId: userId,
        issuerName: reviewerProfile?.full_name || "Reviewer",
        issuerTitle: role === "admin" ? "Regional Lead / Admin" : "Track Lead",
      });
    }

    await logAudit(
      supabase,
      userId,
      "review_application",
      "applications",
      input.id,
      {
        from_status: app.status,
        to_status: input.status,
        note: input.reviewer_notes.trim() || null,
      }
    );

    revalidatePath("/admin/applications");
    revalidatePath("/admin/offers");
    revalidatePath("/dashboard");
    revalidatePath("/apply");
    revalidatePath(`/apply/${app.form_type}`);
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to update application",
    };
  }
}

// ----------------------------------------------------------------------------
// Application Forms Config (Admin Only)
// ----------------------------------------------------------------------------
export async function saveFormConfigAction(input: {
  isEdit?: boolean;
  type: ApplicationFormType;
  is_open: boolean;
  show_on_public: boolean;
  show_on_dashboard: boolean;
  include_track: boolean;
  allowed_roles: UserRole[];
  title: string;
  description: string;
  fields: FormFieldSpec[];
}): Promise<ActionResult> {
  try {
    const { supabase, userId } = await verifyStaff(["admin"]);

    const cleanType = input.type
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9_]+/g, "_")
      .replace(/(^_|_$)/g, "");

    if (!cleanType) {
      return { ok: false, error: "Form slug/type is required." };
    }

    const payload = {
      type: cleanType,
      title: input.title.trim(),
      description: input.description.trim(),
      is_open: input.is_open,
      show_on_public: input.show_on_public,
      show_on_dashboard: input.show_on_dashboard,
      include_track: input.include_track,
      allowed_roles: input.allowed_roles,
      fields: input.fields,
    };

    const { error } = input.isEdit
      ? await supabase
          .from("application_forms")
          .update(payload)
          .eq("type", cleanType)
      : await supabase.from("application_forms").upsert(payload);

    if (error) return { ok: false, error: error.message };

    await logAudit(
      supabase,
      userId,
      input.isEdit ? "update_form_config" : "create_form_config",
      "application_forms",
      cleanType,
      {
        is_open: input.is_open,
        show_on_public: input.show_on_public,
        show_on_dashboard: input.show_on_dashboard,
      }
    );

    updateTag("forms");
    revalidatePath("/apply");
    revalidatePath(`/apply/${cleanType}`);
    revalidatePath("/dashboard");
    revalidatePath("/campus");
    revalidatePath("/admin/forms");
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to save form",
    };
  }
}

export async function deleteFormConfigAction(
  type: string
): Promise<ActionResult> {
  try {
    const { supabase, userId } = await verifyStaff(["admin"]);
    const { error } = await supabase
      .from("application_forms")
      .delete()
      .eq("type", type);
    if (error) return { ok: false, error: error.message };

    await logAudit(supabase, userId, "delete_form_config", "application_forms", type);
    updateTag("forms");
    revalidatePath("/apply");
    revalidatePath("/dashboard");
    revalidatePath("/admin/forms");
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to delete form",
    };
  }
}

// ----------------------------------------------------------------------------
// Users Management (Admin Only)
// ----------------------------------------------------------------------------
export async function updateUserProfileAction(input: {
  id: string;
  role: UserRole;
  assigned_track: TrackId | null;
}): Promise<ActionResult> {
  try {
    const { supabase, userId } = await verifyStaff(["admin"]);

    const { error } = await supabase
      .from("profiles")
      .update({
        role: input.role,
        assigned_track: input.role === "track_lead" ? input.assigned_track : null,
      })
      .eq("id", input.id);

    if (error) return { ok: false, error: error.message };

    await logAudit(supabase, userId, "update_user_role", "profiles", input.id, {
      role: input.role,
      assigned_track: input.assigned_track,
    });

    updateTag("leadership");
    revalidatePath("/admin/users");
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to update user",
    };
  }
}

export async function sendUserPasswordResetAction(input: {
  email: string;
  redirectTo: string;
}): Promise<ActionResult> {
  try {
    const { supabase, userId } = await verifyStaff(["admin"]);
    const { error } = await supabase.auth.resetPasswordForEmail(input.email, {
      redirectTo: input.redirectTo,
    });

    if (error) return { ok: false, error: error.message };

    await logAudit(
      supabase,
      userId,
      "send_password_reset",
      "profiles",
      null,
      { email: input.email }
    );
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error:
        err instanceof Error ? err.message : "Failed to send password reset",
    };
  }
}

// ----------------------------------------------------------------------------
// Admin-Only Vendor & Reimbursement Tracking
// ----------------------------------------------------------------------------
export async function saveVendorExpenseAction(input: {
  id?: string;
  event_id: string | null;
  vendor_name: string;
  category: VendorCategory;
  amount_inr: number;
  payment_status: PaymentStatus;
  paid_date: string | null;
  notes: string | null;
  bill_path: string | null;
}): Promise<ActionResult> {
  try {
    const { supabase, userId } = await verifyStaff(["admin"]);

    const payload = {
      event_id: input.event_id || null,
      vendor_name: input.vendor_name.trim(),
      category: input.category,
      amount_inr: Number(input.amount_inr),
      payment_status: input.payment_status,
      paid_date:
        input.payment_status === "paid"
          ? input.paid_date || new Date().toISOString().slice(0, 10)
          : null,
      notes: input.notes?.trim() || null,
      bill_path: input.bill_path || null,
    };

    if (input.id) {
      const { error } = await supabase
        .from("vendor_expenses")
        .update(payload)
        .eq("id", input.id);
      if (error) return { ok: false, error: error.message };
    } else {
      const { error } = await supabase
        .from("vendor_expenses")
        .insert({ ...payload, created_by: userId });
      if (error) return { ok: false, error: error.message };
    }

    await logAudit(
      supabase,
      userId,
      input.id ? "update_vendor_expense" : "create_vendor_expense",
      "vendor_expenses",
      input.id ?? null,
      { vendor_name: payload.vendor_name, amount_inr: payload.amount_inr }
    );

    revalidatePath("/admin/vendors");
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to save vendor record",
    };
  }
}

export async function deleteVendorExpenseAction(id: string): Promise<ActionResult> {
  try {
    const { supabase, userId } = await verifyStaff(["admin"]);
    const { error } = await supabase
      .from("vendor_expenses")
      .delete()
      .eq("id", id);
    if (error) return { ok: false, error: error.message };

    await logAudit(supabase, userId, "delete_vendor_expense", "vendor_expenses", id);
    revalidatePath("/admin/vendors");
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to delete record",
    };
  }
}

export async function getVendorBillSignedUrlAction(
  billPath: string
): Promise<ActionResult<string>> {
  try {
    const { supabase } = await verifyStaff(["admin"]);
    const { data, error } = await supabase.storage
      .from("vendor-bills")
      .createSignedUrl(billPath, 120);

    if (error || !data?.signedUrl) {
      return { ok: false, error: error?.message || "Failed to generate URL" };
    }
    return { ok: true, data: data.signedUrl };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to sign bill URL",
    };
  }
}

// ----------------------------------------------------------------------------
// Site Settings (Admin Only)
// ----------------------------------------------------------------------------
export async function updateAnnouncementBannerAction(
  banner: AnnouncementBannerSetting
): Promise<ActionResult> {
  try {
    const { supabase, userId } = await verifyStaff(["admin"]);

    const { error } = await supabase.from("site_settings").upsert({
      key: "announcement_banner",
      value: banner,
    });

    if (error) return { ok: false, error: error.message };

    await logAudit(
      supabase,
      userId,
      "update_announcement_banner",
      "site_settings",
      "announcement_banner",
      { enabled: banner.enabled }
    );

    updateTag("settings");
    revalidatePath("/");
    revalidatePath("/admin/settings");
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to update settings",
    };
  }
}

// ----------------------------------------------------------------------------
// Leader Groups & Leadership Members (Admin Only)
// ----------------------------------------------------------------------------
export async function saveLeaderGroupAction(input: {
  id?: string;
  name: string;
  slug: string;
  description: string | null;
  thumbnail_url?: string | null;
  maps_url?: string | null;
  sort_order: number;
}): Promise<ActionResult> {
  try {
    const { supabase, userId } = await verifyStaff(["admin"]);

    const payload = {
      name: input.name.trim(),
      slug: input.slug
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9-]+/g, "-")
        .replace(/(^-|-$)/g, ""),
      description: input.description?.trim() || null,
      thumbnail_url: input.thumbnail_url || null,
      maps_url: input.maps_url?.trim() || null,
      sort_order: Number(input.sort_order) || 0,
    };

    if (input.id) {
      const { error } = await supabase
        .from("leader_groups")
        .update(payload)
        .eq("id", input.id);
      if (error) return { ok: false, error: error.message };
    } else {
      const { error } = await supabase.from("leader_groups").insert(payload);
      if (error) return { ok: false, error: error.message };
    }

    await logAudit(
      supabase,
      userId,
      input.id ? "update_leader_group" : "create_leader_group",
      "leader_groups",
      input.id ?? null,
      { name: payload.name }
    );

    updateTag("leadership");
    revalidatePath("/");
    revalidatePath("/track-leads");
    revalidatePath("/campus");
    revalidatePath("/admin/leadership");
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to save group",
    };
  }
}

export async function deleteLeaderGroupAction(
  id: string
): Promise<ActionResult> {
  try {
    const { supabase, userId } = await verifyStaff(["admin"]);
    const { error } = await supabase
      .from("leader_groups")
      .delete()
      .eq("id", id);
    if (error) return { ok: false, error: error.message };

    await logAudit(supabase, userId, "delete_leader_group", "leader_groups", id);
    updateTag("leadership");
    revalidatePath("/");
    revalidatePath("/track-leads");
    revalidatePath("/campus");
    revalidatePath("/admin/leadership");
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to delete group",
    };
  }
}

const TRACK_LABELS: Record<TrackId, string> = {
  ai: "watsonx & Applied AI",
  cloud: "Hybrid Cloud & OpenShift",
  quantum: "Quantum & Qiskit",
  oss: "Open Source & Systems",
};

function formatAutoTenure() {
  const label = new Intl.DateTimeFormat("en-US", {
    month: "short",
    year: "numeric",
  }).format(new Date());
  return `${label} – Present`;
}

export async function saveLeadershipMemberAction(input: {
  id?: string;
  profile_id: string | null;
  full_name: string;
  role_category: LeaderCategory;
  group_id: string | null;
  track: TrackId | null;
  display_role?: string;
  institution: string | null;
  tenure?: string | null;
  bio: string | null;
  skills: string[];
  avatar_url: string | null;
  linkedin_url: string | null;
  github_url: string | null;
  is_published: boolean;
  sort_order: number;
}): Promise<ActionResult> {
  try {
    const { supabase, userId } = await verifyStaff(["admin"]);

    const derivedRole =
      input.display_role?.trim() ||
      (input.role_category === "track_lead"
        ? `${TRACK_LABELS[input.track ?? "ai"]} Track Lead`
        : input.role_category === "campus_lead"
          ? "Campus Lead"
          : "Regional Lead");

    const derivedTenure =
      input.tenure?.trim() || (!input.id ? formatAutoTenure() : null);

    const payload = {
      profile_id: input.profile_id || null,
      full_name: input.full_name.trim(),
      role_category: input.role_category,
      group_id: input.group_id || null,
      track: input.role_category === "track_lead" ? input.track : null,
      display_role: derivedRole,
      institution: input.institution?.trim() || null,
      ...(derivedTenure !== null ? { tenure: derivedTenure } : {}),
      bio: input.bio?.trim() || null,
      skills: input.skills,
      avatar_url: input.avatar_url || null,
      linkedin_url: input.linkedin_url?.trim() || null,
      github_url: input.github_url?.trim() || null,
      is_published: input.is_published,
      sort_order: Number(input.sort_order) || 0,
    };

    if (input.id) {
      const { error } = await supabase
        .from("leadership_members")
        .update(payload)
        .eq("id", input.id);
      if (error) return { ok: false, error: error.message };
    } else {
      const { error } = await supabase
        .from("leadership_members")
        .insert(payload);
      if (error) return { ok: false, error: error.message };
    }

    await logAudit(
      supabase,
      userId,
      input.id ? "update_leadership_member" : "create_leadership_member",
      "leadership_members",
      input.id ?? null,
      { full_name: payload.full_name, category: payload.role_category }
    );

    updateTag("leadership");
    revalidatePath("/");
    revalidatePath("/track-leads");
    revalidatePath("/campus");
    revalidatePath("/admin/leadership");
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to save leader",
    };
  }
}

export async function deleteLeadershipMemberAction(
  id: string
): Promise<ActionResult> {
  try {
    const { supabase, userId } = await verifyStaff(["admin"]);
    const { error } = await supabase
      .from("leadership_members")
      .delete()
      .eq("id", id);
    if (error) return { ok: false, error: error.message };

    await logAudit(
      supabase,
      userId,
      "delete_leadership_member",
      "leadership_members",
      id
    );
    updateTag("leadership");
    revalidatePath("/");
    revalidatePath("/track-leads");
    revalidatePath("/campus");
    revalidatePath("/admin/leadership");
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to delete leader",
    };
  }
}

export interface ProfileSearchHit {
  id: string;
  full_name: string;
  email: string | null;
  institution: string | null;
  avatar_url: string | null;
  bio: string | null;
  skills: string[];
  linkedin_url: string | null;
  github_url: string | null;
}

export async function searchProfilesAction(
  query: string
): Promise<ProfileSearchHit[]> {
  try {
    const { supabase } = await verifyStaff(["admin"]);
    const q = query.trim();
    let req = supabase
      .from("profiles")
      .select(
        "id, full_name, email, institution, avatar_url, bio, skills, linkedin_url, github_url"
      )
      .order("full_name", { ascending: true })
      .limit(12);

    if (q) {
      const safe = q.replace(/[%_,()]/g, "");
      req = req.or(`full_name.ilike.%${safe}%,email.ilike.%${safe}%`);
    }

    const { data } = await req;
    return (data ?? []) as ProfileSearchHit[];
  } catch {
    return [];
  }
}
