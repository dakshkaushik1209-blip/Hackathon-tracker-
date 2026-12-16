import type { Hackathon, HackathonDraft } from "@/types/hackathon";

const STORAGE_KEY = "hackathon-tracker:v1";

export function createId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `id-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function normalizeHackathon(raw: Partial<Hackathon>): Hackathon {
  const rawCategory = raw.category as string | undefined;
  const category = rawCategory === "thinking" ? "thinking" : "team";

  return {
    id: typeof raw.id === "string" ? raw.id : createId(),
    name: typeof raw.name === "string" ? raw.name : "Untitled Hackathon",
    url: typeof raw.url === "string" ? raw.url : "",
    prizePool: typeof raw.prizePool === "string" ? raw.prizePool : "",
    category,
    registered: Boolean(raw.registered),
    registrationDeadline: raw.registrationDeadline ?? null,
    teamDeadline: raw.teamDeadline ?? null,
    eventStart: raw.eventStart ?? null,
    eventEnd: raw.eventEnd ?? null,
    teamSizeLimit:
      typeof raw.teamSizeLimit === "number" ? raw.teamSizeLimit : null,
    members: Array.isArray(raw.members) ? raw.members : [],
    notes: typeof raw.notes === "string" ? raw.notes : "",
    createdAt: typeof raw.createdAt === "number" ? raw.createdAt : Date.now(),
  };
}

function readFromStorage(): Hackathon[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.map((item) => normalizeHackathon(item as Partial<Hackathon>));
  } catch {
    return [];
  }
}

function writeToStorage(items: Hackathon[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}

export async function getAll(): Promise<Hackathon[]> {
  return readFromStorage();
}

export async function add(draft: HackathonDraft): Promise<Hackathon> {
  const items = readFromStorage();
  const created: Hackathon = {
    ...draft,
    id: createId(),
    createdAt: Date.now(),
  };
  const next = [created, ...items];
  writeToStorage(next);
  return created;
}

export async function update(
  id: string,
  patch: Partial<HackathonDraft>
): Promise<Hackathon | null> {
  const items = readFromStorage();
  let updatedItem: Hackathon | null = null;
  const next = items.map((item) => {
    if (item.id !== id) return item;
    updatedItem = { ...item, ...patch };
    return updatedItem;
  });
  if (updatedItem) {
    writeToStorage(next);
  }
  return updatedItem;
}

export async function remove(id: string): Promise<void> {
  const items = readFromStorage();
  const next = items.filter((item) => item.id !== id);
  writeToStorage(next);
}

export async function replaceAll(items: Hackathon[]): Promise<Hackathon[]> {
  writeToStorage(items);
  return items;
}
