"use client";

import { Plus, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState, type FormEvent } from "react";
import type { TeamMember } from "@/types/hackathon";

export function getInitials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .map((part) => part[0] ?? "")
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

interface MemberChipsProps {
  members: TeamMember[];
  hackathonName?: string;
  onAdd?: (name: string) => void;
  onRemove?: (memberId: string) => void;
  inlineForm?: boolean;
}

export function MemberChips({
  members,
  hackathonName,
  onAdd,
  onRemove,
  inlineForm = false,
}: MemberChipsProps) {
  const [draftName, setDraftName] = useState("");

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = draftName.trim();
    if (!cleaned || !onAdd) return;
    onAdd(cleaned);
    setDraftName("");
  };

  return (
    <div className="flex flex-wrap items-center gap-gutter-xs">
      <AnimatePresence initial={false}>
        {members.map((member) => (
          <motion.span
            key={member.id}
            layout="position"
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.92 }}
            transition={{ duration: 0.16, ease: [0.23, 1, 0.32, 1] }}
            className="inline-flex items-center gap-gutter-xs pl-gutter-xs pr-gutter-sm py-gutter-xs rounded-full bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface"
          >
            <span className="w-5 h-5 rounded-full bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary font-label text-label-sm inline-flex items-center justify-center shrink-0">
              {getInitials(member.name)}
            </span>
            <span className="font-body text-body-sm">{member.name}</span>
            {onRemove && (
              <button
                type="button"
                onClick={() => onRemove(member.id)}
                aria-label={`Remove ${member.name}`}
                className="pressable text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-error dark:hover:text-dark-error"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            )}
          </motion.span>
        ))}
      </AnimatePresence>

      {inlineForm && onAdd && (
        <form
          onSubmit={handleSubmit}
          className="inline-flex items-center gap-gutter-xs"
        >
          <input
            type="text"
            value={draftName}
            onChange={(e) => setDraftName(e.target.value)}
            placeholder="+ Add member"
            aria-label={
              hackathonName
                ? `Add member name for ${hackathonName}`
                : "Add member name"
            }
            className="w-28 sm:w-32 rounded-full px-gutter-sm py-gutter-xs bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface placeholder:text-light-outline dark:placeholder:text-dark-outline font-body text-body-sm focus:border-light-primary dark:focus:border-dark-primary focus:ring-1 focus:ring-light-primary dark:focus:ring-dark-primary"
          />
          {draftName.trim().length > 0 && (
            <motion.button
              type="submit"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.14, ease: [0.23, 1, 0.32, 1] }}
              aria-label="Confirm add member"
              className="pressable inline-flex items-center justify-center w-7 h-7 rounded-full bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary hover:opacity-90"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            </motion.button>
          )}
        </form>
      )}
    </div>
  );
}
