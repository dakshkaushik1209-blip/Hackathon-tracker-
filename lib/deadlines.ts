import {
  differenceInCalendarDays,
  format,
  isValid,
  parseISO,
  startOfDay,
} from "date-fns";
import type {
  CountdownMeta,
  Hackathon,
  SmartWarning,
  UrgencyLevel,
  UrgentItem,
} from "@/types/hackathon";

const URGENCY_BADGE_CLASS: Record<UrgencyLevel, string> = {
  overdue:
    "bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant opacity-80",
  critical:
    "bg-light-error-container text-light-on-error-container dark:bg-dark-error-container dark:text-dark-on-error-container",
  soon:
    "bg-light-warn-orange-container text-light-on-warn-orange-container dark:bg-dark-warn-orange-container dark:text-dark-on-warn-orange-container",
  normal:
    "bg-light-surface-container-low text-light-on-surface-variant dark:bg-dark-surface-container dark:text-dark-on-surface-variant border border-light-outline-variant dark:border-dark-outline-variant",
};

export function parseDateOnly(dateStr: string | null): Date | null {
  if (!dateStr) return null;
  const parsed = parseISO(dateStr);
  if (!isValid(parsed)) return null;
  return startOfDay(parsed);
}

export function daysLeft(
  dateStr: string | null,
  referenceDate: Date = new Date()
): number | null {
  const target = parseDateOnly(dateStr);
  if (!target) return null;
  return differenceInCalendarDays(target, startOfDay(referenceDate));
}

export function getUrgency(days: number): UrgencyLevel {
  if (days < 0) return "overdue";
  if (days <= 3) return "critical";
  if (days <= 7) return "soon";
  return "normal";
}

export function formatCountdownLabel(days: number): string {
  if (days === 0) return "Today";
  if (days === 1) return "Tomorrow";
  if (days > 1) return `${days} days left`;
  const pastDays = Math.abs(days);
  return `Ended ${pastDays} ${pastDays === 1 ? "day" : "days"} ago`;
}

export function getCountdownMeta(
  dateStr: string | null,
  referenceDate: Date = new Date()
): CountdownMeta | null {
  const days = daysLeft(dateStr, referenceDate);
  if (days === null) return null;
  const urgency = getUrgency(days);
  return {
    days,
    urgency,
    label: formatCountdownLabel(days),
    badgeClass: URGENCY_BADGE_CLASS[urgency],
  };
}

export function formatShortDate(dateStr: string | null): string {
  const parsed = parseDateOnly(dateStr);
  if (!parsed) return "Not set";
  return format(parsed, "dd/MM/yyyy");
}

export function formatEventRange(
  startStr: string | null,
  endStr: string | null
): string {
  if (!startStr && !endStr) return "Not set";
  if (startStr && !endStr) return formatShortDate(startStr);
  if (!startStr && endStr) return formatShortDate(endStr);
  if (startStr === endStr) return formatShortDate(startStr);
  return `${formatShortDate(startStr)} – ${formatShortDate(endStr)}`;
}

function getEventBounds(hackathon: Hackathon): { start: Date; end: Date } | null {
  const start = parseDateOnly(hackathon.eventStart);
  if (!start) return null;
  const parsedEnd = parseDateOnly(hackathon.eventEnd);
  const end = parsedEnd && parsedEnd >= start ? parsedEnd : start;
  return { start, end };
}

export function getEventClashes(
  hackathon: Hackathon,
  allHackathons: Hackathon[]
): Hackathon[] {
  const boundsA = getEventBounds(hackathon);
  if (!boundsA) return [];

  return allHackathons.filter((other) => {
    if (other.id === hackathon.id) return false;
    const boundsB = getEventBounds(other);
    if (!boundsB) return false;
    return boundsA.start <= boundsB.end && boundsB.start <= boundsA.end;
  });
}

