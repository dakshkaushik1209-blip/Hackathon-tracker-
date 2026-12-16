"use client";

import { Search, X } from "lucide-react";
import { motion } from "motion/react";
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
      className="flex flex-col lg:flex-row lg:items-center justify-between gap-gutter-md"
    >
      <div
        className="flex flex-wrap items-center gap-gutter-sm"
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
              className={`pressable relative inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full transition-colors duration-state-change ${
                isSelected
                  ? "text-light-on-primary dark:text-dark-on-primary"
                  : "bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface-variant dark:text-dark-on-surface-variant border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container"
              }`}
            >
              {isSelected && (
                <motion.span
                  layoutId="active-filter-pill"
                  transition={{ type: "spring", duration: 0.36, bounce: 0.14 }}
                  className="absolute inset-0 rounded-full bg-light-primary dark:bg-dark-primary"
                  aria-hidden="true"
                />
              )}
              <span className="relative z-10 inline-flex items-center gap-gutter-xs">
                {chip.dotClass && (
                  <span
                    className={`w-2 h-2 rounded-full ${chip.dotClass}`}
                    aria-hidden="true"
                  />
                )}
                <span className="font-label text-label-lg">{chip.label}</span>
                <span
                  className={`font-mono text-label-sm px-1.5 py-0.5 rounded-full tabular-nums ${
                    isSelected
                      ? "bg-white/20 dark:bg-black/15 text-current"
                      : "bg-light-surface-container-low dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant"
                  }`}
                >
                  {counts[chip.key]}
                </span>
              </span>
            </button>
          );
        })}
      </div>

      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-gutter-sm">
        <label className="relative flex items-center sm:w-64 lg:w-72">
          <span className="sr-only">Search hackathons</span>
          <Search
            className="w-[18px] h-[18px] absolute left-gutter-md text-light-on-surface-variant dark:text-dark-on-surface-variant pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search hackathons..."
            className="w-full rounded pl-9 pr-8 py-gutter-sm bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface placeholder:text-light-outline dark:placeholder:text-dark-outline font-body text-body-sm focus:border-light-primary dark:focus:border-dark-primary focus:ring-1 focus:ring-light-primary dark:focus:ring-dark-primary"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange("")}
              aria-label="Clear search"
              className="pressable absolute right-2 p-1 text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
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
