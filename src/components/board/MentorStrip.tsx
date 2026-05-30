"use client";

import { useShipRoom } from "@/lib/shiproom-store";

export function MentorStrip() {
  const { mentors, toggleMentor, canToggleMentorFor } = useShipRoom();

  return (
    <section
      className="border-b border-[var(--border)] bg-[var(--surface)] px-4 py-4 sm:px-6 lg:px-8"
      aria-label="Mentors in the room"
    >
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-3">
        <span className="text-sm font-medium text-[var(--ink-muted)]">
          Mentors
        </span>
        <ul className="flex flex-wrap gap-2">
          {mentors.map((mentor) => {
            const canToggle = canToggleMentorFor(mentor.id);

            return (
              <li key={mentor.id}>
                <button
                  type="button"
                  onClick={() => void toggleMentor(mentor.id)}
                  disabled={!canToggle}
                  className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface-raised)] px-4 py-2 text-sm text-[var(--ink)] transition-colors hover:border-[var(--gold)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--gold)] disabled:opacity-60"
                >
                  <span
                    className={`h-2.5 w-2.5 shrink-0 rounded-full ${
                      mentor.isAvailable
                        ? "bg-[var(--green)]"
                        : "bg-[var(--border)]"
                    }`}
                    aria-hidden
                  />
                  <span>{mentor.name}</span>
                  <span className="text-[var(--ink-muted)]">
                    {mentor.isAvailable ? "Available" : "Busy"}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