export function getSmartWarnings(
  hackathon: Hackathon,
  allHackathons: Hackathon[],
  referenceDate: Date = new Date()
): SmartWarning[] {
  const warnings: SmartWarning[] = [];

  if (!hackathon.registered && hackathon.registrationDeadline) {
    const regDays = daysLeft(hackathon.registrationDeadline, referenceDate);
    if (regDays !== null && regDays >= 0 && regDays <= 7) {
      const when =
        regDays === 0
          ? "today"
          : `in ${regDays} ${regDays === 1 ? "day" : "days"}`;
      warnings.push({
        id: "reg",
        text: `Not registered, closes ${when}`,
        severity: regDays <= 3 ? "critical" : "soon",
      });
    }
  }

  if (
    hackathon.category !== "solo" &&
    hackathon.teamSizeLimit !== null &&
    hackathon.members.length < hackathon.teamSizeLimit &&
    hackathon.teamDeadline
  ) {
    const needed = hackathon.teamSizeLimit - hackathon.members.length;
    const teamDays = daysLeft(hackathon.teamDeadline, referenceDate);
    if (teamDays !== null) {
      const memberNoun = needed === 1 ? "member" : "members";
      const dateText = formatShortDate(hackathon.teamDeadline);
      warnings.push({
        id: "team",
        text:
          teamDays >= 0
            ? `Need ${needed} more ${memberNoun} before ${dateText}`
            : `Need ${needed} more ${memberNoun} (team deadline ${dateText} passed)`,
        severity: teamDays <= 3 ? "critical" : "soon",
      });
    }
  }

  const clashes = getEventClashes(hackathon, allHackathons);
  if (clashes.length > 0) {
    warnings.push({
      id: "clash",
      text: `Clashes with ${clashes.map((c) => c.name).join(", ")}`,
      severity: "critical",
    });
  }

  return warnings;
}

function isTeamComplete(hackathon: Hackathon): boolean {
  if (hackathon.category === "solo") return true;
  if (hackathon.teamSizeLimit === null) return false;
  return hackathon.members.length >= hackathon.teamSizeLimit;
}

export function getUrgentItems(
  hackathons: Hackathon[],
  referenceDate: Date = new Date()
): UrgentItem[] {
  const items: UrgentItem[] = [];

  for (const h of hackathons) {
    if (!h.registered && h.registrationDeadline) {
      const d = daysLeft(h.registrationDeadline, referenceDate);
      if (d !== null && d >= 0) {
        items.push({
          id: `${h.id}-reg`,
          hackathonId: h.id,
          hackathonName: h.name,
          kind: "registration",
          label: "Register by",
          bannerVerb: "registration closes",
          date: h.registrationDeadline,
          days: d,
        });
      }
    }

    if (!isTeamComplete(h) && h.teamDeadline) {
      const d = daysLeft(h.teamDeadline, referenceDate);
      if (d !== null && d >= 0) {
        items.push({
          id: `${h.id}-team`,
          hackathonId: h.id,
          hackathonName: h.name,
          kind: "team",
          label: "Form team by",
          bannerVerb: "team formation closes",
          date: h.teamDeadline,
          days: d,
        });
      }
    }

    if (h.eventStart) {
      const d = daysLeft(h.eventStart, referenceDate);
      if (d !== null && d >= 0) {
        items.push({
          id: `${h.id}-event`,
          hackathonId: h.id,
          hackathonName: h.name,
          kind: "event",
          label: "Event starts",
          bannerVerb: "event starts",
          date: h.eventStart,
          days: d,
        });
      }
    }
  }

  const kindRank = { registration: 0, team: 1, event: 2 } as const;

  return items.sort((a, b) => {
    if (a.days !== b.days) return a.days - b.days;
    if (kindRank[a.kind] !== kindRank[b.kind]) {
      return kindRank[a.kind] - kindRank[b.kind];
    }
    return a.hackathonName.localeCompare(b.hackathonName);
  });
}

export function getNearestDeadlineDays(
  hackathon: Hackathon,
  referenceDate: Date = new Date()
): number {
  const candidates: number[] = [];

  if (!hackathon.registered && hackathon.registrationDeadline) {
    const d = daysLeft(hackathon.registrationDeadline, referenceDate);
    if (d !== null && d >= 0) candidates.push(d);
  }
  if (!isTeamComplete(hackathon) && hackathon.teamDeadline) {
    const d = daysLeft(hackathon.teamDeadline, referenceDate);
    if (d !== null && d >= 0) candidates.push(d);
  }
  if (hackathon.eventStart) {
    const d = daysLeft(hackathon.eventStart, referenceDate);
    if (d !== null && d >= 0) candidates.push(d);
  }

  return candidates.length > 0
    ? Math.min(...candidates)
    : Number.POSITIVE_INFINITY;
}

export function getNextDeadlineBannerText(
  hackathons: Hackathon[],
  referenceDate: Date = new Date()
): string {
  const upcoming = getUrgentItems(hackathons, referenceDate);
  if (upcoming.length === 0) {
    return "All upcoming hackathon deadlines are clear.";
  }
  const next = upcoming[0];
  const when =
    next.days === 0
      ? "today"
      : next.days === 1
        ? "tomorrow"
        : `in ${next.days} days`;
  return `Next: ${next.hackathonName} ${next.bannerVerb} ${when} (${formatShortDate(next.date)})`;
}
