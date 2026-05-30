"use client";

import { formatAccraRelative } from "@/lib/format";
import { useShipRoom } from "@/lib/shiproom-store";
import type { ActivityKind } from "@/lib/types";

const KIND_LABEL: Record<ActivityKind, string> = {
  project_added: "Added",
  project_edited: "Updated",
  stage_changed: "Stage",
  help_requested: "Help",
  help_claimed: "Claimed",
  help_resolved: "Resolved",
  demo_ready: "Demo",
  shipped: "Shipped",
};

export function ActivityFeed() {
  const { activities } = useShipRoom();

  return (
    <section aria-labelledby="activity-heading">
      <h2
        id="activity-heading"
        className="text-lg font-semibold text-[var(--ink)]"
      >
        Recent activity
      </h2>
      <p className="mt-1 text-sm text-[var(--ink-muted)]">
        What changed in the room — newest first.
      </p>

      <ul className="mt-4 max-h-80 space-y-2 overflow-y-auto pr-1">
        {activities.map((item) => (
          <li
            key={item.id}
            className="flex gap-3 rounded-md border border-[var(--border)] bg-[var(--surface-raised)] px-3 py-2 text-sm"
          >
            <span
              className={`shrink-0 font-medium ${
                item.kind === "help_requested"
                  ? "text-[var(--red)]"
                  : item.kind === "shipped" || item.kind === "demo_ready"
                    ? "text-[var(--gold)]"
                    : "text-[var(--ink-muted)]"
              }`}
            >
              {KIND_LABEL[item.kind]}
            </span>
            <span className="min-w-0 flex-1 text-[var(--ink)]">{item.message}</span>
            <time
              className="shrink-0 text-xs text-[var(--ink-muted)]"
              dateTime={item.at}
            >
              {formatAccraRelative(item.at)}
            </time>
          </li>
        ))}
      </ul>
    </section>
  );
}
