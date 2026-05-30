"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useState,
  type ReactNode,
} from "react";
import type { Session } from "@supabase/supabase-js";
import { fetchUserProfile } from "@/lib/auth/profile";
import {
  canClaimHelp,
  canCreateProjects,
  canEditProject,
  canToggleMentor,
} from "@/lib/auth/permissions";
import {
  deriveMockHelpRequests,
  initialMockState,
  mockReducer,
} from "@/lib/mock-reducer";
import { getSupabaseClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import type { MutationActor } from "@/lib/shiproom/mutations";
import { fetchBoardSnapshot } from "@/lib/shiproom/queries";
import * as mutations from "@/lib/shiproom/mutations";
import type {
  BoardSnapshot,
  DataMode,
  EditProjectInput,
  NewProjectInput,
  Project,
  ProjectStage,
  SignupRole,
  UserProfile,
} from "@/lib/types";

const emptySnapshot: BoardSnapshot = {
  projects: [],
  mentors: [],
  activities: [],
  helpRequests: [],
};

export type SignUpInput = {
  fullName: string;
  email: string;
  password: string;
  role: SignupRole;
};

type ShipRoomContextValue = BoardSnapshot & {
  mode: DataMode;
  loading: boolean;
  error: string | null;
  session: Session | null;
  userProfile: UserProfile | null;
  canCreateProjects: boolean;
  canClaimHelp: boolean;
  canEditProjectFor: (project: Project) => boolean;
  canToggleMentorFor: (mentorId: string) => boolean;
  helpQueue: BoardSnapshot["helpRequests"];
  demoLineup: Project[];
  activeProjects: Project[];
  addProject: (input: NewProjectInput) => Promise<void>;
  editProject: (id: string, data: EditProjectInput) => Promise<void>;
  setStage: (id: string, stage: ProjectStage) => Promise<void>;
  requestHelp: (id: string, note?: string) => Promise<void>;
  claimHelp: (projectId: string, mentorName?: string) => Promise<void>;
  claimHelpRequest: (helpRequestId: string, projectTitle: string) => Promise<void>;
  markDemoReady: (id: string) => Promise<void>;
  markShipped: (id: string) => Promise<void>;
  toggleMentor: (id: string) => Promise<void>;
  refresh: () => Promise<void>;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (input: SignUpInput) => Promise<void>;
  signOut: () => Promise<void>;
};

const ShipRoomContext = createContext<ShipRoomContextValue | null>(null);

export function ShipRoomProvider({ children }: { children: ReactNode }) {
  const supabaseEnabled = isSupabaseConfigured();
  const mode: DataMode = supabaseEnabled ? "supabase" : "mock";

  const [mockState, mockDispatch] = useReducer(mockReducer, {
    ...initialMockState,
    helpRequests: deriveMockHelpRequests(initialMockState.projects),
  });
  const [remote, setRemote] = useState<BoardSnapshot>(emptySnapshot);
  const [loading, setLoading] = useState(supabaseEnabled);
  const [error, setError] = useState<string | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);

  const snapshot = mode === "mock" ? mockState : remote;

  const loadProfile = useCallback(async (userId: string) => {
    const profile = await fetchUserProfile(getSupabaseClient(), userId);
    setUserProfile(profile);
    return profile;
  }, []);

  const refresh = useCallback(async () => {
    if (mode !== "supabase") return;
    try {
      setError(null);
      const data = await fetchBoardSnapshot(getSupabaseClient());
      setRemote(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load board");
    } finally {
      setLoading(false);
    }
  }, [mode]);

  useEffect(() => {
    if (mode !== "supabase") return;

    const client = getSupabaseClient();
    let cancelled = false;

    const loadBoard = async () => {
      try {
        setError(null);
        const data = await fetchBoardSnapshot(client);
        if (!cancelled) {
          setRemote(data);
          setLoading(false);
        }
      } catch (e) {
        if (!cancelled) {
          setError(e instanceof Error ? e.message : "Failed to load board");
          setLoading(false);
        }
      }
    };

    void loadBoard();

    client.auth.getSession().then(async ({ data }) => {
      if (cancelled) return;
      setSession(data.session);
      if (data.session?.user) {
        try {
          await loadProfile(data.session.user.id);
        } catch {
          setUserProfile(null);
        }
      } else {
        setUserProfile(null);
      }
    });

    const {
      data: { subscription: authSub },
    } = client.auth.onAuthStateChange(async (_event, nextSession) => {
      setSession(nextSession);
      if (nextSession?.user) {
        try {
          await loadProfile(nextSession.user.id);
          await loadBoard();
        } catch {
          setUserProfile(null);
        }
      } else {
        setUserProfile(null);
      }
    });

    const channel = client
      .channel("shiproom-board")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "projects" },
        () => void loadBoard()
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "help_requests" },
        () => void loadBoard()
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "activity_events" },
        () => void loadBoard()
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "profiles" },
        () => void loadBoard()
      )
      .subscribe();

    const poll = setInterval(() => void loadBoard(), 20_000);

    return () => {
      cancelled = true;
      authSub.unsubscribe();
      void client.removeChannel(channel);
      clearInterval(poll);
    };
  }, [mode, loadProfile]);

  const requireActor = useCallback((): MutationActor => {
    if (mode === "mock") {
      return { id: "mock-user", role: "builder" };
    }
    if (!session?.user || !userProfile) {
      throw new Error("Sign in to make changes on the live board.");
    }
    return { id: session.user.id, role: userProfile.role };
  }, [mode, session, userProfile]);

  const runMutation = useCallback(
    async (fn: () => Promise<void>) => {
      if (mode === "mock") return;
      try {
        setError(null);
        await fn();
        await refresh();
        if (session?.user) {
          await loadProfile(session.user.id);
        }
      } catch (e) {
        const message =
          e instanceof Error ? e.message : "Something went wrong";
        setError(message);
        throw e;
      }
    },
    [mode, refresh, session, loadProfile]
  );

  const findProject = useCallback(
    (id: string) => snapshot.projects.find((p) => p.id === id),
    [snapshot.projects]
  );

  const canCreate = mode === "mock" || canCreateProjects(userProfile?.role ?? null);
  const canClaim =
    mode === "mock" || canClaimHelp(userProfile?.role ?? null);

  const canEditProjectFor = useCallback(
    (project: Project) => {
      if (mode === "mock") return true;
      return canEditProject(
        userProfile?.role ?? null,
        session?.user.id,
        project.ownerProfileId
      );
    },
    [mode, userProfile, session]
  );

  const canToggleMentorFor = useCallback(
    (mentorId: string) => {
      if (mode === "mock") return true;
      return canToggleMentor(
        userProfile?.role ?? null,
        session?.user.id,
        mentorId
      );
    },
    [mode, userProfile, session]
  );

  const addProject = useCallback(
    async (input: NewProjectInput) => {
      if (mode === "mock") {
        mockDispatch({ type: "ADD_PROJECT", payload: input });
        return;
      }
      const actor = requireActor();
      if (!canCreateProjects(actor.role)) {
        throw new Error("Your role cannot add projects. Use a builder account.");
      }
      await runMutation(async () => {
        await mutations.addProject(getSupabaseClient(), actor, input);
      });
    },
    [mode, requireActor, runMutation]
  );

  const editProject = useCallback(
    async (id: string, data: EditProjectInput) => {
      if (mode === "mock") {
        mockDispatch({ type: "EDIT_PROJECT", payload: { id, data } });
        return;
      }
      const actor = requireActor();
      const project = findProject(id);
      if (project && !canEditProject(actor.role, actor.id, project.ownerProfileId)) {
        throw new Error("You can only edit your own projects.");
      }
      await runMutation(() =>
        mutations.editProject(getSupabaseClient(), actor, id, data)
      );
    },
    [mode, requireActor, runMutation, findProject]
  );

  const setStage = useCallback(
    async (id: string, stage: ProjectStage) => {
      if (mode === "mock") {
        mockDispatch({ type: "SET_STAGE", payload: { id, stage } });
        return;
      }
      const actor = requireActor();
      const project = findProject(id);
      if (!project) return;
      if (!canEditProject(actor.role, actor.id, project.ownerProfileId)) {
        throw new Error("You can only update your own projects.");
      }
      await runMutation(() =>
        mutations.updateProjectStage(
          getSupabaseClient(),
          actor,
          id,
          stage,
          project.title
        )
      );
    },
    [mode, requireActor, runMutation, findProject]
  );

  const requestHelp = useCallback(
    async (id: string, note?: string) => {
      if (mode === "mock") {
        mockDispatch({ type: "REQUEST_HELP", payload: { id, note } });
        return;
      }
      const actor = requireActor();
      const project = findProject(id);
      if (!project) return;
      if (!canEditProject(actor.role, actor.id, project.ownerProfileId)) {
        throw new Error("You can only request help on your own projects.");
      }
      await runMutation(() =>
        mutations.requestHelp(
          getSupabaseClient(),
          actor,
          id,
          project.title,
          note
        )
      );
    },
    [mode, requireActor, runMutation, findProject]
  );

  const claimHelpRequest = useCallback(
    async (helpRequestId: string, projectTitle: string) => {
      if (mode === "mock") {
        const hr = snapshot.helpRequests.find((h) => h.id === helpRequestId);
        if (hr) {
          mockDispatch({
            type: "CLAIM_HELP",
            payload: { id: hr.projectId, mentorName: "Mentor" },
          });
        }
        return;
      }
      const actor = requireActor();
      if (!canClaimHelp(actor.role)) {
        throw new Error("Only mentors and organizers can claim help.");
      }
      await runMutation(() =>
        mutations.claimHelpRequest(
          getSupabaseClient(),
          actor,
          helpRequestId,
          projectTitle
        )
      );
    },
    [mode, requireActor, runMutation, snapshot.helpRequests]
  );

  const claimHelp = useCallback(
    async (projectId: string, mentorName?: string) => {
      if (mode === "mock") {
        mockDispatch({
          type: "CLAIM_HELP",
          payload: { id: projectId, mentorName: mentorName ?? "Mentor" },
        });
        return;
      }
      const actor = requireActor();
      if (!canClaimHelp(actor.role)) {
        throw new Error("Only mentors and organizers can claim help.");
      }
      const project = findProject(projectId);
      if (!project) return;
      await runMutation(() =>
        mutations.claimHelpForProject(
          getSupabaseClient(),
          actor,
          projectId,
          project.title
        )
      );
    },
    [mode, requireActor, runMutation, findProject]
  );

  const markDemoReady = useCallback(
    async (id: string) => {
      if (mode === "mock") {
        mockDispatch({ type: "MARK_DEMO_READY", payload: { id } });
        return;
      }
      const actor = requireActor();
      const project = findProject(id);
      if (!project) return;
      if (!canEditProject(actor.role, actor.id, project.ownerProfileId)) {
        throw new Error("You can only update your own projects.");
      }
      await runMutation(() =>
        mutations.markDemoReady(
          getSupabaseClient(),
          actor,
          id,
          project.title
        )
      );
    },
    [mode, requireActor, runMutation, findProject]
  );

  const markShipped = useCallback(
    async (id: string) => {
      if (mode === "mock") {
        mockDispatch({ type: "MARK_SHIPPED", payload: { id } });
        return;
      }
      const actor = requireActor();
      const project = findProject(id);
      if (!project) return;
      if (!canEditProject(actor.role, actor.id, project.ownerProfileId)) {
        throw new Error("You can only update your own projects.");
      }
      await runMutation(() =>
        mutations.markShipped(getSupabaseClient(), actor, id, project.title)
      );
    },
    [mode, requireActor, runMutation, findProject]
  );

  const toggleMentor = useCallback(
    async (id: string) => {
      if (mode === "mock") {
        mockDispatch({ type: "TOGGLE_MENTOR", payload: { id } });
        return;
      }
      if (!canToggleMentor(userProfile?.role ?? null, session?.user.id, id)) {
        throw new Error("You can only toggle your own mentor availability.");
      }
      const mentor = snapshot.mentors.find((m) => m.id === id);
      if (!mentor) return;
      await runMutation(() =>
        mutations.toggleMentorAvailability(
          getSupabaseClient(),
          id,
          !mentor.isAvailable
        )
      );
    },
    [mode, runMutation, snapshot.mentors, userProfile, session]
  );

  const signIn = useCallback(
    async (email: string, password: string) => {
      if (mode !== "supabase") return;
      setError(null);
      const { data, error: signInError } =
        await getSupabaseClient().auth.signInWithPassword({
          email,
          password,
        });
      if (signInError) throw signInError;
      if (data.user) await loadProfile(data.user.id);
      await refresh();
    },
    [mode, refresh, loadProfile]
  );

  const signUp = useCallback(
    async (input: SignUpInput) => {
      if (mode !== "supabase") return;
      setError(null);
      const { data, error: signUpError } = await getSupabaseClient().auth.signUp({
        email: input.email,
        password: input.password,
        options: {
          data: {
            full_name: input.fullName,
            role: input.role,
          },
        },
      });
      if (signUpError) throw signUpError;
      if (data.session?.user) {
        await loadProfile(data.session.user.id);
        await refresh();
      }
    },
    [mode, refresh, loadProfile]
  );

  const signOut = useCallback(async () => {
    if (mode !== "supabase") return;
    await getSupabaseClient().auth.signOut();
    setSession(null);
    setUserProfile(null);
  }, [mode]);

  const helpQueue = useMemo(
    () => snapshot.helpRequests.filter((h) => h.status === "open"),
    [snapshot.helpRequests]
  );

  const demoLineup = useMemo(
    () =>
      snapshot.projects
        .filter((p) => p.stage === "demo_ready")
        .sort(
          (a, b) =>
            new Date(a.demoReadyAt ?? a.updatedAt).getTime() -
            new Date(b.demoReadyAt ?? b.updatedAt).getTime()
        ),
    [snapshot.projects]
  );

  const activeProjects = useMemo(
    () => snapshot.projects.filter((p) => p.stage !== "shipped"),
    [snapshot.projects]
  );

  const value = useMemo(
    () => ({
      ...snapshot,
      mode,
      loading,
      error,
      session,
      userProfile,
      canCreateProjects: canCreate,
      canClaimHelp: canClaim,
      canEditProjectFor,
      canToggleMentorFor,
      helpQueue,
      demoLineup,
      activeProjects,
      addProject,
      editProject,
      setStage,
      requestHelp,
      claimHelp,
      claimHelpRequest,
      markDemoReady,
      markShipped,
      toggleMentor,
      refresh,
      signIn,
      signUp,
      signOut,
    }),
    [
      snapshot,
      mode,
      loading,
      error,
      session,
      userProfile,
      canCreate,
      canClaim,
      canEditProjectFor,
      canToggleMentorFor,
      helpQueue,
      demoLineup,
      activeProjects,
      addProject,
      editProject,
      setStage,
      requestHelp,
      claimHelp,
      claimHelpRequest,
      markDemoReady,
      markShipped,
      toggleMentor,
      refresh,
      signIn,
      signUp,
      signOut,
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
