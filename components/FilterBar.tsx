"use client";

import { Search, X } from "lucide-react";
import { CustomSelect, type SelectOption } from "@/components/CustomSelect";
import { CATEGORIES } from "@/lib/categories";
import type { FilterCategory, SortOption } from "@/types/hackathon";

const SORT_OPTIONS: SelectOption<SortOption>[] = [
  { value: "deadline", label: "Sort: Nearest deadline" },
  { value: "recent", label: "Sort: Recently added" },
  { value: "event", label: "Sort: Event date" },
];

interface FilterBarProps {
  activeFilter: FilterCategory;
  onFilterChange: (filter: FilterCategory) => void;
  counts: Record<FilterCategory, number>;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  sortBy: SortOption;
  onSortChange: (sort: SortOption) => void;
}

export function FilterBar({
  activeFilter,
  onFilterChange,
  counts,
  searchQuery,
  onSearchChange,
  sortBy,
  onSortChange,
}: FilterBarProps) {
  const chips: Array<{
    key: FilterCategory;
    label: string;
    dotClass?: string;
  }> = [
    { key: "all", label: "All" },
    ...CATEGORIES.map((c) => ({
      key: c.key as FilterCategory,
      label: c.label,
      dotClass: c.dotClass,
    })),
  ];

  return (
    <section
      aria-label="Filter and search hackathons"
      className="flex flex-col lg:flex-row lg:items-center justify-between gap-3"
    >
      <div
        className="flex flex-wrap items-center gap-2"
        role="group"
        aria-label="Filter by category"
      >
        {chips.map((chip) => {
          const isSelected = activeFilter === chip.key;
          return (
            <button
              key={chip.key}
              type="button"
              aria-pressed={isSelected}
              onClick={() => onFilterChange(chip.key)}
              className={`ui-press inline-flex items-center gap-2 min-h-[44px] sm:min-h-[36px] px-3 py-1.5 rounded-md border font-sans text-[13px] font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg ${
                isSelected
                  ? "bg-accent text-on-accent border-accent"
                  : "bg-surface text-ink-muted border-border hover:bg-surface-subtle hover:text-ink"
              }`}
            >
              {chip.dotClass && (
                <span
                  className={`w-2 h-2 rounded-full shrink-0 ${
                    isSelected ? "bg-on-accent" : chip.dotClass
                  }`}
                  aria-hidden="true"
                />
              )}
              <span>{chip.label}</span>
              <span
                className={`font-mono text-[11px] px-1.5 py-0.5 rounded-sm tabular-nums ${
                  isSelected
                    ? "bg-white/15 text-on-accent"
                    : "bg-surface-subtle text-ink-muted"
                }`}
              >
                {counts[chip.key]}
              </span>
            </button>
          );
        })}
      </div>

      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
        <label className="relative flex items-center sm:w-64">
          <span className="sr-only">Search hackathons</span>
          <Search
            className="w-4 h-4 absolute left-3 text-ink-faint pointer-events-none"
            strokeWidth={1.75}
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search hackathons..."
            className="w-full min-h-[44px] sm:min-h-[36px] rounded-md pl-9 pr-9 py-1.5 bg-surface border border-border text-ink placeholder:text-ink-faint font-sans text-[13px] focus:border-accent focus:ring-1 focus:ring-accent"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange("")}
              aria-label="Clear search"
              className="ui-press absolute right-2 p-1.5 rounded text-ink-faint hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <X className="w-3.5 h-3.5" strokeWidth={1.75} aria-hidden="true" />
            </button>
          )}
        </label>

        <CustomSelect
          value={sortBy}
          options={SORT_OPTIONS}
          onChange={onSortChange}
          ariaLabel="Sort hackathons"
          size="md"
          align="right"
        />
      </div>
    </section>
  );
}
