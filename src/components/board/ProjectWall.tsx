"use client";

import { useShipRoom } from "@/lib/shiproom-store";
import { ProjectCard } from "./ProjectCard";

export function ProjectWall() {
  const { activeProjects } = useShipRoom();

  const wallProjects = activeProjects.filter(
    (p) =>
      p.stage !== "demo_ready" &&
      p.stage !== "needs_help" &&
      !p.helpRequested
  );

  return (
    <section aria-labelledby="project-wall-heading">
      <h2
        id="project-wall-heading"
        className="text-lg font-semibold text-[var(--ink)]"
      >
        Project wall
      </h2>
      <p className="mt-1 text-sm text-[var(--ink-muted)]">
        Everyone building tonight — idea through polishing.
      </p>

      {wallProjects.length === 0 ? (
        <p className="mt-6 rounded-lg border border-dashed border-[var(--border)] px-4 py-8 text-center text-sm text-[var(--ink-muted)]">
          No projects on the wall yet. Add yours to be first.
        </p>
      ) : (
        <ul className="mt-4 grid gap-4 sm:grid-cols-2">
          {wallProjects.map((project) => (
            <li key={project.id}>
              <ProjectCard project={project} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
