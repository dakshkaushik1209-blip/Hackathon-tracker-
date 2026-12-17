"use client";

import {
  AlertTriangle,
  ArrowUpRight,
  Calendar,
  CalendarDays,
  CheckCircle2,
  Circle,
  Lightbulb,
  Pencil,
  Trash2,
  Trophy,
} from "lucide-react";
import { useState } from "react";
import { CustomSelect } from "@/components/CustomSelect";
import { MemberChips } from "@/components/MemberChips";
import { CATEGORIES } from "@/lib/categories";
import {
  daysLeft,
  formatEventRange,
  formatShortDate,
  getCountdownMeta,
  getSmartWarnings,
} from "@/lib/deadlines";
import { isSafeExternalUrl } from "@/lib/url";
import type { Hackathon, HackathonCategory } from "@/types/hackathon";

interface HackathonCardProps {
  hackathon: Hackathon;
  allHackathons: Hackathon[];
  onToggleRegistered: (id: string) => void;
  onChangeCategory: (id: string, category: HackathonCategory) => void;
  onAddMember: (id: string, name: string) => void;
  onRemoveMember: (id: string, memberId: string) => void;
  onEdit: (hackathon: Hackathon) => void;
  onDelete: (id: string) => void;
}

export function HackathonCard({
  hackathon,
  allHackathons,
  onToggleRegistered,
  onChangeCategory,
  onAddMember,
  onRemoveMember,
  onEdit,
  onDelete,
}: HackathonCardProps) {
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  const regMeta = getCountdownMeta(hackathon.registrationDeadline);
  const teamMeta = getCountdownMeta(hackathon.teamDeadline);
  const warnings = getSmartWarnings(hackathon, allHackathons);
  const hasSafeUrl = isSafeExternalUrl(hackathon.url);
  const prizePool = hackathon.prizePool.trim();

  const eventStartDays = daysLeft(hackathon.eventStart);
  const eventEndDays = daysLeft(hackathon.eventEnd);
  const isOngoing =
    eventStartDays !== null &&
    eventEndDays !== null &&
    eventStartDays < 0 &&
    eventEndDays >= 0;
  const eventMeta =
    eventEndDays !== null && eventEndDays < 0
      ? getCountdownMeta(hackathon.eventEnd)
      : getCountdownMeta(hackathon.eventStart);

  const statusClass = hackathon.registered
    ? "bg-[var(--status-done-bg)] text-[var(--status-done-ink)] border-[var(--status-done-border)]"
    : "bg-surface-subtle text-ink-muted border-border hover:border-border-strong hover:text-ink";

  const memberCountLabel =
    hackathon.teamSizeLimit !== null
      ? `${hackathon.members.length} of ${hackathon.teamSizeLimit} members`
      : `${hackathon.members.length} ${hackathon.members.length === 1 ? "member" : "members"}`;

  const progressRatio =
    hackathon.teamSizeLimit && hackathon.teamSizeLimit > 0
      ? Math.min(
          100,
          Math.round((hackathon.members.length / hackathon.teamSizeLimit) * 100)
        )
      : null;

  return (
    <article
      id={hackathon.id}
      className="hackathon-card-target h-full rounded-lg bg-surface border border-border hover:border-border-strong transition-colors duration-ui ease-ui p-5 flex flex-col justify-between gap-4"
    >
      <div className="flex flex-col gap-4">
        <header className="flex items-start justify-between gap-3">
          <div className="flex flex-col gap-1.5 min-w-0">
            {hasSafeUrl ? (
              <a
                href={hackathon.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-1 text-ink hover:text-accent transition-colors duration-ui min-w-0 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <h3 className="font-sans text-[16px] font-semibold tracking-[-0.015em] truncate">
                  {hackathon.name}
                </h3>
                <ArrowUpRight
                  className="w-4 h-4 shrink-0 text-ink-faint group-hover:text-accent transition-colors duration-ui"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
              </a>
            ) : (
              <h3 className="font-sans text-[16px] font-semibold tracking-[-0.015em] text-ink truncate">
                {hackathon.name}
              </h3>
            )}

            {prizePool && (
              <div className="inline-flex items-center gap-1.5 self-start px-2 py-0.5 rounded-md bg-[var(--status-prize-bg)] text-[var(--status-prize-ink)] border border-[var(--status-prize-border)]">
                <Trophy className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                <span className="font-mono text-[11px] font-medium tabular-nums">
                  {prizePool}
                </span>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => onToggleRegistered(hackathon.id)}
            aria-pressed={hackathon.registered}
            className={`ui-press shrink-0 inline-flex items-center gap-1.5 min-h-[40px] sm:min-h-[30px] px-2.5 py-1 rounded-md border font-sans text-[12px] font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface ${statusClass}`}
          >
            {hackathon.registered ? (
              <CheckCircle2 className="w-3.5 h-3.5" strokeWidth={1.75} aria-hidden="true" />
            ) : (
              <Circle className="w-3.5 h-3.5" strokeWidth={1.75} aria-hidden="true" />
            )}
            <span>{hackathon.registered ? "Registered" : "Not registered"}</span>
          </button>
        </header>

        {warnings.length > 0 && (
          <div className="flex flex-col gap-1.5">
            {warnings.map((warning) => (
              <div
                key={warning.id}
                className={`flex items-center gap-2 px-3 py-2 rounded-md border border-border bg-bg/70 border-l-[3px] ${
                  warning.severity === "critical"
                    ? "border-l-[var(--status-critical-bar)] text-[var(--status-critical-ink)]"
                    : "border-l-[var(--status-soon-bar)] text-[var(--status-soon-ink)]"
                }`}
              >
                <AlertTriangle className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                <p className="font-sans text-[12px] leading-snug text-ink">
                  {warning.text}
                </p>
              </div>
            ))}
          </div>
        )}

        <div className="rounded-md border border-border divide-y divide-border bg-bg/50 overflow-hidden">
          <div className="flex items-center justify-between gap-2 px-3 py-2">
            <div
              className={`flex items-center gap-2 min-w-0 transition-opacity duration-ui ${
                hackathon.registered ? "line-through opacity-60" : ""
              }`}
            >
              <Calendar
                className="w-3.5 h-3.5 shrink-0 text-ink-faint"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <span className="font-sans text-[12px] text-ink-muted">
                Registration
              </span>
              <span className="font-mono text-[12px] tabular-nums text-ink">
                {formatShortDate(hackathon.registrationDeadline)}
              </span>
            </div>
            {hackathon.registered ? (
              <span className="shrink-0 font-mono text-[11px] font-medium px-2 py-0.5 rounded-md bg-[var(--status-done-bg)] text-[var(--status-done-ink)] border border-[var(--status-done-border)]">
                Done
              </span>
            ) : regMeta ? (
              <span
                className={`shrink-0 font-mono text-[11px] font-medium px-2 py-0.5 rounded-md tabular-nums ${regMeta.badgeClass}`}
              >
                {regMeta.label}
              </span>
            ) : null}
          </div>

          <div className="flex items-center justify-between gap-2 px-3 py-2">
            <div className="flex items-center gap-2 min-w-0">
              <Lightbulb
                className="w-3.5 h-3.5 shrink-0 text-ink-faint"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <span className="font-sans text-[12px] text-ink-muted">
                Idea by
              </span>
              <span className="font-mono text-[12px] tabular-nums text-ink">
                {formatShortDate(hackathon.teamDeadline)}
              </span>
            </div>
            {teamMeta && (
              <span
                className={`shrink-0 font-mono text-[11px] font-medium px-2 py-0.5 rounded-md tabular-nums ${teamMeta.badgeClass}`}
              >
                {teamMeta.label}
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 px-3 py-2">
            <div className="flex items-center gap-2 min-w-0">
              <CalendarDays
                className="w-3.5 h-3.5 shrink-0 text-ink-faint"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <span className="font-sans text-[12px] text-ink-muted">Event</span>
              <span className="font-mono text-[12px] tabular-nums text-ink">
                {formatEventRange(hackathon.eventStart, hackathon.eventEnd)}
              </span>
            </div>
            {isOngoing ? (
              <span className="shrink-0 font-mono text-[11px] font-medium px-2 py-0.5 rounded-md bg-[var(--status-done-bg)] text-[var(--status-done-ink)] border border-[var(--status-done-border)]">
                Happening now
              </span>
            ) : eventMeta ? (
              <span
                className={`shrink-0 font-mono text-[11px] font-medium px-2 py-0.5 rounded-md tabular-nums ${eventMeta.badgeClass}`}
              >
                {eventMeta.label}
              </span>
            ) : null}
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2">
            <span className="font-sans text-[12px] font-medium text-ink-muted">
              Team members
            </span>
            <span className="font-mono text-[11px] tabular-nums text-ink-muted">
              {memberCountLabel}
            </span>
          </div>

          {progressRatio !== null && (
            <div className="h-1 w-full rounded-sm bg-surface-subtle overflow-hidden">
              <div
                className={`h-full rounded-sm transition-[width,background-color] duration-200 ease-ui ${
                  progressRatio >= 100
                    ? "bg-[var(--status-done-ink)]"
                    : "bg-accent"
                }`}
                style={{ width: `${progressRatio}%` }}
              />
            </div>
          )}

          <MemberChips
            members={hackathon.members}
            hackathonName={hackathon.name}
            inlineForm
            onAdd={(name) => onAddMember(hackathon.id, name)}
            onRemove={(memberId) => onRemoveMember(hackathon.id, memberId)}
          />
        </div>

        {hackathon.notes.trim() && (
          <p className="font-sans text-[13px] leading-[1.55] text-ink-muted whitespace-pre-line">
            {hackathon.notes}
          </p>
        )}
      </div>

      <footer className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-border">
        <CustomSelect
          value={hackathon.category}
          options={CATEGORIES.map((cat) => ({
            value: cat.key,
            label: cat.label,
            dotClass: cat.dotClass,
          }))}
          onChange={(nextCategory) =>
            onChangeCategory(hackathon.id, nextCategory)
          }
          ariaLabel={`Category for ${hackathon.name}`}
          size="sm"
          align="left"
          menuDirection="up"
        />

        {confirmingDelete ? (
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                onDelete(hackathon.id);
                setConfirmingDelete(false);
              }}
              className="ui-press min-h-[40px] sm:min-h-[30px] px-2.5 py-1 rounded-md bg-[var(--status-critical-bar)] text-white font-sans text-[12px] font-medium hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              Confirm delete
            </button>
            <button
              type="button"
              onClick={() => setConfirmingDelete(false)}
              className="ui-press min-h-[40px] sm:min-h-[30px] px-2.5 py-1 rounded-md border border-border text-ink-muted font-sans text-[12px] font-medium hover:bg-surface-subtle hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              Cancel
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => onEdit(hackathon)}
              aria-label={`Edit ${hackathon.name}`}
              className="ui-press inline-flex items-center gap-1.5 min-h-[40px] sm:min-h-[30px] px-2.5 py-1 rounded-md text-ink-muted hover:text-ink hover:bg-surface-subtle font-sans text-[12px] font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <Pencil className="w-3.5 h-3.5" strokeWidth={1.75} aria-hidden="true" />
              <span>Edit</span>
            </button>
            <button
              type="button"
              onClick={() => setConfirmingDelete(true)}
              aria-label={`Delete ${hackathon.name}`}
              className="ui-press inline-flex items-center gap-1.5 min-h-[40px] sm:min-h-[30px] px-2.5 py-1 rounded-md text-ink-muted hover:text-[var(--status-critical-ink)] hover:bg-[var(--status-critical-bg)] font-sans text-[12px] font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <Trash2 className="w-3.5 h-3.5" strokeWidth={1.75} aria-hidden="true" />
              <span>Delete</span>
            </button>
          </div>
        )}
      </footer>
    </article>
  );
}
