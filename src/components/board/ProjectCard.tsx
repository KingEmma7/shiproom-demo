"use client";

import { useState } from "react";
import { formatAccraRelative } from "@/lib/format";
import { STAGE_CONFIG, STAGE_ORDER } from "@/lib/project-stages";
import { useShipRoom } from "@/lib/shiproom-store";
import type { Project, ProjectStage } from "@/lib/types";
import { StatusBadge } from "@/components/ui/StatusBadge";

type ProjectCardProps = {
  project: Project;
  compact?: boolean;
};

export function ProjectCard({ project, compact }: ProjectCardProps) {
  const {
    setStage,
    requestHelp,
    claimHelp,
    markDemoReady,
    markShipped,
    editProject,
    mentors,
    canEditProjectFor,
    mode,
  } = useShipRoom();

  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [helpNote, setHelpNote] = useState(project.helpNote ?? "");
  const [builderName, setBuilderName] = useState(project.builderName);
  const [title, setTitle] = useState(project.title);
  const [pitch, setPitch] = useState(project.pitch);
  const [githubUrl, setGithubUrl] = useState(project.githubUrl ?? "");

  const borderAccent =
    project.stage === "needs_help" || project.helpRequested
      ? "border-l-[3px] border-l-[var(--red)]"
      : project.stage === "demo_ready"
        ? "border-t-2 border-t-[var(--gold)]"
        : project.stage === "shipped"
          ? "bg-[var(--gold-soft)]"
          : "";

  const availableMentor = mentors.find((m) => m.isAvailable);
  const canEditProject = canEditProjectFor(project);

  async function runAction(fn: () => Promise<void>) {
    setBusy(true);
    try {
      await fn();
    } catch {
      // error shown via store banner
    } finally {
      setBusy(false);
    }
  }

  async function saveEdit() {
    await runAction(() =>
      editProject(project.id, {
        builderName,
        title,
        pitch,
        githubUrl: githubUrl || undefined,
      })
    );
    setEditing(false);
  }

  if (editing) {
    return (
      <article
        className={`rounded-lg border border-[var(--border)] bg-[var(--surface-raised)] p-4 ${borderAccent}`}
      >
        <EditFields
          builderName={builderName}
          title={title}
          pitch={pitch}
          githubUrl={githubUrl}
          showBuilderName={mode === "mock"}
          onBuilderNameChange={setBuilderName}
          onTitleChange={setTitle}
          onPitchChange={setPitch}
          onGithubUrlChange={setGithubUrl}
          disabled={busy}
        />
        <div className="mt-3 flex gap-2">
          <button
            type="button"
            onClick={() => void saveEdit()}
            disabled={busy || !canEditProject}
            className="min-h-11 rounded-md bg-[var(--ink)] px-4 text-sm font-medium text-[var(--surface)] disabled:opacity-50"
          >
            Save
          </button>
          <button
            type="button"
            onClick={() => setEditing(false)}
            disabled={busy}
            className="min-h-11 rounded-md border border-[var(--border)] px-4 text-sm text-[var(--ink)]"
          >
            Cancel
          </button>
        </div>
      </article>
    );
  }

  return (
    <article
      className={`rounded-lg border border-[var(--border)] bg-[var(--surface-raised)] p-4 transition-[border-color] duration-200 ${borderAccent}`}
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h3 className="text-lg font-semibold text-[var(--ink)]">
            {project.title}
          </h3>
          <p className="text-sm text-[var(--ink-muted)]">{project.builderName}</p>
        </div>
        <StatusBadge stage={project.stage} helpRequested={project.helpRequested} />
      </div>

      <p className="mt-2 text-sm leading-relaxed text-[var(--ink-muted)]">
        {project.pitch}
      </p>

      {project.helpNote && (project.helpRequested || project.stage === "needs_help") && (
        <p className="mt-2 rounded-md bg-[var(--red-soft)] px-3 py-2 text-sm text-[var(--red)]">
          <span className="font-medium">Help note:</span> {project.helpNote}
        </p>
      )}

      {project.helpClaimedBy && (
        <p className="mt-2 text-sm text-[var(--green)]">
          Claimed by {project.helpClaimedBy}
        </p>
      )}

      {project.githubUrl && (
        <a
          href={project.githubUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-2 inline-block text-sm font-medium text-[var(--ink)] underline-offset-2 hover:underline"
        >
          GitHub
        </a>
      )}

      <p className="mt-2 text-xs text-[var(--ink-muted)]">
        Updated {formatAccraRelative(project.updatedAt)}
      </p>

      {!compact && project.stage !== "shipped" && (
        <div className="mt-4 space-y-3 border-t border-[var(--border)] pt-4">
          {!canEditProject && mode === "supabase" && (
            <p className="text-xs text-[var(--ink-muted)]">
              Sign in as the project owner to update this card.
            </p>
          )}

          <label className="block text-xs font-medium text-[var(--ink-muted)]">
            Stage
            <select
              value={project.stage}
              onChange={(e) =>
                void runAction(() =>
                  setStage(project.id, e.target.value as ProjectStage)
                )
              }
              disabled={!canEditProject || busy}
              className="mt-1 w-full min-h-11 rounded-md border border-[var(--border)] bg-[var(--surface)] px-3 text-sm text-[var(--ink)] disabled:opacity-50"
            >
              {STAGE_ORDER.map((s) => (
                <option key={s} value={s}>
                  {STAGE_CONFIG[s].label}
                </option>
              ))}
            </select>
          </label>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setEditing(true)}
              disabled={!canEditProject || busy}
              className="min-h-11 rounded-md border border-[var(--border)] px-3 text-sm text-[var(--ink)] disabled:opacity-50"
            >
              Edit
            </button>
            {!project.helpRequested && (
              <button
                type="button"
                onClick={() => {
                  const note = helpNote.trim();
                  void runAction(() =>
                    requestHelp(project.id, note || undefined)
                  );
                }}
                disabled={!canEditProject || busy}
                className="min-h-11 rounded-md border border-[var(--red)] bg-[var(--red-soft)] px-3 text-sm font-medium text-[var(--red)] disabled:opacity-50"
              >
                Request help
              </button>
            )}
            {project.helpRequested && !project.helpClaimedBy && mode === "mock" && (
              <button
                type="button"
                disabled={!canEditProject || busy || !availableMentor}
                onClick={() =>
                  void runAction(() =>
                    claimHelp(project.id, availableMentor?.name ?? "Mentor")
                  )
                }
                className="min-h-11 rounded-md bg-[var(--green)] px-3 text-sm font-medium text-white disabled:opacity-50"
              >
                Claim help
              </button>
            )}
            {project.stage !== "demo_ready" && (
              <button
                type="button"
                onClick={() => void runAction(() => markDemoReady(project.id))}
                disabled={!canEditProject || busy}
                className="min-h-11 rounded-md border border-[var(--gold)] px-3 text-sm font-medium text-[var(--ink)] disabled:opacity-50"
              >
                Ready to demo
              </button>
            )}
            <button
              type="button"
              onClick={() => void runAction(() => markShipped(project.id))}
              disabled={!canEditProject || busy}
              className="min-h-11 rounded-md bg-[var(--ink)] px-3 text-sm font-medium text-[var(--surface)] disabled:opacity-50"
            >
              Mark shipped
            </button>
          </div>

          {!project.helpRequested && (
            <input
              type="text"
              placeholder="Optional note if requesting help…"
              value={helpNote}
              onChange={(e) => setHelpNote(e.target.value)}
              disabled={!canEditProject || busy}
              className="w-full min-h-11 rounded-md border border-[var(--border)] px-3 text-sm disabled:opacity-50"
            />
          )}
        </div>
      )}
    </article>
  );
}

