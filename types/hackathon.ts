export type HackathonCategory = "team" | "duo" | "solo" | "thinking";

export type FilterCategory = "all" | HackathonCategory;

export type SortOption = "deadline" | "recent" | "event";

export type UrgencyLevel = "overdue" | "critical" | "soon" | "normal";

export interface TeamMember {
  id: string;
  name: string;
}

export interface Hackathon {
  id: string;
  name: string;
  url: string;
  prizePool: string;
  category: HackathonCategory;
  registered: boolean;
  registrationDeadline: string | null;
  teamDeadline: string | null;
  eventStart: string | null;
  eventEnd: string | null;
  teamSizeLimit: number | null;
  members: TeamMember[];
  notes: string;
  createdAt: number;
}

export type HackathonDraft = Omit<Hackathon, "id" | "createdAt">;

export interface CountdownMeta {
  days: number;
  urgency: UrgencyLevel;
  label: string;
  badgeClass: string;
}

export interface SmartWarning {
  id: string;
  text: string;
  severity: "critical" | "soon";
}

export type UrgentDeadlineKind = "registration" | "team" | "event";

export interface UrgentItem {
  id: string;
  hackathonId: string;
  hackathonName: string;
  kind: UrgentDeadlineKind;
  label: string;
  bannerVerb: string;
  date: string;
  days: number;
}
