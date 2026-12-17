import { Plus } from "lucide-react";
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
    <section aria-labelledby={`cat-${category.key}`} className="flex flex-col gap-4">
      <div className="flex items-center gap-3">
        <span
          className={`w-2 h-2 rounded-full shrink-0 ${category.dotClass}`}
          aria-hidden="true"
        />
        <h2
          id={`cat-${category.key}`}
          className="font-display text-[20px] font-medium tracking-[-0.02em] text-ink shrink-0"
        >
          {category.label}
        </h2>
        <span className="font-mono text-[11px] px-1.5 py-0.5 rounded-sm bg-surface-subtle text-ink-muted tabular-nums shrink-0">
          {items.length}
        </span>
        <div className="flex-1 h-px bg-border" aria-hidden="true" />
      </div>

      {items.length === 0 ? (
        <div className="rounded-lg bg-surface/60 border border-dashed border-border-strong px-4 sm:px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <p className="font-sans text-[13px] text-ink-muted">
            {isFilteredEmpty
              ? `No matching hackathons in ${category.label}.`
              : `No hackathons in ${category.label} yet.`}
          </p>
          <button
            type="button"
            onClick={() => onAddInCategory(category.key)}
            className="ui-press inline-flex items-center gap-1.5 min-h-[44px] sm:min-h-0 text-accent-ink hover:underline font-sans text-[13px] font-medium shrink-0 self-start sm:self-auto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded"
          >
            <Plus className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
            <span>Add one</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-stretch">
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
        </div>
      )}
    </section>
  );
}
