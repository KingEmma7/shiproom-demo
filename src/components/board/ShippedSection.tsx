"use client";

import { formatAccraTime } from "@/lib/format";
import { useShipRoom } from "@/lib/shiproom-store";

export function ShippedSection() {
  const { projects } = useShipRoom();
  const shipped = projects
    .filter((p) => p.stage === "shipped")
    .sort(
      (a, b) =>
        new Date(b.shippedAt ?? b.updatedAt).getTime() -
        new Date(a.shippedAt ?? a.updatedAt).getTime()
    );

  if (shipped.length === 0) return null;

  return (
    <section aria-labelledby="shipped-heading">
      <h2
        id="shipped-heading"
        className="text-lg font-semibold text-[var(--ink)]"
      >
        Shipped tonight
      </h2>
      <ul className="mt-4 space-y-2">
        {shipped.map((p) => (
          <li
            key={p.id}
            className="flex items-center justify-between gap-4 rounded-lg border border-[var(--gold)] bg-[var(--gold-soft)] px-4 py-3"
          >
            <div>
              <p className="font-medium text-[var(--ink)]">{p.title}</p>
              <p className="text-sm text-[var(--ink-muted)]">{p.builderName}</p>
            </div>
            {p.shippedAt && (
              <time
                className="text-xs text-[var(--ink-muted)]"
                dateTime={p.shippedAt}
              >
                {formatAccraTime(p.shippedAt)}
              </time>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
