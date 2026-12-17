"use client";

import { Link2, Trophy, X } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { DateInput } from "@/components/DateInput";
import { MemberChips } from "@/components/MemberChips";
import { CATEGORIES, isCommittedCategory } from "@/lib/categories";
import { createId } from "@/lib/storage";
import { extractHostnameName, normalizeUrl } from "@/lib/url";
import type {
  Hackathon,
  HackathonCategory,
  HackathonDraft,
  TeamMember,
} from "@/types/hackathon";

interface HackathonModalProps {
  isOpen: boolean;
  editingHackathon: Hackathon | null;
  defaultCategory?: HackathonCategory;
  onClose: () => void;
  onSave: (draft: HackathonDraft, editingId?: string) => void;
}

const DEFAULT_TEAM_LIMIT: Record<HackathonCategory, string> = {
  team: "4",
  thinking: "",
};

export function HackathonModal({
  isOpen,
  editingHackathon,
  defaultCategory = "team",
  onClose,
  onSave,
}: HackathonModalProps) {
  if (!isOpen) return null;

  const formKey = editingHackathon
    ? `edit-${editingHackathon.id}-${editingHackathon.createdAt}`
    : `new-${defaultCategory}`;

  return (
    <HackathonModalDialog
      key={formKey}
      editingHackathon={editingHackathon}
      defaultCategory={defaultCategory}
      onClose={onClose}
      onSave={onSave}
    />
  );
}

interface HackathonModalDialogProps {
  editingHackathon: Hackathon | null;
  defaultCategory: HackathonCategory;
  onClose: () => void;
  onSave: (draft: HackathonDraft, editingId?: string) => void;
}

