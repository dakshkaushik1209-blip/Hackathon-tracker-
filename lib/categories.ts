import { HackathonCategory } from "@/types/hackathon";

export interface CategoryMeta {
  key: HackathonCategory;
  label: string;
  dotClass: string;
}

export const CATEGORIES: CategoryMeta[] = [
  {
    key: "team",
    label: "Full team",
    dotClass: "bg-[var(--cat-team)]",
  },
  {
    key: "thinking",
    label: "Thinking",
    dotClass: "bg-[var(--cat-thinking)]",
  },
];

export function isCommittedCategory(category: HackathonCategory): boolean {
  return category === "team";
}
