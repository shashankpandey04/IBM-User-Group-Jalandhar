import { io } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { Profile, UserRole } from "@/lib/types";

export interface AuthSession {
  userId: string;
  email: string | null;
  profile: Profile;
}

export async function getCurrentUserWithProfile(): Promise<AuthSession | null> {
  await io();

  if (
    !process.env.NEXT_PUBLIC_SUPABASE_URL ||
    !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
  ) {
    return null;
  }

  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return null;
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  if (profileError) {
    console.error("Error fetching profile:", profileError.message);
  }

  if (!profile) {
    const meta = user.user_metadata ?? {};
    const fullName =
      (typeof meta.full_name === "string" && meta.full_name.trim()) ||
      (typeof meta.name === "string" && meta.name.trim()) ||
      user.email?.split("@")[0] ||
      "Community Member";

    const { data: created, error: insertError } = await supabase
      .from("profiles")
      .insert({
        id: user.id,
        full_name: fullName,
        email: user.email ?? null,
        role: "member",
      })
      .select("*")
      .maybeSingle();

    if (insertError || !created) {
      // Fallback in-memory profile so an authenticated user is not trapped in a /login loop
      return {
        userId: user.id,
        email: user.email ?? null,
        profile: {
          id: user.id,
          full_name: fullName,
          email: user.email ?? null,
          avatar_url: null,
          github_url: null,
          linkedin_url: null,
          role: "member",
          assigned_track: null,
          is_public_profile: false,
          display_role: null,
          institution: null,
          tenure: null,
          bio: null,
          skills: [],
          created_at: new Date().toISOString(),
        },
      };
    }

    return {
      userId: user.id,
      email: user.email ?? null,
      profile: created as Profile,
    };
  }

  return {
    userId: user.id,
    email: user.email ?? null,
    profile: profile as Profile,
  };
}

export async function requireUser(nextPath = "/dashboard"): Promise<AuthSession> {
  const session = await getCurrentUserWithProfile();
  if (!session) {
    redirect(`/login?next=${encodeURIComponent(nextPath)}`);
  }
  return session;
}

export async function requireRole(
  allowedRoles: UserRole[],
  nextPath = "/admin"
): Promise<AuthSession> {
  const session = await requireUser(nextPath);
  if (!allowedRoles.includes(session.profile.role)) {
    redirect("/dashboard");
  }
  return session;
}
