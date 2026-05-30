"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import { STAGE_CONFIG, STAGE_ORDER } from "@/lib/project-stages";
import { useShipRoom } from "@/lib/shiproom-store";
import type { ProjectStage } from "@/lib/types";

export function AddProjectForm() {
  const { addProject, mode, canCreateProjects, session } = useShipRoom();
  const [builderName, setBuilderName] = useState("");
  const [title, setTitle] = useState("");
  const [pitch, setPitch] = useState("");
  const [githubUrl, setGithubUrl] = useState("");
  const [stage, setStage] = useState<ProjectStage>("idea");
  const [message, setMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const needsSignIn = mode === "supabase" && !session;

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (needsSignIn) {
      setMessage("Sign in to add a project on the live board.");
      return;
    }
    if (!title.trim() || !pitch.trim()) {
      setMessage("Title and pitch are required.");
      return;
    }
    if (mode === "mock" && !builderName.trim()) {
      setMessage("Name, title, and pitch are required.");
      return;
    }

    setSubmitting(true);
    setMessage(null);
    try {
      await addProject({
        builderName: builderName.trim() || session?.user.email?.split("@")[0] || "Builder",
        title: title.trim(),
        pitch: pitch.trim(),
        githubUrl: githubUrl.trim() || undefined,
        stage,
      });
      setBuilderName("");
      setTitle("");
      setPitch("");
      setGithubUrl("");
      setStage("idea");
      setMessage("Project added to the wall.");
      setTimeout(() => setMessage(null), 3000);
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Could not add project.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section
      className="rounded-lg border border-[var(--border)] bg-[var(--surface-raised)] p-4 sm:p-6"
      aria-labelledby="add-project-heading"
    >
      <h2
        id="add-project-heading"
        className="text-lg font-semibold text-[var(--ink)]"
      >
        Add project
      </h2>
      <p className="mt-1 text-sm text-[var(--ink-muted)]">
        {needsSignIn
          ? "Sign in above to check in on the live board."
          : "Check in for the night — under 30 seconds."}
      </p>

      <form onSubmit={onSubmit} className="mt-4 space-y-3">
        {mode === "mock" && (
          <Field label="Your name" id="builder-name">
            <input
              id="builder-name"
              value={builderName}
              onChange={(e) => setBuilderName(e.target.value)}
              maxLength={60}
              className="field-input"
              autoComplete="name"
              disabled={!canCreateProjects || submitting}
            />
          </Field>
        )}
        <Field label="Project title" id="project-title">
          <input
            id="project-title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            maxLength={80}
            className="field-input"
            disabled={!canCreateProjects || submitting}
          />
        </Field>
        <Field label="One-line pitch" id="project-pitch">
          <textarea
            id="project-pitch"
            value={pitch}
            onChange={(e) => setPitch(e.target.value)}
            maxLength={160}
            rows={2}
            className="field-input resize-y"
            disabled={!canCreateProjects || submitting}
          />
        </Field>
        <Field label="GitHub URL (optional)" id="project-github">
          <input
            id="project-github"
            type="url"
            value={githubUrl}
            onChange={(e) => setGithubUrl(e.target.value)}
            placeholder="https://github.com/…"
            className="field-input"
            disabled={!canCreateProjects || submitting}
          />
        </Field>
        <Field label="Starting stage" id="project-stage">
          <select
            id="project-stage"
            value={stage}
            onChange={(e) => setStage(e.target.value as ProjectStage)}
            className="field-input"
            disabled={!canCreateProjects || submitting}
          >
            {STAGE_ORDER.map((s) => (
              <option key={s} value={s}>
                {STAGE_CONFIG[s].label}
              </option>
            ))}
          </select>
        </Field>

        <button
          type="submit"
          disabled={!canCreateProjects || submitting || needsSignIn}
          className="w-full min-h-11 rounded-md bg-[var(--ink)] text-sm font-medium text-[var(--surface)] transition-opacity hover:opacity-90 disabled:opacity-50"
        >
          {submitting ? "Adding…" : "Add to project wall"}
        </button>

        {message && (
          <p
            className="text-sm text-[var(--ink-muted)]"
            role="status"
            aria-live="polite"
          >
            {message}
          </p>
        )}
      </form>
    </section>
  );
}

function Field({
  label,
  id,
  children,
}: {
  label: string;
  id: string;
  children: ReactNode;
}) {
  return (
    <label htmlFor={id} className="block text-sm font-medium text-[var(--ink)]">
      {label}
      <span className="mt-1 block">{children}</span>
    </label>
  );
}
