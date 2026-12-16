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
    dotClass: "bg-light-cat-team dark:bg-dark-cat-team",
  },
  {
    key: "thinking",
    label: "Thinking",
    dotClass: "bg-light-cat-thinking dark:bg-dark-cat-thinking",
  },
];

export function isCommittedCategory(category: HackathonCategory): boolean {
  return category === "team";
}
