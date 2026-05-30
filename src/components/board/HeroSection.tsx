"use client";

import { EVENT } from "@/lib/mock-data";
import { useShipRoom } from "@/lib/shiproom-store";

export function HeroSection() {
  const { projects, helpQueue, demoLineup, mentors, mode, loading } =
    useShipRoom();

  const shippedCount = projects.filter((p) => p.stage === "shipped").length;
  const availableMentors = mentors.filter((m) => m.isAvailable).length;

  return (
    <header className="border-b border-[var(--border)] bg-[var(--surface-raised)] px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-wrap items-center gap-3">
          <p className="text-sm font-medium uppercase tracking-wider text-[var(--ink-muted)]">
            Cursor Ghana Community
          </p>
          <span
            className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
              mode === "supabase"
                ? "bg-[var(--green-soft)] text-[var(--green)]"
                : "bg-[var(--border)] text-[var(--ink-muted)]"
            }`}
          >
            {mode === "supabase"
              ? loading
                ? "Live · loading…"
                : "Live · Supabase"
              : "Local demo"}
          </span>
        </div>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-[var(--ink)] sm:text-4xl">
          ShipRoom Accra
        </h1>
        <p className="mt-3 max-w-2xl text-lg text-[var(--ink-muted)]">
          Live build board for{" "}
          <span className="text-[var(--ink)]">{EVENT.name}</span> — see who is
          building, who needs help, and what is ready to demo.
        </p>

        <dl className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
          <Stat label="On the wall" value={projects.length - shippedCount} />
          <Stat label="Needs help" value={helpQueue.length} accent="red" />
          <Stat label="Demo lineup" value={demoLineup.length} accent="gold" />
          <Stat
            label="Mentors available"
            value={availableMentors}
            accent="green"
          />
        </dl>

        <p className="mt-6 text-sm text-[var(--ink-muted)]">
          {mode === "mock"
            ? "Local demo — changes stay in this browser. Add Supabase env vars for the live board."
            : "Connected to Supabase — sign in to add or update projects. Reads are public for the room."}
        </p>
      </div>
    </header>
  );
}

function Stat({
  label,
  value,
  accent,
}: {
  label: string;
  value: number;
  accent?: "red" | "gold" | "green";
}) {
  const valueClass =
    accent === "red"
      ? "text-[var(--red)]"
      : accent === "gold"
        ? "text-[var(--gold)]"
        : accent === "green"
          ? "text-[var(--green)]"
          : "text-[var(--ink)]";

  return (
    <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-4 py-3">
      <dt className="text-xs font-medium uppercase tracking-wide text-[var(--ink-muted)]">
        {label}
      </dt>
      <dd className={`mt-1 text-2xl font-semibold tabular-nums ${valueClass}`}>
        {value}
      </dd>
    </div>
  );
}
