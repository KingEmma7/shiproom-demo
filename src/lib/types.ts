export const USER_ROLES = [
  "visitor",
  "builder",
  "mentor",
  "organizer",
] as const;

export type UserRole = (typeof USER_ROLES)[number];

/** Roles offered at email/password signup (live demo). */
export const SIGNUP_ROLES = ["builder", "mentor", "organizer"] as const;

export type SignupRole = (typeof SIGNUP_ROLES)[number];

export type UserProfile = {
  id: string;
  fullName: string;
  role: UserRole;
  mentorIsAvailable: boolean;
};

export const PROJECT_STAGES = [
  "idea",
  "building",
  "needs_help",
  "polishing",
  "demo_ready",
  "shipped",
] as const;

export type ProjectStage = (typeof PROJECT_STAGES)[number];

export type ActivityKind =
  | "project_added"
  | "project_edited"
  | "stage_changed"
  | "help_requested"
  | "help_claimed"
  | "help_resolved"
  | "demo_ready"
  | "shipped";

export type HelpRequestStatus = "open" | "claimed" | "resolved";

export type HelpRequest = {
  id: string;
  projectId: string;
  title: string;
  description: string;
  status: HelpRequestStatus;
  claimedById?: string;
  claimedByName?: string;
  projectName: string;
  builderName: string;
  projectStage: ProjectStage;
  updatedAt: string;
};

export type Project = {
  id: string;
  ownerProfileId?: string;
  builderName: string;
  title: string;
  pitch: string;
  githubUrl?: string;
  stage: ProjectStage;
  helpRequested: boolean;
  helpNote?: string;
  helpClaimedBy?: string;
  shippedAt?: string;
  demoReadyAt?: string;
  updatedAt: string;
};

export type Mentor = {
  id: string;
  name: string;
  isAvailable: boolean;
};

export type ActivityItem = {
  id: string;
  kind: ActivityKind;
  message: string;
  at: string;
  projectId?: string;
};

export type NewProjectInput = {
  builderName: string;
  title: string;
  pitch: string;
  githubUrl?: string;
  track?: string;
  stage?: ProjectStage;
};

export type BoardSnapshot = {
  projects: Project[];
  mentors: Mentor[];
  activities: ActivityItem[];
  helpRequests: HelpRequest[];
};

export type DataMode = "mock" | "supabase";

export type EditProjectInput = {
  builderName: string;
  title: string;
  pitch: string;
  githubUrl?: string;
};
