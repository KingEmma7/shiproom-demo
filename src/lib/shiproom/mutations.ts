import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/supabase/database.types";
import type { Enums } from "@/lib/supabase/database.types";
import type {
  EditProjectInput,
  NewProjectInput,
  ProjectStage,
  UserRole,
} from "@/lib/types";

type Client = SupabaseClient<Database>;
type ActivityType = Enums<"activity_event_type">;
type ProjectUpdate = Database["public"]["Tables"]["projects"]["Update"];

export type MutationActor = {
  id: string;
  role: UserRole;
};

async function insertActivity(
  client: Client,
  params: {
    message: string;
    eventType: ActivityType;
    projectId?: string;
    actorId: string;
  }
) {
  const { error } = await client.from("activity_events").insert({
    message: params.message,
    event_type: params.eventType,
    project_id: params.projectId ?? null,
    actor_profile_id: params.actorId,
  });
  if (error) throw error;
}

async function getActorName(client: Client, actorId: string) {
  const { data } = await client
    .from("profiles")
    .select("full_name")
    .eq("id", actorId)
    .single();
  return data?.full_name ?? "Someone";
}

function stageFlags(stage: ProjectStage) {
  return {
    stage,
    help_needed: stage === "needs_help",
    demo_ready: stage === "demo_ready",
    shipped: stage === "shipped",
  };
}

function scopedProjectUpdate(
  client: Client,
  actor: MutationActor,
  projectId: string,
  values: ProjectUpdate
) {
  let query = client.from("projects").update(values).eq("id", projectId);
  if (actor.role !== "organizer") {
    query = query.eq("owner_profile_id", actor.id);
  }
  return query;
}

export async function addProject(
  client: Client,
  actor: MutationActor,
  input: NewProjectInput
) {
  const stage = input.stage ?? "idea";
  const actorName =
    input.builderName.trim() || (await getActorName(client, actor.id));

  const { data, error } = await client
    .from("projects")
    .insert({
      owner_profile_id: actor.id,
      team_name: input.title.trim(),
      project_name: input.title.trim(),
      description: input.pitch.trim(),
      track: input.track?.trim() || "General",
      ...stageFlags(stage),
    })
    .select("id")
    .single();

  if (error) throw error;

  await insertActivity(client, {
    message: `${actorName} added ${input.title.trim()}`,
    eventType: "project_added",
    projectId: data.id,
    actorId: actor.id,
  });

  return data.id;
}

export async function editProject(
  client: Client,
  actor: MutationActor,
  projectId: string,
  input: EditProjectInput
) {
  const actorName = await getActorName(client, actor.id);

  const { error } = await scopedProjectUpdate(client, actor, projectId, {
    team_name: input.title.trim(),
    project_name: input.title.trim(),
    description: input.pitch.trim(),
  });

  if (error) throw error;

  await insertActivity(client, {
    message: `${actorName} updated ${input.title.trim()}`,
    eventType: "project_edited",
    projectId,
    actorId: actor.id,
  });
}

export async function updateProjectStage(
  client: Client,
  actor: MutationActor,
  projectId: string,
  stage: ProjectStage,
  projectTitle: string
) {
  const actorName = await getActorName(client, actor.id);

  const { error } = await scopedProjectUpdate(
    client,
    actor,
    projectId,
    stageFlags(stage)
  );

  if (error) throw error;

  await insertActivity(client, {
    message: `${actorName} moved ${projectTitle} to ${stage.replace(/_/g, " ")}`,
    eventType: "stage_changed",
    projectId,
    actorId: actor.id,
  });
}

export async function requestHelp(
  client: Client,
  actor: MutationActor,
  projectId: string,
  projectTitle: string,
  note?: string
) {
  const actorName = await getActorName(client, actor.id);
  const summary = note?.trim() || "Needs help in the room";

  const { error: projectError } = await scopedProjectUpdate(
    client,
    actor,
    projectId,
    {
      stage: "needs_help",
      help_needed: true,
      help_summary: summary,
    }
  );

  if (projectError) throw projectError;

  const { error: helpError } = await client.from("help_requests").insert({
    project_id: projectId,
    title: `Help with ${projectTitle}`,
    description: summary,
    status: "open",
  });

  if (helpError) throw helpError;

  await insertActivity(client, {
    message: `${actorName} requested help on ${projectTitle}`,
    eventType: "help_requested",
    projectId,
    actorId: actor.id,
  });
}

export async function claimHelpRequest(
  client: Client,
  actor: MutationActor,
  helpRequestId: string,
  projectTitle: string
) {
  const mentorName = await getActorName(client, actor.id);

  const { data: hr, error } = await client
    .from("help_requests")
    .update({
      status: "claimed",
      claimed_by: actor.id,
    })
    .eq("id", helpRequestId)
    .eq("status", "open")
    .select("project_id")
    .single();

  if (error) throw error;

  await insertActivity(client, {
    message: `${mentorName} claimed help for ${projectTitle}`,
    eventType: "help_claimed",
    projectId: hr.project_id,
    actorId: actor.id,
  });
}

export async function claimHelpForProject(
  client: Client,
  actor: MutationActor,
  projectId: string,
  projectTitle: string
) {
  const { data: open } = await client
    .from("help_requests")
    .select("id")
    .eq("project_id", projectId)
    .eq("status", "open")
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (!open) throw new Error("No open help request for this project");
  await claimHelpRequest(client, actor, open.id, projectTitle);
}

export async function markDemoReady(
  client: Client,
  actor: MutationActor,
  projectId: string,
  projectTitle: string
) {
  const actorName = await getActorName(client, actor.id);

  const { error } = await scopedProjectUpdate(client, actor, projectId, {
    stage: "demo_ready",
    demo_ready: true,
    help_needed: false,
    help_summary: null,
  });

  if (error) throw error;

  await insertActivity(client, {
    message: `${actorName} marked ${projectTitle} ready to demo`,
    eventType: "demo_ready",
    projectId,
    actorId: actor.id,
  });
}

export async function markShipped(
  client: Client,
  actor: MutationActor,
  projectId: string,
  projectTitle: string
) {
  const actorName = await getActorName(client, actor.id);

  const { error } = await scopedProjectUpdate(client, actor, projectId, {
    stage: "shipped",
    shipped: true,
    demo_ready: false,
    help_needed: false,
  });

  if (error) throw error;

  await insertActivity(client, {
    message: `${actorName} shipped ${projectTitle}`,
    eventType: "shipped",
    projectId,
    actorId: actor.id,
  });
}

export async function toggleMentorAvailability(
  client: Client,
  mentorId: string,
  isAvailable: boolean
) {
  const { error } = await client
    .from("profiles")
    .update({ mentor_is_available: isAvailable })
    .eq("id", mentorId);

  if (error) throw error;
}
