"use client";

import {
  AlertTriangle,
  Calendar,
  CalendarDays,
  CheckCircle2,
  Circle,
  ExternalLink,
  Lightbulb,
  Pencil,
  Trash2,
  Trophy,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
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
    ? "bg-light-cat-team-container text-light-on-cat-team-container dark:bg-dark-cat-team-container dark:text-dark-on-cat-team-container"
    : "bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant border border-light-outline-variant dark:border-dark-outline-variant";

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
    <motion.article
      layout="position"
      initial={{ opacity: 0, y: 10, scale: 0.985 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.97 }}
      transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}
      id={hackathon.id}
      className="hackathon-card-target card-interactive h-full rounded-card bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-xl flex flex-col justify-between gap-gutter-lg"
    >
      <div className="flex flex-col gap-gutter-md">
        <header className="flex items-start justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs min-w-0">
            {hasSafeUrl ? (
              <a
                href={hackathon.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-gutter-xs text-light-on-surface dark:text-dark-on-surface hover:text-light-primary dark:hover:text-dark-primary transition-colors duration-state-change min-w-0"
              >
                <h3 className="font-headline text-title-lg truncate">
                  {hackathon.name}
                </h3>
                <ExternalLink className="w-4 h-4 shrink-0" aria-hidden="true" />
              </a>
            ) : (
              <h3 className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface truncate">
                {hackathon.name}
              </h3>
            )}

            {prizePool && (
              <div className="inline-flex items-center gap-1.5 self-start px-2.5 py-0.5 rounded-full bg-light-cat-solo-container/75 text-light-on-cat-solo-container border border-light-cat-solo/20 dark:bg-dark-cat-solo-container/60 dark:text-dark-on-cat-solo-container dark:border-dark-cat-solo/25">
                <Trophy
                  className="w-3.5 h-3.5 shrink-0 text-light-cat-solo dark:text-dark-cat-solo"
                  aria-hidden="true"
                />
                <span className="font-mono text-mono-sm tabular-nums">
                  {prizePool}
                </span>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => onToggleRegistered(hackathon.id)}
            aria-pressed={hackathon.registered}
            className={`pressable shrink-0 inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full ${statusClass}`}
          >
            {hackathon.registered ? (
              <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
            ) : (
              <Circle className="w-3.5 h-3.5" aria-hidden="true" />
            )}
            <span className="font-label text-label-sm">
              {hackathon.registered ? "Registered" : "Not registered"}
            </span>
          </button>
        </header>

        <AnimatePresence initial={false}>
          {warnings.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.18, ease: [0.23, 1, 0.32, 1] }}
              className="flex flex-col gap-gutter-xs"
            >
              {warnings.map((warning) => (
                <div
                  key={warning.id}
                  className={`flex items-center gap-gutter-sm px-gutter-md py-gutter-sm rounded ${
                    warning.severity === "critical"
                      ? "bg-light-error-container text-light-on-error-container dark:bg-dark-error-container dark:text-dark-on-error-container"
                      : "bg-light-warn-orange-container text-light-on-warn-orange-container dark:bg-dark-warn-orange-container dark:text-dark-on-warn-orange-container"
                  }`}
                >
                  <AlertTriangle
                    className="w-4 h-4 shrink-0"
                    aria-hidden="true"
                  />
                  <p className="font-body text-body-sm text-balance">
                    {warning.text}
                  </p>
                </div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        <div className="flex flex-col gap-gutter-sm p-gutter-md rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant">
          <div className="flex items-center justify-between gap-gutter-sm">
            <div
              className={`flex items-center gap-gutter-sm min-w-0 transition-opacity duration-150 ${
                hackathon.registered ? "line-through opacity-75" : ""
              }`}
            >
              <Calendar
                className="w-4 h-4 shrink-0 text-light-on-surface-variant dark:text-dark-on-surface-variant"
                aria-hidden="true"
              />
              <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Registration:
              </span>
              <span className="font-mono text-mono-sm tabular-nums text-light-on-surface dark:text-dark-on-surface">
                {formatShortDate(hackathon.registrationDeadline)}
              </span>
            </div>
            {hackathon.registered ? (
              <span className="shrink-0 font-label text-label-sm px-gutter-sm py-gutter-xs rounded-full bg-light-cat-team-container text-light-on-cat-team-container dark:bg-dark-cat-team-container dark:text-dark-on-cat-team-container">
                Done
              </span>
            ) : regMeta ? (
              <span
                className={`shrink-0 font-mono text-mono-sm px-gutter-sm py-gutter-xs rounded-full tabular-nums ${regMeta.badgeClass}`}
              >
                {regMeta.label}
              </span>
            ) : null}
          </div>

          <div className="flex items-center justify-between gap-gutter-sm">
            <div className="flex items-center gap-gutter-sm min-w-0">
              <Lightbulb
                className="w-4 h-4 shrink-0 text-light-on-surface-variant dark:text-dark-on-surface-variant"
                aria-hidden="true"
              />
              <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Idea by:
              </span>
              <span className="font-mono text-mono-sm tabular-nums text-light-on-surface dark:text-dark-on-surface">
                {formatShortDate(hackathon.teamDeadline)}
              </span>
            </div>
            {teamMeta && (
              <span
                className={`shrink-0 font-mono text-mono-sm px-gutter-sm py-gutter-xs rounded-full tabular-nums ${teamMeta.badgeClass}`}
              >
                {teamMeta.label}
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-x-gutter-sm gap-y-1">
            <div className="flex items-center gap-gutter-sm min-w-0">
              <CalendarDays
                className="w-4 h-4 shrink-0 text-light-on-surface-variant dark:text-dark-on-surface-variant"
                aria-hidden="true"
              />
              <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Event:
              </span>
              <span className="font-mono text-mono-sm tabular-nums text-light-on-surface dark:text-dark-on-surface">
                {formatEventRange(hackathon.eventStart, hackathon.eventEnd)}
              </span>
            </div>
            {isOngoing ? (
              <span className="shrink-0 font-label text-label-sm px-gutter-sm py-gutter-xs rounded-full bg-light-cat-team-container text-light-on-cat-team-container dark:bg-dark-cat-team-container dark:text-dark-on-cat-team-container">
                Happening now
              </span>
            ) : eventMeta ? (
              <span
                className={`shrink-0 font-mono text-mono-sm px-gutter-sm py-gutter-xs rounded-full tabular-nums ${eventMeta.badgeClass}`}
              >
                {eventMeta.label}
              </span>
            ) : null}
          </div>
        </div>

        <div className="flex flex-col gap-gutter-sm">
          <div className="flex items-center justify-between gap-gutter-sm">
            <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Team members
            </span>
            <span className="font-mono text-mono-sm tabular-nums text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {memberCountLabel}
            </span>
          </div>

          {progressRatio !== null && hackathon.category !== "solo" && (
            <div className="h-1.5 w-full rounded-full bg-light-surface-container dark:bg-dark-surface-container overflow-hidden">
              <div
                className={`h-full rounded-full transition-[width,background-color] duration-300 ease-out ${
                  progressRatio >= 100
                    ? "bg-light-cat-team dark:bg-dark-cat-team"
                    : "bg-light-primary dark:bg-dark-primary"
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
          <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty whitespace-pre-line">
            {hackathon.notes}
          </p>
        )}
      </div>

      <footer className="flex flex-wrap items-center justify-between gap-gutter-md pt-gutter-md border-t border-light-outline-variant dark:border-dark-outline-variant">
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

        <AnimatePresence mode="wait" initial={false}>
          {confirmingDelete ? (
            <motion.div
              key="confirm"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.14, ease: [0.23, 1, 0.32, 1] }}
              className="flex items-center gap-gutter-xs"
            >
              <button
                type="button"
                onClick={() => {
                  onDelete(hackathon.id);
                  setConfirmingDelete(false);
                }}
                className="pressable px-gutter-sm py-gutter-xs rounded bg-light-error text-light-on-error dark:bg-dark-error dark:text-dark-on-error font-label text-label-sm hover:opacity-90"
              >
                Confirm delete
              </button>
              <button
                type="button"
                onClick={() => setConfirmingDelete(false)}
                className="pressable px-gutter-sm py-gutter-xs rounded border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant font-label text-label-sm hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container"
              >
                Cancel
              </button>
            </motion.div>
          ) : (
            <motion.div
              key="actions"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.14, ease: [0.23, 1, 0.32, 1] }}
              className="flex items-center gap-gutter-xs"
            >
              <button
                type="button"
                onClick={() => onEdit(hackathon)}
                aria-label={`Edit ${hackathon.name}`}
                className="pressable inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-primary dark:hover:text-dark-primary hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container"
              >
                <Pencil className="w-4 h-4" aria-hidden="true" />
                <span className="font-label text-label-sm">Edit</span>
              </button>
              <button
                type="button"
                onClick={() => setConfirmingDelete(true)}
                aria-label={`Delete ${hackathon.name}`}
                className="pressable inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-error dark:hover:text-dark-error hover:bg-light-error-container/40 dark:hover:bg-dark-error-container/40"
              >
                <Trash2 className="w-4 h-4" aria-hidden="true" />
                <span className="font-label text-label-sm">Delete</span>
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </footer>
    </motion.article>
  );
}
