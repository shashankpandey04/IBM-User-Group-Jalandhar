import type { SupabaseClient } from "@supabase/supabase-js";
import type { LeaderCategory } from "@/lib/types";

function generateReferenceCode() {
  const year = new Date().getFullYear();
  const rand = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `IBMUG-JAL-${year}-${rand}`;
}

function mapFormToOfferRole(
  formType: string,
  formTitle: string,
  isCampusGroup: boolean
): { roleCategory: LeaderCategory; roleTitle: string } {
  const lower = formType.toLowerCase();

  if (isCampusGroup) {
    if (lower.includes("core") || lower.includes("team")) {
      return {
        roleCategory: "core_team",
        roleTitle: formTitle || "Campus Core Team",
      };
    }
    return {
      roleCategory: "volunteer",
      roleTitle: formTitle || "Campus Volunteer",
    };
  }

  if (lower === "campus_lead") {
    return { roleCategory: "campus_lead", roleTitle: "Campus Lead" };
  }
  if (lower === "track_lead") {
    return { roleCategory: "track_lead", roleTitle: "Track Lead" };
  }
  if (lower === "event_pitch") {
    return {
      roleCategory: "campus_lead",
      roleTitle: "Campus Event Host",
    };
  }
  if (lower === "cfp") {
    return {
      roleCategory: "volunteer",
      roleTitle: "Community Speaker (CFP)",
    };
  }

  return {
    roleCategory: "volunteer",
    roleTitle: formTitle || formType.replace(/_/g, " "),
  };
}

export async function maybeAutoIssueOfferLetter({
  supabase,
  formType,
  applicantUserId,
  issuerId,
  issuerName,
  issuerTitle,
  groupId,
}: {
  supabase: SupabaseClient;
  formType: string;
  applicantUserId: string;
  issuerId: string;
  issuerName: string;
  issuerTitle: string;
  groupId?: string | null;
}) {
  const [{ data: applicant }, { data: form }] = await Promise.all([
    supabase
      .from("profiles")
      .select("id, full_name, email, institution")
      .eq("id", applicantUserId)
      .maybeSingle(),
    supabase
      .from("application_forms")
      .select("title")
      .eq("type", formType)
      .maybeSingle(),
  ]);

  if (!applicant || !applicant.email) return;

  const { roleCategory, roleTitle } = mapFormToOfferRole(
    formType,
    form?.title || formType,
    Boolean(groupId)
  );

  // Prevent duplicate offer letters if an approved application is saved again
  let dupQuery = supabase
    .from("offer_letters")
    .select("id")
    .eq("recipient_profile_id", applicant.id)
    .eq("role_title", roleTitle)
    .neq("status", "revoked");

  if (groupId) {
    dupQuery = dupQuery.eq("group_id", groupId);
  } else {
    dupQuery = dupQuery.is("group_id", null);
  }

  const { data: existing } = await dupQuery.limit(1).maybeSingle();
  if (existing) return;

  const year = new Date().getFullYear();

  await supabase.from("offer_letters").insert({
    reference_code: generateReferenceCode(),
    recipient_profile_id: applicant.id,
    recipient_name: applicant.full_name,
    recipient_email: applicant.email.toLowerCase(),
    role_category: roleCategory,
    role_title: roleTitle,
    group_id: groupId || null,
    institution: applicant.institution || null,
    tenure: `${year}-${year + 1}`,
    description: `Congratulations! Your application for "${form?.title || formType}" has been accepted. Please review and digitally sign this offer letter to activate your role.`,
    issued_by: issuerId,
    issuer_name: issuerName,
    issuer_title: issuerTitle,
    status: "pending",
  });
}
