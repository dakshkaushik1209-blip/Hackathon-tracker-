"use client";

import { Plus } from "lucide-react";

interface EmptyStateProps {
  onAddClick: () => void;
}

export function EmptyState({ onAddClick }: EmptyStateProps) {
  return (
    <section className="rounded-lg bg-surface border border-border p-6 sm:p-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
      <div className="flex items-start gap-5">
        <svg
          width="56"
          height="56"
          viewBox="0 0 56 56"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="shrink-0 hidden sm:block"
          aria-hidden="true"
        >
          <rect
            x="6"
            y="11"
            width="44"
            height="38"
            rx="5"
            stroke="var(--border-strong)"
            strokeWidth="1.75"
            fill="var(--surface-subtle)"
          />
          <path
            d="M17 6V13M39 6V13M6.5 21H49.5"
            stroke="var(--border-strong)"
            strokeWidth="1.75"
            strokeLinecap="round"
          />
          <path
            d="M16 29H32M16 36H26"
            stroke="var(--ink-faint)"
            strokeWidth="1.75"
            strokeLinecap="round"
          />
          <path
            d="M36 28V39M36 28L44 30.8L36 33.6"
            stroke="var(--accent)"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>

        <div className="flex flex-col gap-1.5 max-w-md">
          <h2 className="font-display text-[22px] font-medium tracking-[-0.02em] text-ink">
            Nothing here yet
          </h2>
          <p className="font-sans text-[14px] leading-relaxed text-ink-muted">
            Paste a hackathon link to start tracking registration cutoffs, idea
            submission dates, prize pools, and overlaps.
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={onAddClick}
        className="ui-press shrink-0 inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2 rounded-md bg-ink text-bg hover:opacity-90 font-sans text-[13px] font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
      >
        <Plus className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
        <span>Add hackathon</span>
      </button>
    </section>
  );
}
