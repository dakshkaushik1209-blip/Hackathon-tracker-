"use client";

import { Sparkles, Trophy, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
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
  duo: "2",
  solo: "1",
  thinking: "",
};

export function HackathonModal({
  isOpen,
  editingHackathon,
  defaultCategory = "team",
  onClose,
  onSave,
}: HackathonModalProps) {
  const formKey = editingHackathon
    ? `edit-${editingHackathon.id}-${editingHackathon.createdAt}`
    : `new-${defaultCategory}`;

  return (
    <AnimatePresence>
      {isOpen && (
        <HackathonModalDialog
          key={formKey}
          editingHackathon={editingHackathon}
          defaultCategory={defaultCategory}
          onClose={onClose}
          onSave={onSave}
        />
      )}
    </AnimatePresence>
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
      setError("Enter a hackathon name or paste a valid link to auto-fill.");
      return;
    }

    if (eventStart && eventEnd && eventEnd < eventStart) {
      setError("Event end date must be on or after the event start date.");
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
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
      className="fixed inset-0 z-50 flex items-center justify-center p-gutter-md sm:p-gutter-xl bg-black/50 backdrop-blur-[2px]"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <motion.section
        role="dialog"
        aria-modal="true"
        aria-labelledby="form-title"
        initial={{ opacity: 0, scale: 0.96, y: 10 }}
        animate={{
          opacity: 1,
          scale: 1,
          y: 0,
          transition: { duration: 0.22, ease: [0.23, 1, 0.32, 1] },
        }}
        exit={{
          opacity: 0,
          scale: 0.97,
          y: 6,
          transition: { duration: 0.15, ease: [0.23, 1, 0.32, 1] },
        }}
        className="w-full max-w-2xl max-h-[90vh] flex flex-col rounded-card bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant shadow-2xl overflow-hidden origin-center"
      >
        <header className="flex items-start justify-between gap-gutter-md p-gutter-xl border-b border-light-outline-variant dark:border-dark-outline-variant shrink-0">
          <div className="flex flex-col gap-gutter-xs">
            <h2
              id="form-title"
              className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface"
            >
              {editingHackathon ? "Edit Hackathon" : "Add Hackathon"}
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Paste a hackathon link to auto-fill details and track every
              deadline.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="pressable inline-flex items-center justify-center w-8 h-8 rounded text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </header>

        <form
          onSubmit={handleSubmit}
          className="p-gutter-xl flex flex-col gap-gutter-lg overflow-y-auto"
        >
          {error && (
            <div
              role="alert"
              className="px-gutter-md py-gutter-sm rounded bg-light-error-container text-light-on-error-container dark:bg-dark-error-container dark:text-dark-on-error-container font-body text-body-sm"
            >
              {error}
            </div>
          )}

          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface">
              1. Hackathon link
            </span>
            <input
              type="text"
              inputMode="url"
              value={url}
              onChange={(e) => handleUrlChange(e.target.value)}
              placeholder="https://devfolio.co/hackathons/..."
              aria-describedby="hack-url-hint"
              className="w-full rounded px-gutter-md py-gutter-sm bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface placeholder:text-light-outline dark:placeholder:text-dark-outline font-body text-body-md focus:border-light-primary dark:focus:border-dark-primary focus:ring-1 focus:ring-light-primary dark:focus:ring-dark-primary"
            />
            <span
              id="hack-url-hint"
              className="font-body text-body-sm text-light-primary dark:text-dark-primary flex items-center gap-gutter-xs"
            >
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              Auto-fills name from URL hostname if name is empty
            </span>
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-lg">
            <label className="sm:col-span-2 flex flex-col gap-gutter-xs">
              <span className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface">
                2. Name{" "}
                <span className="text-light-on-surface-variant dark:text-dark-on-surface-variant font-normal">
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
                placeholder="e.g. Build for Bharat 2026"
                className="w-full rounded px-gutter-md py-gutter-sm bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface placeholder:text-light-outline dark:placeholder:text-dark-outline font-body text-body-md focus:border-light-primary dark:focus:border-dark-primary focus:ring-1 focus:ring-light-primary dark:focus:ring-dark-primary"
              />
            </label>

            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface flex items-center gap-1.5">
                <Trophy
                  className="w-3.5 h-3.5 text-light-cat-solo dark:text-dark-cat-solo"
                  aria-hidden="true"
                />
                Prize pool
              </span>
              <input
                type="text"
                value={prizePool}
                onChange={(e) => setPrizePool(e.target.value)}
                placeholder="e.g. $25,000 / ₹5L"
                className="w-full rounded px-gutter-md py-gutter-sm bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface placeholder:text-light-outline dark:placeholder:text-dark-outline font-mono text-mono-sm focus:border-light-primary dark:focus:border-dark-primary focus:ring-1 focus:ring-light-primary dark:focus:ring-dark-primary"
              />
            </label>
          </div>

          <fieldset className="flex flex-col gap-gutter-xs">
            <legend className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface mb-gutter-xs">
              3. My status
            </legend>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-gutter-sm">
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
                  <span className="pressable flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-sm rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant peer-checked:border-light-primary dark:peer-checked:border-dark-primary peer-checked:bg-light-primary-container peer-checked:text-light-on-primary-container dark:peer-checked:bg-dark-primary-container dark:peer-checked:text-dark-on-primary-container">
                    <span
                      className={`w-2 h-2 rounded-full ${cat.dotClass}`}
                      aria-hidden="true"
                    />
                    <span className="font-label text-label-lg">
                      {cat.label}
                    </span>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>

          <div className="flex items-center justify-between gap-gutter-md p-gutter-md rounded bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant">
            <div className="flex flex-col">
              <span className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface">
                4. Already registered?
              </span>
              <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {isCommittedCategory(category)
                  ? "Auto-enabled for Full team, Duo & Solo"
                  : "Marks the registration deadline as done"}
              </span>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={registered}
                onChange={(e) => setRegistered(e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-11 h-6 rounded-full bg-light-outline-variant dark:bg-dark-outline-variant peer-checked:bg-light-primary dark:peer-checked:bg-dark-primary after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:w-5 after:h-5 after:rounded-full after:bg-light-surface-container-lowest dark:after:bg-dark-surface-container-lowest after:transition-transform peer-checked:after:translate-x-5" />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-lg">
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

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-lg">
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

          <div className="flex flex-col gap-gutter-sm">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md items-end">
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface">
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
                  className="w-full rounded px-gutter-md py-gutter-sm bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-mono text-mono-sm focus:border-light-primary dark:focus:border-dark-primary focus:ring-1 focus:ring-light-primary dark:focus:ring-dark-primary"
                />
              </label>

              <div className="sm:col-span-2 flex items-end gap-gutter-sm">
                <label className="flex-1 flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface">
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
                    placeholder="Type a teammate name..."
                    className="w-full rounded px-gutter-md py-gutter-sm bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface placeholder:text-light-outline dark:placeholder:text-dark-outline font-body text-body-md focus:border-light-primary dark:focus:border-dark-primary focus:ring-1 focus:ring-light-primary dark:focus:ring-dark-primary"
                  />
                </label>
                <button
                  type="button"
                  onClick={handleAddMember}
                  className="pressable px-gutter-md py-gutter-sm rounded border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container text-light-primary dark:text-dark-primary font-label text-label-lg hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high"
                >
                  Add
                </button>
              </div>
            </div>

            {members.length > 0 && (
              <MemberChips members={members} onRemove={handleRemoveMember} />
            )}
          </div>

          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface">
              9. Notes
            </span>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Idea, theme, whom to invite..."
              className="w-full rounded px-gutter-md py-gutter-sm bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface placeholder:text-light-outline dark:placeholder:text-dark-outline font-body text-body-md focus:border-light-primary dark:focus:border-dark-primary focus:ring-1 focus:ring-light-primary dark:focus:ring-dark-primary"
            />
          </label>

          <footer className="flex items-center justify-end gap-gutter-sm pt-gutter-lg border-t border-light-outline-variant dark:border-dark-outline-variant">
            <button
              type="button"
              onClick={onClose}
              className="pressable inline-flex items-center justify-center px-gutter-lg py-gutter-sm rounded bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high font-label text-label-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="pressable inline-flex items-center justify-center px-gutter-lg py-gutter-sm rounded bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary hover:opacity-90 font-label text-label-lg"
            >
              {editingHackathon ? "Save changes" : "Save hackathon"}
            </button>
          </footer>
        </form>
      </motion.section>
    </motion.div>
  );
}
