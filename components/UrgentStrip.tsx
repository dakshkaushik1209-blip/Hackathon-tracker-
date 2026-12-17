import { ArrowUpRight } from "lucide-react";
import { formatShortDate, getCountdownMeta } from "@/lib/deadlines";
import type { UrgentItem } from "@/types/hackathon";

interface UrgentStripProps {
  items: UrgentItem[];
}

export function UrgentStrip({ items }: UrgentStripProps) {
  const nearest = items.slice(0, 4);

  return (
    <section aria-labelledby="urgent-heading" className="flex flex-col gap-3">
      <div className="flex items-baseline justify-between gap-4">
        <h2
          id="urgent-heading"
          className="font-display text-[20px] sm:text-[22px] font-medium tracking-[-0.02em] text-ink"
        >
          Upcoming deadlines
        </h2>
        <span className="font-mono text-[11px] uppercase tracking-[0.04em] text-ink-faint">
          Next {Math.max(1, nearest.length)} due
        </span>
      </div>

      {nearest.length === 0 ? (
        <div className="rounded-lg bg-surface border border-border px-4 py-3.5 font-sans text-[13px] text-ink-muted">
          No upcoming deadlines right now.
        </div>
      ) : (
        <div className="rounded-lg bg-surface border border-border grid grid-cols-1 md:grid-cols-2 overflow-hidden">
          {nearest.map((item, idx) => {
            const meta = getCountdownMeta(item.date);
            if (!meta) return null;

            const leftAccent =
              meta.urgency === "critical"
                ? "border-l-[3px] border-l-[var(--status-critical-bar)]"
                : meta.urgency === "soon"
                  ? "border-l-[3px] border-l-[var(--status-soon-bar)]"
                  : "border-l-[3px] border-l-transparent";

            const gridBorders = [
              idx > 0 ? "border-t border-border" : "",
              idx === 1 ? "md:border-t-0" : "",
              idx % 2 === 1 ? "md:border-l md:border-border" : "",
            ]
              .filter(Boolean)
              .join(" ");

            return (
              <a
                key={item.id}
                href={`#${item.hackathonId}`}
                className={`group flex items-center justify-between gap-3 px-4 py-3 min-h-[56px] hover:bg-surface-subtle/70 transition-colors duration-ui ease-ui focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent ${leftAccent} ${gridBorders}`}
              >
                <div className="min-w-0 flex flex-col gap-0.5">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className="font-sans text-[14px] font-medium text-ink truncate group-hover:text-accent transition-colors duration-ui">
                      {item.hackathonName}
                    </span>
                    <ArrowUpRight
                      className="w-3.5 h-3.5 text-ink-faint shrink-0 opacity-60 group-hover:opacity-100 group-hover:text-accent transition-opacity duration-ui"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                  </div>
                  <p className="font-sans text-[12px] text-ink-muted">
                    {item.label}{" "}
                    <span className="font-mono text-[12px] tabular-nums text-ink">
                      {formatShortDate(item.date)}
                    </span>
                  </p>
                </div>

                <span
                  className={`shrink-0 font-mono text-[11px] font-medium px-2 py-0.5 rounded-md tabular-nums ${meta.badgeClass}`}
                >
                  {meta.label}
                </span>
              </a>
            );
          })}
        </div>
      )}
    </section>
  );
}
