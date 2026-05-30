import type { ProjectStage } from "./types";

export const STAGE_CONFIG: Record<
  ProjectStage,
  { label: string; description: string }
> = {
  idea: { label: "Idea", description: "Shaping the concept" },
  building: { label: "Building", description: "Actively shipping" },
  needs_help: { label: "Needs help", description: "Waiting for a mentor" },
  polishing: { label: "Polishing", description: "Refining before demo" },
  demo_ready: { label: "Ready to demo", description: "On the demo lineup" },
  shipped: { label: "Shipped", description: "Shipped tonight" },
};

export const STAGE_ORDER: ProjectStage[] = [
  "idea",
  "building",
  "needs_help",
  "polishing",
  "demo_ready",
  "shipped",
];

export function isHelpStage(stage: ProjectStage): boolean {
  return stage === "needs_help";
}

export function isDemoReady(stage: ProjectStage): boolean {
  return stage === "demo_ready";
}

export function isShipped(stage: ProjectStage): boolean {
  return stage === "shipped";
}
