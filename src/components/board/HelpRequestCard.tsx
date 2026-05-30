"use client";

import { useState } from "react";
import { formatAccraRelative } from "@/lib/format";
import { useShipRoom } from "@/lib/shiproom-store";
import type { HelpRequest } from "@/lib/types";
import { StatusBadge } from "@/components/ui/StatusBadge";

type HelpRequestCardProps = {
  request: HelpRequest;
};

export function HelpRequestCard({ request }: HelpRequestCardProps) {
  const { claimHelpRequest, canClaimHelp } = useShipRoom();
  const [busy, setBusy] = useState(false);

  async function onClaim() {
    setBusy(true);
    try {
      await claimHelpRequest(request.id, request.projectName);
    } catch {
      // surfaced via store.error
    } finally {
      setBusy(false);
    }
  }

  return (
    <article className="rounded-lg border border-[var(--red)]/40 bg-[var(--surface-raised)] p-4 border-l-[3px] border-l-[var(--red)]">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h3 className="text-lg font-semibold text-[var(--ink)]">
            {request.projectName}
          </h3>
          <p className="text-sm text-[var(--ink-muted)]">{request.builderName}</p>
        </div>
        <StatusBadge stage={request.projectStage} helpRequested />
      </div>

      <p className="mt-2 text-sm font-medium text-[var(--ink)]">{request.title}</p>
      <p className="mt-1 text-sm leading-relaxed text-[var(--ink-muted)]">
        {request.description}
      </p>

      {request.claimedByName && (
        <p className="mt-2 text-sm text-[var(--green)]">
          Claimed by {request.claimedByName}
        </p>
      )}

      <p className="mt-2 text-xs text-[var(--ink-muted)]">
        Updated {formatAccraRelative(request.updatedAt)}
      </p>

      {request.status === "open" && (
        <button
          type="button"
          disabled={!canClaimHelp || busy}
          onClick={() => void onClaim()}
          className="mt-4 min-h-11 rounded-md bg-[var(--green)] px-4 text-sm font-medium text-white disabled:opacity-50"
        >
          {busy ? "Claiming…" : "Claim help"}
        </button>
      )}

      {!canClaimHelp && (
        <p className="mt-2 text-xs text-[var(--ink-muted)]">
          Sign in as a mentor to claim requests on the live board.
        </p>
      )}
    </article>
  );
}
