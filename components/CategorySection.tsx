"use client";

import { Plus } from "lucide-react";
import { AnimatePresence } from "motion/react";
import { HackathonCard } from "@/components/HackathonCard";
import type { CategoryMeta } from "@/lib/categories";
import type { Hackathon, HackathonCategory } from "@/types/hackathon";

interface CategorySectionProps {
  category: CategoryMeta;
  items: Hackathon[];
  allHackathons: Hackathon[];
  isFilteredEmpty: boolean;
  onAddInCategory: (category: HackathonCategory) => void;
  onToggleRegistered: (id: string) => void;
  onChangeCategory: (id: string, category: HackathonCategory) => void;
  onAddMember: (id: string, name: string) => void;
  onRemoveMember: (id: string, memberId: string) => void;
  onEdit: (hackathon: Hackathon) => void;
  onDelete: (id: string) => void;
}

export function CategorySection({
  category,
  items,
  allHackathons,
  isFilteredEmpty,
  onAddInCategory,
  onToggleRegistered,
  onChangeCategory,
  onAddMember,
  onRemoveMember,
  onEdit,
  onDelete,
}: CategorySectionProps) {
  return (
    <section
      aria-labelledby={`cat-${category.key}`}
      className="flex flex-col gap-gutter-lg"
    >
      <div className="flex items-center justify-between gap-gutter-md">
        <div className="flex items-center gap-gutter-sm">
          <span
            className={`w-2.5 h-2.5 rounded-full ${category.dotClass}`}
            aria-hidden="true"
          />
          <h2
            id={`cat-${category.key}`}
            className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface"
          >
            {category.label}
          </h2>
          <span className="font-label text-label-sm px-gutter-sm py-gutter-xs rounded-full bg-light-surface-container-low dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
            {items.length}
          </span>
        </div>
      </div>

      {items.length === 0 ? (
        <div className="rounded-card bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-dashed border-light-outline-variant dark:border-dark-outline-variant p-gutter-xl flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
          <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            {isFilteredEmpty
              ? `No matching hackathons in ${category.label}.`
              : `No hackathons in ${category.label} yet. Move a card here or add a new one.`}
          </p>
          <button
            type="button"
            onClick={() => onAddInCategory(category.key)}
            className="pressable inline-flex items-center gap-gutter-xs text-light-primary dark:text-dark-primary font-label text-label-lg hover:underline shrink-0"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Add hackathon</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-lg items-stretch">
          <AnimatePresence mode="popLayout" initial={false}>
            {items.map((item) => (
              <HackathonCard
                key={item.id}
                hackathon={item}
                allHackathons={allHackathons}
                onToggleRegistered={onToggleRegistered}
                onChangeCategory={onChangeCategory}
                onAddMember={onAddMember}
                onRemoveMember={onRemoveMember}
                onEdit={onEdit}
                onDelete={onDelete}
              />
            ))}
          </AnimatePresence>
        </div>
      )}
    </section>
  );
}
