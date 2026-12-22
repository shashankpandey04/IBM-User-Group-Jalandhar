"use server";

import { revalidatePath, updateTag } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export async function updateOwnProfileAction(input: {
  full_name: string;
  institution: string | null;
  bio: string | null;
  skills: string[];
  linkedin_url: string | null;
  github_url: string | null;
  avatar_url: string | null;
}): Promise<{ ok: boolean; error?: string }> {
  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return { ok: false, error: "Unauthorized" };
  }

  const { error } = await supabase
    .from("profiles")
    .update({
      full_name: input.full_name.trim(),
      institution: input.institution?.trim() || null,
      bio: input.bio?.trim() || null,
      skills: input.skills,
      linkedin_url: input.linkedin_url?.trim() || null,
      github_url: input.github_url?.trim() || null,
      avatar_url: input.avatar_url || null,
    })
    .eq("id", user.id);

  if (error) {
    return { ok: false, error: error.message };
  }

  updateTag("leadership");
  revalidatePath("/dashboard");
  revalidatePath("/dashboard/profile");
  revalidatePath("/");
  revalidatePath("/track-leads");
  revalidatePath("/campus-leads");
  return { ok: true };
}
