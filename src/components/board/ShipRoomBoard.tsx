"use client";

import { ActivityFeed } from "./ActivityFeed";
import { AddProjectForm } from "./AddProjectForm";
import { DemoReadyLineup } from "./DemoReadyLineup";
import { HelpRequestsBoard } from "./HelpRequestsBoard";
import { HeroSection } from "./HeroSection";
import { MentorStrip } from "./MentorStrip";
import { ProjectWall } from "./ProjectWall";
import { ShippedSection } from "./ShippedSection";
import { AuthCard } from "./AuthCard";
import { useShipRoom } from "@/lib/shiproom-store";

export function ShipRoomBoard() {
  const { loading, mode, error } = useShipRoom();

  return (
    <div className="min-h-full bg-[var(--surface)]">
      <HeroSection />
      <MentorStrip />

      {error && (
        <div
          className="border-b border-[var(--red)]/30 bg-[var(--red-soft)] px-4 py-2 text-center text-sm text-[var(--red)]"
          role="alert"
        >
          {error}
        </div>
      )}

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        {mode === "supabase" && loading ? (
          <p className="text-center text-sm text-[var(--ink-muted)]">
            Loading live board…
          </p>
        ) : (
          <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
            <div className="space-y-8">
              <HelpRequestsBoard />
              <ProjectWall />
              <DemoReadyLineup />
              <ShippedSection />
            </div>

            <aside className="space-y-8 lg:sticky lg:top-4 lg:self-start">
              <AuthCard />
              <AddProjectForm />
              <ActivityFeed />
            </aside>
          </div>
        )}
      </main>
    </div>
  );
}
