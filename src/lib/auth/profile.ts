import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/supabase/database.types";
import type { UserProfile, UserRole } from "@/lib/types";

type Client = SupabaseClient<Database>;

export async function fetchUserProfile(
  client: Client,
  userId: string
): Promise<UserProfile | null> {
  const { data, error } = await client
    .from("profiles")
    .select("id, full_name, role, mentor_is_available")
    .eq("id", userId)
    .maybeSingle();

  if (error) throw error;
  if (!data) return null;

  return {
    id: data.id,
    fullName: data.full_name,
    role: data.role as UserRole,
    mentorIsAvailable: data.mentor_is_available,
  };
}
