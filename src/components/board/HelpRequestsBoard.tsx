"use client";

import { useShipRoom } from "@/lib/shiproom-store";
import { HelpRequestCard } from "./HelpRequestCard";

export function HelpRequestsBoard() {
  const { helpQueue } = useShipRoom();

  return (
    <section
      aria-labelledby="help-board-heading"
      aria-live="polite"
      className="rounded-lg border border-[var(--red)]/30 bg-[var(--red-soft)]/40 p-4 sm:p-6"
    >
      <h2
        id="help-board-heading"
        className="text-lg font-semibold text-[var(--red)]"
      >
        Help requests
      </h2>
      <p className="mt-1 text-sm text-[var(--ink-muted)]">
        Mentors — claim a request when you can pair in the room.
      </p>

      {helpQueue.length === 0 ? (
        <p className="mt-6 text-center text-sm text-[var(--ink-muted)]">
          No open help requests — great room energy.
        </p>
      ) : (
        <ul className="mt-4 space-y-4">
          {helpQueue.map((request) => (
            <li key={request.id}>
              <HelpRequestCard request={request} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
