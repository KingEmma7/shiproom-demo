"use client";

import { ActivityFeed } from "./ActivityFeed";
import { AddProjectForm } from "./AddProjectForm";
import { DemoReadyLineup } from "./DemoReadyLineup";
import { HelpRequestsBoard } from "./HelpRequestsBoard";
import { HeroSection } from "./HeroSection";
import { MentorStrip } from "./MentorStrip";
import { ProjectWall } from "./ProjectWall";
import { ShippedSection } from "./ShippedSection";

export function ShipRoomBoard() {
  return (
    <div className="min-h-full bg-[var(--surface)]">
      <HeroSection />
      <MentorStrip />

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
          <div className="space-y-8">
            <HelpRequestsBoard />
            <ProjectWall />
            <DemoReadyLineup />
            <ShippedSection />
          </div>

          <aside className="space-y-8 lg:sticky lg:top-4 lg:self-start">
            <AddProjectForm />
            <ActivityFeed />
          </aside>
        </div>
      </main>
    </div>
  );
}
