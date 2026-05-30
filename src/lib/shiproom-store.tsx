"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useReducer,
  type ReactNode,
} from "react";
import {
  INITIAL_ACTIVITIES,
  INITIAL_MENTORS,
  INITIAL_PROJECTS,
} from "./mock-data";
import type {
  ActivityItem,
  EditProjectInput,
  Mentor,
  NewProjectInput,
  Project,
  ProjectStage,
} from "./types";

type State = {
  projects: Project[];
  mentors: Mentor[];
  activities: ActivityItem[];
};

type Action =
  | { type: "ADD_PROJECT"; payload: NewProjectInput }
  | { type: "EDIT_PROJECT"; payload: { id: string; data: EditProjectInput } }
  | { type: "SET_STAGE"; payload: { id: string; stage: ProjectStage } }
  | { type: "REQUEST_HELP"; payload: { id: string; note?: string } }
  | { type: "CLAIM_HELP"; payload: { id: string; mentorName: string } }
  | { type: "MARK_DEMO_READY"; payload: { id: string } }
  | { type: "MARK_SHIPPED"; payload: { id: string } }
  | { type: "TOGGLE_MENTOR"; payload: { id: string } };

function uid(prefix: string): string {
  return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
}

function prependActivity(
  activities: ActivityItem[],
  item: Omit<ActivityItem, "id">
): ActivityItem[] {
  return [{ ...item, id: uid("a") }, ...activities].slice(0, 40);
}

function reducer(state: State, action: Action): State {
  const at = new Date().toISOString();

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
      return {
        ...state,
        projects: [project, ...state.projects],
        activities: prependActivity(state.activities, {
          kind: "project_added",
          message: `${project.builderName} added ${project.title}`,
          at,
          projectId: project.id,
        }),
      };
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
      return {
        ...state,
        projects: state.projects.map((p) => (p.id === id ? project : p)),
        activities: prependActivity(state.activities, {
          kind: "project_edited",
          message: `${project.builderName} updated ${project.title}`,
          at,
          projectId: id,
        }),
      };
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
      return {
        ...state,
        projects: state.projects.map((p) => (p.id === id ? project : p)),
        activities: prependActivity(state.activities, {
          kind: "stage_changed",
          message: `${project.builderName} moved ${project.title} to ${stage.replace(/_/g, " ")}`,
          at,
          projectId: id,
        }),
      };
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
      return {
        ...state,
        projects: state.projects.map((p) => (p.id === id ? project : p)),
        activities: prependActivity(state.activities, {
          kind: "help_requested",
          message: `${project.builderName} requested help on ${project.title}`,
          at,
          projectId: id,
        }),
      };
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
      return {
        ...state,
        projects: state.projects.map((p) => (p.id === id ? project : p)),
        activities: prependActivity(state.activities, {
          kind: "help_claimed",
          message: `${mentorName} claimed help for ${project.title}`,
          at,
          projectId: id,
        }),
      };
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
      return {
        ...state,
        projects: state.projects.map((p) => (p.id === id ? project : p)),
        activities: prependActivity(state.activities, {
          kind: "demo_ready",
          message: `${project.builderName} marked ${project.title} ready to demo`,
          at,
          projectId: id,
        }),
      };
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
      return {
        ...state,
        projects: state.projects.map((p) => (p.id === id ? project : p)),
        activities: prependActivity(state.activities, {
          kind: "shipped",
          message: `${project.builderName} shipped ${project.title}`,
          at,
          projectId: id,
        }),
      };
    }
    case "TOGGLE_MENTOR": {
      const { id } = action.payload;
      return {
        ...state,
        mentors: state.mentors.map((m) =>
          m.id === id ? { ...m, isAvailable: !m.isAvailable } : m
        ),
      };
    }
    default:
      return state;
  }
}

type ShipRoomContextValue = State & {
  addProject: (input: NewProjectInput) => void;
  editProject: (id: string, data: EditProjectInput) => void;
  setStage: (id: string, stage: ProjectStage) => void;
  requestHelp: (id: string, note?: string) => void;
  claimHelp: (id: string, mentorName: string) => void;
  markDemoReady: (id: string) => void;
  markShipped: (id: string) => void;
  toggleMentor: (id: string) => void;
  helpQueue: Project[];
  demoLineup: Project[];
  activeProjects: Project[];
};

const ShipRoomContext = createContext<ShipRoomContextValue | null>(null);

const initialState: State = {
  projects: INITIAL_PROJECTS,
  mentors: INITIAL_MENTORS,
  activities: INITIAL_ACTIVITIES,
};

export function ShipRoomProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  const addProject = useCallback((input: NewProjectInput) => {
    dispatch({ type: "ADD_PROJECT", payload: input });
  }, []);

  const editProject = useCallback((id: string, data: EditProjectInput) => {
    dispatch({ type: "EDIT_PROJECT", payload: { id, data } });
  }, []);

  const setStage = useCallback((id: string, stage: ProjectStage) => {
    dispatch({ type: "SET_STAGE", payload: { id, stage } });
  }, []);

  const requestHelp = useCallback((id: string, note?: string) => {
    dispatch({ type: "REQUEST_HELP", payload: { id, note } });
  }, []);

  const claimHelp = useCallback((id: string, mentorName: string) => {
    dispatch({ type: "CLAIM_HELP", payload: { id, mentorName } });
  }, []);

  const markDemoReady = useCallback((id: string) => {
    dispatch({ type: "MARK_DEMO_READY", payload: { id } });
  }, []);

  const markShipped = useCallback((id: string) => {
    dispatch({ type: "MARK_SHIPPED", payload: { id } });
  }, []);

  const toggleMentor = useCallback((id: string) => {
    dispatch({ type: "TOGGLE_MENTOR", payload: { id } });
  }, []);

  const helpQueue = useMemo(
    () =>
      state.projects.filter(
        (p) => p.helpRequested && p.stage !== "shipped"
      ),
    [state.projects]
  );

  const demoLineup = useMemo(
    () =>
      state.projects
        .filter((p) => p.stage === "demo_ready")
        .sort(
          (a, b) =>
            new Date(a.demoReadyAt ?? a.updatedAt).getTime() -
            new Date(b.demoReadyAt ?? b.updatedAt).getTime()
        ),
    [state.projects]
  );

  const activeProjects = useMemo(
    () => state.projects.filter((p) => p.stage !== "shipped"),
    [state.projects]
  );

  const value = useMemo(
    () => ({
      ...state,
      addProject,
      editProject,
      setStage,
      requestHelp,
      claimHelp,
      markDemoReady,
      markShipped,
      toggleMentor,
      helpQueue,
      demoLineup,
      activeProjects,
    }),
    [
      state,
      addProject,
      editProject,
      setStage,
      requestHelp,
      claimHelp,
      markDemoReady,
      markShipped,
      toggleMentor,
      helpQueue,
      demoLineup,
      activeProjects,
    ]
  );

  return (
    <ShipRoomContext.Provider value={value}>{children}</ShipRoomContext.Provider>
  );
}

export function useShipRoom(): ShipRoomContextValue {
  const ctx = useContext(ShipRoomContext);
  if (!ctx) {
    throw new Error("useShipRoom must be used within ShipRoomProvider");
  }
  return ctx;
}
