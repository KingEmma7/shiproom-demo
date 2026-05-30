import {
  INITIAL_ACTIVITIES,
  INITIAL_MENTORS,
  INITIAL_PROJECTS,
} from "@/lib/mock-data";
import type {
  ActivityItem,
  BoardSnapshot,
  EditProjectInput,
  HelpRequest,
  NewProjectInput,
  Project,
  ProjectStage,
} from "@/lib/types";

export type MockState = BoardSnapshot;

function uid(prefix: string): string {
  return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
}

function prependActivity(
  activities: ActivityItem[],
  item: Omit<ActivityItem, "id">
): ActivityItem[] {
  return [{ ...item, id: uid("a") }, ...activities].slice(0, 40);
}

export const initialMockState: MockState = {
  projects: INITIAL_PROJECTS,
  mentors: INITIAL_MENTORS,
  activities: INITIAL_ACTIVITIES,
  helpRequests: [],
};

export function deriveMockHelpRequests(projects: Project[]): HelpRequest[] {
  return projects
    .filter((p) => p.helpRequested && p.stage !== "shipped")
    .map((p) => ({
      id: `mock-hr-${p.id}`,
      projectId: p.id,
      title: `Help with ${p.title}`,
      description: p.helpNote ?? "Needs help in the room",
      status: p.helpClaimedBy ? ("claimed" as const) : ("open" as const),
      claimedByName: p.helpClaimedBy,
      projectName: p.title,
      builderName: p.builderName,
      projectStage: p.stage,
      updatedAt: p.updatedAt,
    }));
}

type MockAction =
  | { type: "ADD_PROJECT"; payload: NewProjectInput }
  | { type: "EDIT_PROJECT"; payload: { id: string; data: EditProjectInput } }
  | { type: "SET_STAGE"; payload: { id: string; stage: ProjectStage } }
  | { type: "REQUEST_HELP"; payload: { id: string; note?: string } }
  | { type: "CLAIM_HELP"; payload: { id: string; mentorName: string } }
  | { type: "MARK_DEMO_READY"; payload: { id: string } }
  | { type: "MARK_SHIPPED"; payload: { id: string } }
  | { type: "TOGGLE_MENTOR"; payload: { id: string } };

export function mockReducer(state: MockState, action: MockAction): MockState {
  const at = new Date().toISOString();
  let next: MockState = state;

  switch (action.type) {
    case "ADD_PROJECT": {
      const { payload } = action;
      const project: Project = {
        id: uid("p"),
        builderName: payload.builderName.trim(),
        title: payload.title.trim(),
        pitch: payload.pitch.trim(),
        githubUrl: payload.githubUrl?.trim() || undefined,
        stage: payload.stage ?? "idea",
        helpRequested: false,
        updatedAt: at,
      };
      next = {
        ...state,
        projects: [project, ...state.projects],
        activities: prependActivity(state.activities, {
          kind: "project_added",
          message: `${project.builderName} added ${project.title}`,
          at,
          projectId: project.id,
        }),
      };
      break;
    }
    case "EDIT_PROJECT": {
      const { id, data } = action.payload;
      const existing = state.projects.find((p) => p.id === id);
      if (!existing) return state;
      const project: Project = {
        ...existing,
        builderName: data.builderName.trim(),
        title: data.title.trim(),
        pitch: data.pitch.trim(),
        githubUrl: data.githubUrl?.trim() || undefined,
        updatedAt: at,
      };
      next = {
        ...state,
        projects: state.projects.map((p) => (p.id === id ? project : p)),
        activities: prependActivity(state.activities, {
          kind: "project_edited",
          message: `${project.builderName} updated ${project.title}`,
          at,
          projectId: id,
        }),
      };
      break;
    }
    case "SET_STAGE": {
      const { id, stage } = action.payload;
      const existing = state.projects.find((p) => p.id === id);
      if (!existing || existing.stage === stage) return state;
      const project: Project = {
        ...existing,
        stage,
        helpRequested: stage === "needs_help" ? true : existing.helpRequested,
        updatedAt: at,
        demoReadyAt: stage === "demo_ready" ? at : existing.demoReadyAt,
        shippedAt: stage === "shipped" ? at : existing.shippedAt,
      };
      next = {
        ...state,
        projects: state.projects.map((p) => (p.id === id ? project : p)),
        activities: prependActivity(state.activities, {
          kind: "stage_changed",
          message: `${project.builderName} moved ${project.title} to ${stage.replace(/_/g, " ")}`,
          at,
          projectId: id,
        }),
      };
      break;
    }
    case "REQUEST_HELP": {
      const { id, note } = action.payload;
      const existing = state.projects.find((p) => p.id === id);
      if (!existing) return state;
      const project: Project = {
        ...existing,
        stage: "needs_help",
        helpRequested: true,
        helpNote: note?.trim() || existing.helpNote,
        helpClaimedBy: undefined,
        updatedAt: at,
      };
      next = {
        ...state,
        projects: state.projects.map((p) => (p.id === id ? project : p)),
        activities: prependActivity(state.activities, {
          kind: "help_requested",
          message: `${project.builderName} requested help on ${project.title}`,
          at,
          projectId: id,
        }),
      };
      break;
    }
    case "CLAIM_HELP": {
      const { id, mentorName } = action.payload;
      const existing = state.projects.find((p) => p.id === id);
      if (!existing || !existing.helpRequested) return state;
      const project: Project = {
        ...existing,
        helpClaimedBy: mentorName,
        updatedAt: at,
      };
      next = {
        ...state,
        projects: state.projects.map((p) => (p.id === id ? project : p)),
        activities: prependActivity(state.activities, {
          kind: "help_claimed",
          message: `${mentorName} claimed help for ${project.title}`,
          at,
          projectId: id,
        }),
      };
      break;
    }
    case "MARK_DEMO_READY": {
      const { id } = action.payload;
      const existing = state.projects.find((p) => p.id === id);
      if (!existing) return state;
      const project: Project = {
        ...existing,
        stage: "demo_ready",
        helpRequested: false,
        demoReadyAt: at,
        updatedAt: at,
      };
      next = {
        ...state,
        projects: state.projects.map((p) => (p.id === id ? project : p)),
        activities: prependActivity(state.activities, {
          kind: "demo_ready",
          message: `${project.builderName} marked ${project.title} ready to demo`,
          at,
          projectId: id,
        }),
      };
      break;
    }
    case "MARK_SHIPPED": {
      const { id } = action.payload;
      const existing = state.projects.find((p) => p.id === id);
      if (!existing) return state;
      const project: Project = {
        ...existing,
        stage: "shipped",
        helpRequested: false,
        shippedAt: at,
        updatedAt: at,
      };
      next = {
        ...state,
        projects: state.projects.map((p) => (p.id === id ? project : p)),
        activities: prependActivity(state.activities, {
          kind: "shipped",
          message: `${project.builderName} shipped ${project.title}`,
          at,
          projectId: id,
        }),
      };
      break;
    }
    case "TOGGLE_MENTOR": {
      next = {
        ...state,
        mentors: state.mentors.map((m) =>
          m.id === action.payload.id
            ? { ...m, isAvailable: !m.isAvailable }
            : m
        ),
      };
      break;
    }
    default:
      return state;
  }

  return { ...next, helpRequests: deriveMockHelpRequests(next.projects) };
}
