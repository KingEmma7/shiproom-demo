"use client";

import { formatAccraTime } from "@/lib/format";
import { useShipRoom } from "@/lib/shiproom-store";
import { StatusBadge } from "@/components/ui/StatusBadge";

export function DemoReadyLineup() {
  const { demoLineup, markShipped } = useShipRoom();

  return (
    <section aria-labelledby="demo-lineup-heading">
      <h2
        id="demo-lineup-heading"
        className="text-lg font-semibold text-[var(--ink)]"
      >
        Demo-ready lineup
      </h2>
      <p className="mt-1 text-sm text-[var(--ink-muted)]">
        Organizers call demos from top to bottom.
      </p>

      {demoLineup.length === 0 ? (
        <p className="mt-6 rounded-lg border border-dashed border-[var(--border)] px-4 py-8 text-center text-sm text-[var(--ink-muted)]">
          No demos queued. Mark ready when you are.
        </p>
      ) : (
        <ol className="mt-4 space-y-3">
          {demoLineup.map((project, index) => (
            <li
              key={project.id}
              className="flex flex-wrap items-center gap-4 rounded-lg border border-[var(--gold)] bg-[var(--gold-soft)]/50 px-4 py-3"
            >
              <span
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--gold)] text-sm font-semibold text-white"
                aria-hidden
              >
                {index + 1}
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-[var(--ink)]">{project.title}</p>
                <p className="text-sm text-[var(--ink-muted)]">
                  {project.builderName}
                  {project.demoReadyAt && (
                    <> · Ready at {formatAccraTime(project.demoReadyAt)}</>
                  )}
                </p>
              </div>
              <StatusBadge stage="demo_ready" />
              <button
                type="button"
                onClick={() => markShipped(project.id)}
                className="min-h-11 shrink-0 rounded-md border border-[var(--ink)] px-3 text-sm font-medium text-[var(--ink)]"
              >
                Mark shipped
              </button>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
