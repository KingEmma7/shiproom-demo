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
  | "demo_ready"
  | "shipped";

export type Project = {
  id: string;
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
  stage?: ProjectStage;
};

export type EditProjectInput = {
  builderName: string;
  title: string;
  pitch: string;
  githubUrl?: string;
};
