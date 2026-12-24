"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import type {
  ApplicationFormType,
  ApplicationTimelineEntry,
  TrackId,
  UserRole,
} from "@/lib/types";

export interface SubmitApplicationResult {
  ok: boolean;
  error?: string;
}

export async function submitApplicationAction(input: {
  formType: ApplicationFormType;
  track: TrackId | null;
  payload: Record<string, string>;
}): Promise<SubmitApplicationResult> {
  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return { ok: false, error: "You must be signed in to apply." };
  }

  const [{ data: profile }, { data: form }, { data: existing }] =
    await Promise.all([
      supabase
        .from("profiles")
        .select("role, full_name")
        .eq("id", user.id)
        .maybeSingle(),
      supabase
        .from("application_forms")
        .select("type, is_open, allowed_roles")
        .eq("type", input.formType)
        .maybeSingle(),
      supabase
        .from("applications")
        .select("id")
        .eq("form_type", input.formType)
        .eq("user_id", user.id)
        .maybeSingle(),
    ]);

  if (!profile) {
    return { ok: false, error: "User profile not found." };
  }

  if (!form) {
    return { ok: false, error: "Application form not found." };
  }

  if (existing) {
    return {
      ok: false,
      error:
        "You have already submitted this application. Track its status in your Member Portal.",
    };
  }

  if (!form.is_open) {
    return {
      ok: false,
      error: "This application form is currently closed.",
    };
  }

  const role = profile.role as UserRole;
  const allowedRoles = form.allowed_roles as UserRole[];
  if (!allowedRoles.includes(role)) {
    return {
      ok: false,
      error: `Your current role (${role}) is not eligible for this form. Allowed roles: ${allowedRoles.join(", ")}.`,
    };
  }

  const initialTimeline: ApplicationTimelineEntry[] = [
    {
      status: "submitted",
      note: "Application submitted",
      actor_name: profile.full_name || "Applicant",
      created_at: new Date().toISOString(),
    },
  ];

  const { error: insertError } = await supabase.from("applications").insert({
    form_type: input.formType,
    user_id: user.id,
    track: input.track,
    status: "submitted",
    payload: input.payload,
    timeline: initialTimeline,
  });

  if (insertError) {
    if (insertError.code === "23505") {
      return {
        ok: false,
        error: "You have already submitted this application.",
      };
    }
    return { ok: false, error: insertError.message };
  }

  revalidatePath("/dashboard");
  revalidatePath("/apply");
  revalidatePath(`/apply/${input.formType}`);
  revalidatePath("/admin/applications");
  return { ok: true };
}