function EditFields({
  builderName,
  title,
  pitch,
  githubUrl,
  showBuilderName,
  onBuilderNameChange,
  onTitleChange,
  onPitchChange,
  onGithubUrlChange,
  disabled,
}: {
  builderName: string;
  title: string;
  pitch: string;
  githubUrl: string;
  showBuilderName: boolean;
  onBuilderNameChange: (v: string) => void;
  onTitleChange: (v: string) => void;
  onPitchChange: (v: string) => void;
  onGithubUrlChange: (v: string) => void;
  disabled?: boolean;
}) {
  return (
    <div className="space-y-2">
      {showBuilderName && (
        <input
          value={builderName}
          onChange={(e) => onBuilderNameChange(e.target.value)}
          placeholder="Your name"
          disabled={disabled}
          className="w-full min-h-11 rounded-md border border-[var(--border)] px-3 text-sm disabled:opacity-50"
        />
      )}
      <input
        value={title}
        onChange={(e) => onTitleChange(e.target.value)}
        placeholder="Project title"
        disabled={disabled}
        className="w-full min-h-11 rounded-md border border-[var(--border)] px-3 text-sm disabled:opacity-50"
      />
      <textarea
        value={pitch}
        onChange={(e) => onPitchChange(e.target.value)}
        placeholder="One-line pitch"
        rows={2}
        disabled={disabled}
        className="w-full rounded-md border border-[var(--border)] px-3 py-2 text-sm disabled:opacity-50"
      />
      <input
        value={githubUrl}
        onChange={(e) => onGithubUrlChange(e.target.value)}
        placeholder="https://github.com/…"
        disabled={disabled}
        className="w-full min-h-11 rounded-md border border-[var(--border)] px-3 text-sm disabled:opacity-50"
      />
    </div>
  );
}
