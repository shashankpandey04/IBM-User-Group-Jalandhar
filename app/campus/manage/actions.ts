"use server";

import { revalidatePath, updateTag } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { maybeAutoIssueOfferLetter } from "@/lib/auto-offer";
import type {
  ApplicationStatus,
  FormFieldSpec,
  UserRole,
} from "@/lib/types";

interface ActionResult {
  ok: boolean;
  error?: string;
}

async function verifyGroupAccess(targetGroupId: string) {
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
    .select("id, full_name, role")
    .eq("id", user.id)
    .maybeSingle();

  if (!profile) {
    throw new Error("Profile not found");
  }

  const role = profile.role as UserRole;
  if (role === "admin") {
    return { supabase, userId: user.id, fullName: profile.full_name, role };
  }

  if (role !== "campus_lead") {
    throw new Error("Forbidden: Campus Lead access required");
  }

  const { data: leadRow } = await supabase
    .from("leadership_members")
    .select("group_id")
    .eq("profile_id", user.id)
    .eq("role_category", "campus_lead")
    .eq("group_id", targetGroupId)
    .maybeSingle();

  if (!leadRow) {
    throw new Error("Forbidden: You are not assigned as Campus Lead for this group.");
  }

  return { supabase, userId: user.id, fullName: profile.full_name, role };
}

export async function updateMyGroupAction(input: {
  groupId: string;
  slug: string;
  name: string;
  description: string | null;
  maps_url: string | null;
  thumbnail_url: string | null;
}): Promise<ActionResult> {
  try {
    const { supabase } = await verifyGroupAccess(input.groupId);
    const { error } = await supabase
      .from("leader_groups")
      .update({
        name: input.name.trim(),
        description: input.description?.trim() || null,
        maps_url: input.maps_url?.trim() || null,
        thumbnail_url: input.thumbnail_url || null,
      })
      .eq("id", input.groupId);

    if (error) return { ok: false, error: error.message };

    updateTag("leadership");
    revalidatePath("/campus");
    revalidatePath(`/campus/${input.slug}`);
    revalidatePath("/campus/manage");
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to update group",
    };
  }
}

export async function saveGroupTeamMemberAction(input: {
  id?: string;
  groupId: string;
  groupSlug: string;
  full_name: string;
  role_category: "core_team" | "volunteer";
  display_role: string;
  institution: string | null;
  bio: string | null;
  skills: string[];
  avatar_url: string | null;
  linkedin_url: string | null;
  github_url: string | null;
  sort_order: number;
}): Promise<ActionResult> {
  try {
    const { supabase } = await verifyGroupAccess(input.groupId);

    const payload = {
      group_id: input.groupId,
      full_name: input.full_name.trim(),
      role_category: input.role_category,
      display_role:
        input.display_role.trim() ||
        (input.role_category === "core_team" ? "Core Team" : "Volunteer"),
      institution: input.institution?.trim() || null,
      bio: input.bio?.trim() || null,
      skills: input.skills,
      avatar_url: input.avatar_url || null,
      linkedin_url: input.linkedin_url?.trim() || null,
      github_url: input.github_url?.trim() || null,
      is_published: true,
      sort_order: Number(input.sort_order) || 0,
    };

    if (input.id) {
      const { error } = await supabase
        .from("leadership_members")
        .update(payload)
        .eq("id", input.id)
        .eq("group_id", input.groupId);
      if (error) return { ok: false, error: error.message };
    } else {
      const { error } = await supabase
        .from("leadership_members")
        .insert(payload);
      if (error) return { ok: false, error: error.message };
    }

    updateTag("leadership");
    revalidatePath(`/campus/${input.groupSlug}`);
    revalidatePath("/campus/manage");
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to save team member",
    };
  }
}

export async function deleteGroupTeamMemberAction(input: {
  id: string;
  groupId: string;
  groupSlug: string;
}): Promise<ActionResult> {
  try {
    const { supabase } = await verifyGroupAccess(input.groupId);
    const { error } = await supabase
      .from("leadership_members")
      .delete()
      .eq("id", input.id)
      .eq("group_id", input.groupId)
      .in("role_category", ["core_team", "volunteer"]);

    if (error) return { ok: false, error: error.message };

    updateTag("leadership");
    revalidatePath(`/campus/${input.groupSlug}`);
    revalidatePath("/campus/manage");
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to delete member",
    };
  }
}

export async function saveGroupFormAction(input: {
  isEdit?: boolean;
  groupId: string;
  groupSlug: string;
  type: string;
  title: string;
  description: string;
  is_open: boolean;
  include_track: boolean;
  allowed_roles: UserRole[];
  fields: FormFieldSpec[];
}): Promise<ActionResult> {
  try {
    const { supabase } = await verifyGroupAccess(input.groupId);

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
      group_id: input.groupId,
      title: input.title.trim(),
      description: input.description.trim(),
      is_open: input.is_open,
      show_on_public: false,
      show_on_dashboard: false,
      include_track: input.include_track,
      allowed_roles: input.allowed_roles,
      fields: input.fields,
    };

    const { error } = input.isEdit
      ? await supabase
          .from("application_forms")
          .update(payload)
          .eq("type", cleanType)
          .eq("group_id", input.groupId)
      : await supabase.from("application_forms").upsert(payload);

    if (error) return { ok: false, error: error.message };

    updateTag("forms");
    revalidatePath(`/campus/${input.groupSlug}`);
    revalidatePath(`/apply/${cleanType}`);
    revalidatePath("/campus/manage");
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to save form",
    };
  }
}

export async function deleteGroupFormAction(input: {
  type: string;
  groupId: string;
  groupSlug: string;
}): Promise<ActionResult> {
  try {
    const { supabase } = await verifyGroupAccess(input.groupId);
    const { error } = await supabase
      .from("application_forms")
      .delete()
      .eq("type", input.type)
      .eq("group_id", input.groupId);

    if (error) return { ok: false, error: error.message };

    updateTag("forms");
    revalidatePath(`/campus/${input.groupSlug}`);
    revalidatePath("/campus/manage");
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to delete form",
    };
  }
}

export async function reviewGroupApplicationAction(input: {
  id: string;
  groupId: string;
  groupSlug: string;
  status: ApplicationStatus;
  reviewer_notes: string;
}): Promise<ActionResult> {
  try {
    const { supabase, userId, fullName } = await verifyGroupAccess(
      input.groupId
    );

    const { data: app } = await supabase
      .from("applications")
      .select("user_id, form_type, status, timeline")
      .eq("id", input.id)
      .maybeSingle();

    if (!app) {
      return { ok: false, error: "Application not found." };
    }

    const { data: form } = await supabase
      .from("application_forms")
      .select("group_id")
      .eq("type", app.form_type)
      .maybeSingle();

    if (!form || form.group_id !== input.groupId) {
      return {
        ok: false,
        error: "Forbidden: Application does not belong to your group.",
      };
    }

    const existingTimeline = Array.isArray(app.timeline) ? app.timeline : [];
    const nextTimeline = [
      ...existingTimeline,
      {
        status: input.status,
        note: input.reviewer_notes.trim() || null,
        actor_name: fullName,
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
        issuerName: fullName,
        issuerTitle: "Campus Lead",
        groupId: input.groupId,
      });
    }

    revalidatePath("/campus/manage");
    revalidatePath("/dashboard");
    revalidatePath(`/apply/${app.form_type}`);
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to review application",
    };
  }
}
