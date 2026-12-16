"use client";

import { CalendarPlus, Database, Plus } from "lucide-react";
import { motion } from "motion/react";

interface EmptyStateProps {
  onAddClick: () => void;
  onLoadSampleData: () => void;
}

export function EmptyState({ onAddClick, onLoadSampleData }: EmptyStateProps) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 10, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.24, ease: [0.23, 1, 0.32, 1] }}
      className="rounded-card bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-dashed border-light-outline-variant dark:border-dark-outline-variant p-gutter-xl sm:p-10 flex flex-col items-center text-center gap-gutter-lg"
    >
      <div className="w-12 h-12 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container text-light-primary dark:text-dark-primary flex items-center justify-center">
        <CalendarPlus className="w-6 h-6" aria-hidden="true" />
      </div>

      <div className="max-w-md flex flex-col gap-gutter-xs">
        <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
          No hackathons tracked yet
        </h2>
        <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
          Add a hackathon link to track registration cutoffs, prize pools, team
          formation deadlines, and schedule clashes.
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-gutter-sm">
        <button
          type="button"
          onClick={onAddClick}
          className="pressable inline-flex items-center justify-center gap-gutter-xs px-gutter-lg py-gutter-sm rounded bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary hover:opacity-90"
        >
          <Plus className="w-[18px] h-[18px]" aria-hidden="true" />
          <span className="font-label text-label-lg">Add Hackathon</span>
        </button>

        <button
          type="button"
          onClick={onLoadSampleData}
          className="pressable inline-flex items-center justify-center gap-gutter-xs px-gutter-lg py-gutter-sm rounded bg-light-surface-container-low dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high"
        >
          <Database className="w-4 h-4" aria-hidden="true" />
          <span className="font-label text-label-lg">Load sample data</span>
        </button>
      </div>
    </motion.section>
  );
}
