"use client";

import { Zap } from "lucide-react";
import { motion } from "motion/react";
import { formatShortDate, getCountdownMeta } from "@/lib/deadlines";
import type { UrgentItem } from "@/types/hackathon";

interface UrgentStripProps {
  items: UrgentItem[];
}

export function UrgentStrip({ items }: UrgentStripProps) {
  const nearest = items.slice(0, 4);

  return (
    <section
      aria-labelledby="urgent-heading"
      className="flex flex-col gap-gutter-md"
    >
      <div className="flex items-center justify-between gap-gutter-md">
        <div className="flex items-center gap-gutter-sm">
          <Zap
            className="w-5 h-5 text-light-error dark:text-dark-error"
            aria-hidden="true"
          />
          <h2
            id="urgent-heading"
            className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface"
          >
            Urgent
          </h2>
        </div>
        <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
          Nearest upcoming deadlines
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md items-stretch">
        {nearest.length === 0 ? (
          <div className="col-span-full rounded-card bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            No upcoming deadlines right now.
          </div>
        ) : (
          nearest.map((item, idx) => {
            const meta = getCountdownMeta(item.date);
            if (!meta) return null;
            const isCritical = meta.urgency === "critical";

            return (
              <motion.a
                key={item.id}
                href={`#${item.hackathonId}`}
                initial={{ opacity: 0, y: 8, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{
                  duration: 0.22,
                  delay: idx * 0.045,
                  ease: [0.23, 1, 0.32, 1],
                }}
                className="card-interactive pressable h-full rounded-card bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg flex flex-col justify-between gap-gutter-sm hover:border-light-primary dark:hover:border-dark-primary"
              >
                <div className="flex items-start justify-between gap-gutter-sm">
                  <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface line-clamp-2">
                    {item.hackathonName}
                  </h3>
                  <span
                    className={`shrink-0 inline-flex items-center gap-1.5 font-mono text-mono-sm px-gutter-sm py-gutter-xs rounded-full tabular-nums ${meta.badgeClass}`}
                  >
                    {isCritical && (
                      <span
                        className="w-1.5 h-1.5 rounded-full bg-current motion-safe:animate-pulse"
                        aria-hidden="true"
                      />
                    )}
                    {meta.label}
                  </span>
                </div>
                <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {item.label}{" "}
                  <span className="font-mono text-mono-sm tabular-nums text-light-on-surface dark:text-dark-on-surface">
                    {formatShortDate(item.date)}
                  </span>
                </p>
              </motion.a>
            );
          })
        )}
      </div>
    </section>
  );
}
