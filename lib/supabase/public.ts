import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/**
 * Stateless Supabase client for public cached queries ('use cache').
 * Does not touch cookies() so it is safe inside Next.js 16 Cache Components.
 */
export function createPublicClient(): SupabaseClient | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!url || !key) {
    return null;
  }

  return createClient(url, key, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}
