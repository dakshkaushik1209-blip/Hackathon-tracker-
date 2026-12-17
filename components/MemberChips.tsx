"use client";

import { Plus, X } from "lucide-react";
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
    <div className="flex flex-wrap items-center gap-1.5">
      {members.map((member) => (
        <span
          key={member.id}
          className="inline-flex items-center gap-1.5 pl-1 pr-2 py-1 rounded-md bg-surface-subtle border border-border text-ink"
        >
          <span className="w-5 h-5 rounded-sm bg-accent text-on-accent font-mono text-[10px] font-medium inline-flex items-center justify-center shrink-0">
            {getInitials(member.name)}
          </span>
          <span className="font-sans text-[12px] font-medium">{member.name}</span>
          {onRemove && (
            <button
              type="button"
              onClick={() => onRemove(member.id)}
              aria-label={`Remove ${member.name}`}
              className="ui-press p-0.5 rounded text-ink-faint hover:text-[var(--status-critical-ink)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <X className="w-3 h-3" strokeWidth={1.75} aria-hidden="true" />
            </button>
          )}
        </span>
      ))}

      {inlineForm && onAdd && (
        <form onSubmit={handleSubmit} className="inline-flex items-center gap-1">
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
            className="w-28 sm:w-32 min-h-[34px] sm:min-h-[28px] rounded-md px-2.5 py-1 bg-surface border border-border text-ink placeholder:text-ink-faint font-sans text-[12px] focus:border-accent focus:ring-1 focus:ring-accent"
          />
          {draftName.trim().length > 0 && (
            <button
              type="submit"
              aria-label="Confirm add member"
              className="ui-press inline-flex items-center justify-center w-7 h-7 rounded-md bg-accent text-on-accent hover:bg-accent-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <Plus className="w-3.5 h-3.5" strokeWidth={1.75} aria-hidden="true" />
            </button>
          )}
        </form>
      )}
    </div>
  );
}
