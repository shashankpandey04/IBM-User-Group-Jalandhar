"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import type { LeaderCategory, UserRole } from "@/lib/types";

interface ActionResult {
  ok: boolean;
  error?: string;
}

function generateReferenceCode() {
  const year = new Date().getFullYear();
  const rand = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `IBMUG-JAL-${year}-${rand}`;
}

export async function issueOfferLetterAction(input: {
  recipient_profile_id?: string | null;
  recipient_name: string;
  recipient_email: string;
  role_category: LeaderCategory;
  role_title: string;
  group_id?: string | null;
  institution?: string | null;
  tenure: string;
  description?: string | null;
}): Promise<ActionResult> {
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error: authErr,
    } = await supabase.auth.getUser();

    if (authErr || !user) {
      return { ok: false, error: "You must be signed in." };
    }

    const { data: issuerProfile } = await supabase
      .from("profiles")
      .select("id, full_name, role")
      .eq("id", user.id)
      .maybeSingle();

    if (!issuerProfile) {
      return { ok: false, error: "Profile not found." };
    }

    const issuerRole = issuerProfile.role as UserRole;

    // Strict ownership boundary:
    // - Admin manages campus_lead, track_lead, leadership ONLY (NOT campus core_team/volunteer).
    // - Campus Lead manages core_team & volunteer ONLY for their own assigned group.
    if (issuerRole === "admin") {
      if (!["campus_lead", "track_lead", "leadership"].includes(input.role_category)) {
        return {
          ok: false,
          error:
            "Campus Core Team and Volunteer offer letters are managed directly by Campus Leads.",
        };
      }
    } else if (issuerRole === "campus_lead") {
      if (!["core_team", "volunteer"].includes(input.role_category)) {
        return {
          ok: false,
          error:
            "Campus Leads can only issue offer letters for Core Team and Volunteers.",
        };
      }
      if (!input.group_id) {
        return { ok: false, error: "Campus group is required." };
      }
      const { data: leadRow } = await supabase
        .from("leadership_members")
        .select("group_id")
        .eq("profile_id", user.id)
        .eq("role_category", "campus_lead")
        .eq("group_id", input.group_id)
        .maybeSingle();

      if (!leadRow) {
        return {
          ok: false,
          error: "Forbidden: You are not assigned as Campus Lead for this group.",
        };
      }
    } else {
      return { ok: false, error: "Forbidden: Insufficient permissions." };
    }

    const cleanEmail = input.recipient_email.trim().toLowerCase();
    const cleanName = input.recipient_name.trim();
    if (!cleanName || !cleanEmail) {
      return { ok: false, error: "Recipient name and email are required." };
    }

    // Auto-link recipient profile if registered
    let resolvedProfileId = input.recipient_profile_id || null;
    if (!resolvedProfileId) {
      const { data: matched } = await supabase
        .from("profiles")
        .select("id")
        .ilike("email", cleanEmail)
        .maybeSingle();
      resolvedProfileId = matched?.id ?? null;
    }

    const issuerTitle =
      issuerRole === "admin" ? "Regional Lead / Admin" : "Campus Lead";

    const { error } = await supabase.from("offer_letters").insert({
      reference_code: generateReferenceCode(),
      recipient_profile_id: resolvedProfileId,
      recipient_name: cleanName,
      recipient_email: cleanEmail,
      role_category: input.role_category,
      role_title: input.role_title.trim(),
      group_id: input.group_id || null,
      institution: input.institution?.trim() || null,
      tenure: input.tenure.trim() || "2026–2027",
      description: input.description?.trim() || null,
      issued_by: user.id,
      issuer_name: issuerProfile.full_name,
      issuer_title: issuerTitle,
      status: "pending",
    });

    if (error) {
      return { ok: false, error: error.message };
    }

    revalidatePath("/dashboard");
    revalidatePath("/admin/offers");
    revalidatePath("/campus/manage");
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to issue offer letter",
    };
  }
}

export async function revokeOfferLetterAction(
  offerId: string
): Promise<ActionResult> {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return { ok: false, error: "Unauthorized" };

    const { error } = await supabase
      .from("offer_letters")
      .update({ status: "revoked" })
      .eq("id", offerId);

    if (error) return { ok: false, error: error.message };

    revalidatePath("/dashboard");
    revalidatePath("/admin/offers");
    revalidatePath("/campus/manage");
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to revoke offer",
    };
  }
}

export async function acceptOfferLetterAction(input: {
  offerId: string;
  signedName: string;
  signatureDataUrl: string;
}): Promise<ActionResult> {
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error: authErr,
    } = await supabase.auth.getUser();

    if (authErr || !user) {
      return { ok: false, error: "You must be signed in to sign." };
    }

    const cleanSignedName = input.signedName.trim();
    if (cleanSignedName.length < 2) {
      return { ok: false, error: "Please enter your full legal name." };
    }

    if (!input.signatureDataUrl.startsWith("data:image/png;base64,")) {
      return { ok: false, error: "Please draw your digital signature." };
    }

    const { error } = await supabase
      .from("offer_letters")
      .update({
        status: "accepted",
        recipient_profile_id: user.id,
        signed_name: cleanSignedName,
        signature_data_url: input.signatureDataUrl,
        signed_at: new Date().toISOString(),
      })
      .eq("id", input.offerId)
      .eq("status", "pending");

    if (error) {
      return { ok: false, error: error.message };
    }

    revalidatePath("/dashboard");
    revalidatePath("/admin/offers");
    revalidatePath("/campus/manage");
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error:
        err instanceof Error ? err.message : "Failed to sign offer letter",
    };
  }
}
