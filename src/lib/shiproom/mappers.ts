import type { Tables } from "@/lib/supabase/database.types";
import type {
  ActivityItem,
  ActivityKind,
  HelpRequest,
  Mentor,
  Project,
  ProjectStage,
} from "@/lib/types";

type ProjectRow = Tables<"projects"> & {
  owner?: { full_name: string } | null;
};

type HelpRow = Tables<"help_requests"> & {
  claimed?: { full_name: string } | null;
  project?: {
    project_name: string;
    stage: ProjectStage;
    owner?: { full_name: string } | null;
  } | null;
};

type ActivityRow = Tables<"activity_events">;

type ProfileRow = Tables<"profiles">;

const ACTIVITY_KIND_MAP: Record<string, ActivityKind> = {
  project_added: "project_added",
  project_edited: "project_edited",
  stage_changed: "stage_changed",
  help_requested: "help_requested",
  help_claimed: "help_claimed",
  help_resolved: "help_resolved",
  demo_ready: "demo_ready",
  shipped: "shipped",
};

export function mapProject(row: ProjectRow): Project {
  const ownerName =
    row.owner?.full_name ??
    (row as { profiles?: { full_name: string } }).profiles?.full_name ??
    "Builder";

  return {
    id: row.id,
    ownerProfileId: row.owner_profile_id,
    builderName: ownerName,
    title: row.project_name,
    pitch: row.description,
    stage: row.stage as ProjectStage,
    helpRequested: row.help_needed,
    helpNote: row.help_summary ?? undefined,
    updatedAt: row.updated_at,
    demoReadyAt: row.demo_ready ? row.updated_at : undefined,
    shippedAt: row.shipped ? row.updated_at : undefined,
  };
}

export function mapMentor(row: ProfileRow): Mentor {
  return {
    id: row.id,
    name: row.full_name,
    isAvailable: row.mentor_is_available,
  };
}

export function mapHelpRequest(row: HelpRow): HelpRequest {
  const project = row.project;
  const builderName =
    project?.owner?.full_name ??
    (project as { profiles?: { full_name: string } } | null)?.profiles
      ?.full_name ??
    "Builder";

  return {
    id: row.id,
    projectId: row.project_id,
    title: row.title,
    description: row.description,
    status: row.status,
    claimedById: row.claimed_by ?? undefined,
    claimedByName: row.claimed?.full_name ?? undefined,
    projectName: project?.project_name ?? "Project",
    builderName,
    projectStage: (project?.stage ?? "building") as ProjectStage,
    updatedAt: row.updated_at,
  };
}

export function mapActivity(row: ActivityRow): ActivityItem {
  return {
    id: row.id,
    kind: ACTIVITY_KIND_MAP[row.event_type] ?? "stage_changed",
    message: row.message,
    at: row.created_at,
    projectId: row.project_id ?? undefined,
  };
}
