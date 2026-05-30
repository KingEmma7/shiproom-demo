import { STAGE_CONFIG } from "@/lib/project-stages";
import type { ProjectStage } from "@/lib/types";

type StatusBadgeProps = {
  stage: ProjectStage;
  helpRequested?: boolean;
};

export function StatusBadge({ stage, helpRequested }: StatusBadgeProps) {
  const label = STAGE_CONFIG[stage].label;
  const showHelp = helpRequested || stage === "needs_help";

  let className =
    "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium";

  if (stage === "shipped") {
    className += " border-[var(--gold)] bg-[var(--gold-soft)] text-[var(--ink)]";
  } else if (stage === "demo_ready") {
    className += " border-[var(--gold)] bg-[var(--surface-raised)] text-[var(--ink)]";
  } else if (showHelp) {
    className += " border-[var(--red)] bg-[var(--red-soft)] text-[var(--red)]";
  } else if (stage === "building" || stage === "polishing") {
    className += " border-[var(--green)] bg-[var(--green-soft)] text-[var(--green)]";
  } else {
    className += " border-[var(--border)] bg-[var(--surface-raised)] text-[var(--ink-muted)]";
  }

  return (
    <span className={className}>
      {showHelp && stage !== "needs_help" ? "Needs help · " : ""}
      {label}
    </span>
  );
}