function HackathonModalDialog({
  editingHackathon,
  defaultCategory,
  onClose,
  onSave,
}: HackathonModalDialogProps) {
  const initialCategory = editingHackathon?.category ?? defaultCategory;
  const [url, setUrl] = useState(editingHackathon?.url ?? "");
  const [name, setName] = useState(editingHackathon?.name ?? "");
  const [prizePool, setPrizePool] = useState(
    editingHackathon?.prizePool ?? ""
  );
  const [nameManuallyEdited, setNameManuallyEdited] = useState(
    Boolean(editingHackathon)
  );
  const [category, setCategory] = useState<HackathonCategory>(initialCategory);
  const [registered, setRegistered] = useState(
    editingHackathon?.registered ?? isCommittedCategory(initialCategory)
  );
  const [registrationDeadline, setRegistrationDeadline] = useState(
    editingHackathon?.registrationDeadline ?? ""
  );
  const [teamDeadline, setTeamDeadline] = useState(
    editingHackathon?.teamDeadline ?? ""
  );
  const [eventStart, setEventStart] = useState(
    editingHackathon?.eventStart ?? ""
  );
  const [eventEnd, setEventEnd] = useState(editingHackathon?.eventEnd ?? "");
  const [teamSizeLimit, setTeamSizeLimit] = useState(
    editingHackathon
      ? editingHackathon.teamSizeLimit !== null
        ? String(editingHackathon.teamSizeLimit)
        : ""
      : DEFAULT_TEAM_LIMIT[defaultCategory]
  );
  const [limitManuallyEdited, setLimitManuallyEdited] = useState(
    Boolean(editingHackathon)
  );
  const [members, setMembers] = useState<TeamMember[]>(
    editingHackathon?.members ?? []
  );
  const [memberInput, setMemberInput] = useState("");
  const [notes, setNotes] = useState(editingHackathon?.notes ?? "");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [onClose]);

  const handleUrlChange = (nextUrl: string) => {
    setUrl(nextUrl);
    if (!nameManuallyEdited || name.trim() === "") {
      const hostName = extractHostnameName(nextUrl);
      if (hostName) {
        setName(hostName);
        setNameManuallyEdited(false);
      }
    }
  };

  const handleCategoryChange = (nextCat: HackathonCategory) => {
    setCategory(nextCat);
    setRegistered(isCommittedCategory(nextCat));
    if (!limitManuallyEdited) {
      setTeamSizeLimit(DEFAULT_TEAM_LIMIT[nextCat]);
    }
  };

  const handleAddMember = () => {
    const cleaned = memberInput.trim();
    if (!cleaned) return;
    const duplicate = members.some(
      (m) => m.name.toLowerCase() === cleaned.toLowerCase()
    );
    if (!duplicate) {
      setMembers((prev) => [...prev, { id: createId(), name: cleaned }]);
    }
    setMemberInput("");
  };

  const handleRemoveMember = (memberId: string) => {
    setMembers((prev) => prev.filter((m) => m.id !== memberId));
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const normalizedUrl = normalizeUrl(url);
    const resolvedName =
      name.trim() || extractHostnameName(normalizedUrl) || "";

    if (!resolvedName) {
      setError("Enter a hackathon name or paste a link to fill it.");
      return;
    }

    if (eventStart && eventEnd && eventEnd < eventStart) {
      setError("Event end date must be on or after the start date.");
      return;
    }

    const parsedLimit =
      teamSizeLimit.trim() === ""
        ? null
        : Math.max(1, Number.parseInt(teamSizeLimit, 10));

    const draft: HackathonDraft = {
      name: resolvedName,
      url: normalizedUrl,
      prizePool: prizePool.trim(),
      category,
      registered,
      registrationDeadline: registrationDeadline || null,
      teamDeadline: teamDeadline || null,
      eventStart: eventStart || null,
      eventEnd: eventEnd || null,
      teamSizeLimit:
        parsedLimit !== null && Number.isFinite(parsedLimit)
          ? parsedLimit
          : null,
      members,
      notes: notes.trim(),
    };

    onSave(draft, editingHackathon?.id);
    onClose();
  };

  return (
    <div
      className="animate-backdrop-in fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/45"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="form-title"
        className="animate-surface-in w-full max-w-2xl max-h-[90vh] flex flex-col rounded-lg bg-surface border border-border shadow-xl overflow-hidden"
      >
        <header className="flex items-start justify-between gap-4 px-5 py-4 border-b border-border shrink-0">
          <div className="flex flex-col gap-0.5">
            <h2
              id="form-title"
              className="font-display text-[20px] font-medium tracking-[-0.02em] text-ink"
            >
              {editingHackathon ? "Edit hackathon" : "Add hackathon"}
            </h2>
            <p className="font-sans text-[13px] text-ink-muted">
              Paste a link to fill the name, then add your deadlines.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="ui-press inline-flex items-center justify-center w-9 h-9 rounded-md text-ink-muted hover:text-ink hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <X className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
          </button>
        </header>

        <form
          onSubmit={handleSubmit}
          className="p-5 flex flex-col gap-4 overflow-y-auto"
        >
          {error && (
            <div
              role="alert"
              className="px-3 py-2 rounded-md border border-[var(--status-critical-border)] bg-[var(--status-critical-bg)] text-[var(--status-critical-ink)] font-sans text-[13px]"
            >
              {error}
            </div>
          )}

          <label className="flex flex-col gap-1.5">
            <span className="font-sans text-[13px] font-medium text-ink">
              1. Hackathon link
            </span>
            <input
              type="text"
              inputMode="url"
              value={url}
              onChange={(e) => handleUrlChange(e.target.value)}
              placeholder="https://devfolio.co/hackathons/..."
              aria-describedby="hack-url-hint"
              className="w-full min-h-[44px] sm:min-h-[38px] rounded-md px-3 py-2 bg-surface border border-border text-ink placeholder:text-ink-faint font-sans text-[14px] focus:border-accent focus:ring-1 focus:ring-accent"
            />
            <span
              id="hack-url-hint"
              className="font-sans text-[12px] text-ink-muted flex items-center gap-1.5"
            >
              <Link2 className="w-3.5 h-3.5 text-accent-ink" strokeWidth={1.75} aria-hidden="true" />
              <span>Fills the name from the domain if left blank</span>
            </span>
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <label className="sm:col-span-2 flex flex-col gap-1.5">
              <span className="font-sans text-[13px] font-medium text-ink">
                2. Name{" "}
                <span className="text-ink-faint font-normal">
                  (auto-filled if blank)
                </span>
              </span>
              <input
                type="text"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setNameManuallyEdited(e.target.value.trim().length > 0);
                }}
                placeholder="e.g. ETHIndia Winter Sprint"
                className="w-full min-h-[44px] sm:min-h-[38px] rounded-md px-3 py-2 bg-surface border border-border text-ink placeholder:text-ink-faint font-sans text-[14px] focus:border-accent focus:ring-1 focus:ring-accent"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-sans text-[13px] font-medium text-ink flex items-center gap-1.5">
                <Trophy
                  className="w-3.5 h-3.5 text-[var(--status-prize-ink)]"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                <span>Prize pool</span>
              </span>
              <input
                type="text"
                value={prizePool}
                onChange={(e) => setPrizePool(e.target.value)}
                placeholder="e.g. ₹5,00,000"
                className="w-full min-h-[44px] sm:min-h-[38px] rounded-md px-3 py-2 bg-surface border border-border text-ink placeholder:text-ink-faint font-mono text-[13px] focus:border-accent focus:ring-1 focus:ring-accent"
              />
            </label>
          </div>

          <fieldset className="flex flex-col gap-1.5">
            <legend className="font-sans text-[13px] font-medium text-ink mb-1.5">
              3. Status
            </legend>
            <div className="grid grid-cols-2 gap-2">
              {CATEGORIES.map((cat) => (
                <label key={cat.key} className="cursor-pointer">
                  <input
                    type="radio"
                    name="category"
                    value={cat.key}
                    checked={category === cat.key}
                    onChange={() => handleCategoryChange(cat.key)}
                    className="sr-only peer"
                  />
                  <span className="ui-press flex items-center justify-center gap-2 min-h-[44px] sm:min-h-[38px] px-3 py-2 rounded-md border border-border bg-surface text-ink-muted peer-checked:border-accent peer-checked:bg-accent-soft peer-checked:text-accent-ink peer-focus-visible:ring-2 peer-focus-visible:ring-accent font-sans text-[13px] font-medium">
                    <span
                      className={`w-2 h-2 rounded-full ${cat.dotClass}`}
                      aria-hidden="true"
                    />
                    <span>{cat.label}</span>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>

          <div className="flex items-center justify-between gap-4 p-3 rounded-md bg-surface-subtle border border-border">
            <div className="flex flex-col">
              <span className="font-sans text-[13px] font-medium text-ink">
                4. Already registered
              </span>
              <span className="font-sans text-[12px] text-ink-muted">
                {isCommittedCategory(category)
                  ? "Checked automatically for Full team"
                  : "Marks the registration deadline as done"}
              </span>
            </div>
            <label className="relative inline-flex items-center cursor-pointer min-h-[44px] sm:min-h-0">
              <input
                type="checkbox"
                checked={registered}
                onChange={(e) => setRegistered(e.target.checked)}
                aria-label="Already registered"
                className="sr-only peer"
              />
              <div className="w-11 h-6 rounded-full bg-border-strong peer-checked:bg-accent peer-focus-visible:ring-2 peer-focus-visible:ring-accent after:content-[''] after:absolute after:top-1/2 after:-translate-y-1/2 after:left-0.5 after:w-5 after:h-5 after:rounded-full after:bg-white after:transition-transform peer-checked:after:translate-x-5" />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <DateInput
              label="5. Registration deadline"
              value={registrationDeadline}
              onChange={setRegistrationDeadline}
              popoverDirection="down"
              popoverAlign="left"
            />

            <DateInput
              label="6. Idea submission deadline"
              value={teamDeadline}
              onChange={setTeamDeadline}
              popoverDirection="down"
              popoverAlign="right"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <DateInput
              label="7. Event start date"
              value={eventStart}
              onChange={setEventStart}
              popoverDirection="up"
              popoverAlign="left"
            />

            <DateInput
              label="Event end date"
              value={eventEnd}
              minIsoDate={eventStart || undefined}
              onChange={setEventEnd}
              popoverDirection="up"
              popoverAlign="right"
            />
          </div>

          <div className="flex flex-col gap-2">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
              <label className="flex flex-col gap-1.5">
                <span className="font-sans text-[13px] font-medium text-ink">
                  8. Team size limit
                </span>
                <input
                  type="number"
                  min={1}
                  max={20}
                  value={teamSizeLimit}
                  onChange={(e) => {
                    setTeamSizeLimit(e.target.value);
                    setLimitManuallyEdited(true);
                  }}
                  placeholder="4"
                  className="w-full min-h-[44px] sm:min-h-[38px] rounded-md px-3 py-2 bg-surface border border-border text-ink font-mono text-[13px] focus:border-accent focus:ring-1 focus:ring-accent"
                />
              </label>

              <div className="sm:col-span-2 flex items-end gap-2">
                <label className="flex-1 flex flex-col gap-1.5">
                  <span className="font-sans text-[13px] font-medium text-ink">
                    Current members
                  </span>
                  <input
                    type="text"
                    value={memberInput}
                    onChange={(e) => setMemberInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        handleAddMember();
                      }
                    }}
                    placeholder="Add teammate name..."
                    className="w-full min-h-[44px] sm:min-h-[38px] rounded-md px-3 py-2 bg-surface border border-border text-ink placeholder:text-ink-faint font-sans text-[14px] focus:border-accent focus:ring-1 focus:ring-accent"
                  />
                </label>
                <button
                  type="button"
                  onClick={handleAddMember}
                  className="ui-press min-h-[44px] sm:min-h-[38px] px-3.5 py-2 rounded-md border border-border bg-surface-subtle text-ink font-sans text-[13px] font-medium hover:bg-surface-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                >
                  Add
                </button>
              </div>
            </div>

            {members.length > 0 && (
              <MemberChips members={members} onRemove={handleRemoveMember} />
            )}
          </div>

          <label className="flex flex-col gap-1.5">
            <span className="font-sans text-[13px] font-medium text-ink">
              9. Notes
            </span>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Track, project idea, teammates to ask..."
              className="w-full rounded-md px-3 py-2 bg-surface border border-border text-ink placeholder:text-ink-faint font-sans text-[14px] focus:border-accent focus:ring-1 focus:ring-accent"
            />
          </label>

          <footer className="flex items-center justify-end gap-2 pt-3 border-t border-border">
            <button
              type="button"
              onClick={onClose}
              className="ui-press inline-flex items-center justify-center min-h-[44px] sm:min-h-[38px] px-4 py-2 rounded-md bg-surface text-ink-muted border border-border hover:bg-surface-subtle hover:text-ink font-sans text-[13px] font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="ui-press inline-flex items-center justify-center min-h-[44px] sm:min-h-[38px] px-4 py-2 rounded-md bg-ink text-bg hover:opacity-90 font-sans text-[13px] font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
            >
              {editingHackathon ? "Save changes" : "Save hackathon"}
            </button>
          </footer>
        </form>
      </section>
    </div>
  );
}
