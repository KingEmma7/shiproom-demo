import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/supabase/database.types";
import {
  mapActivity,
  mapHelpRequest,
  mapMentor,
  mapProject,
} from "@/lib/shiproom/mappers";
import type { BoardSnapshot } from "@/lib/types";

type Client = SupabaseClient<Database>;

export async function fetchBoardSnapshot(
  client: Client
): Promise<BoardSnapshot> {
  const [projectsRes, profilesRes, helpRes, activityRes] = await Promise.all([
    client
      .from("projects")
      .select(
        "*, owner:profiles!projects_owner_profile_id_fkey(full_name)"
      )
      .order("updated_at", { ascending: false }),
    client
      .from("profiles")
      .select("*")
      .in("role", ["mentor", "organizer"])
      .order("full_name"),
    client
      .from("help_requests")
      .select(
        `
        *,
        claimed:profiles!help_requests_claimed_by_fkey(full_name),
        project:projects(
          project_name,
          stage,
          owner:profiles!projects_owner_profile_id_fkey(full_name)
        )
      `
      )
      .order("created_at", { ascending: false }),
    client
      .from("activity_events")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(40),
  ]);

  if (projectsRes.error) throw projectsRes.error;
  if (profilesRes.error) throw profilesRes.error;
  if (helpRes.error) throw helpRes.error;
  if (activityRes.error) throw activityRes.error;

  type HelpRow = Parameters<typeof mapHelpRequest>[0];
  type ProjectRow = Parameters<typeof mapProject>[0];

  const helpRows = (helpRes.data ?? []) as HelpRow[];
  const projects = (projectsRes.data ?? []).map((row) =>
    mapProject(row as ProjectRow)
  );

  const openHelpByProject = new Map(
    helpRows
      .filter((h) => h.status === "open" || h.status === "claimed")
      .map((h) => [h.project_id, h])
  );

  for (const p of projects) {
    const hr = openHelpByProject.get(p.id);
    if (hr?.status === "claimed" && hr.claimed_by) {
      p.helpClaimedBy = hr.claimed?.full_name;
    }
  }

  return {
    projects,
    mentors: (profilesRes.data ?? []).map(mapMentor),
    helpRequests: helpRows.map(mapHelpRequest),
    activities: (activityRes.data ?? []).map(mapActivity),
  };
}
