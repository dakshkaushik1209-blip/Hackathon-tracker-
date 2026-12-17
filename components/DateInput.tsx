"use client";

import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  format,
  getDay,
  isSameDay,
  isValid,
  parse,
  parseISO,
  startOfDay,
  startOfMonth,
  subMonths,
} from "date-fns";
import { Calendar, ChevronLeft, ChevronRight, X } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";

interface DateInputProps {
  label: string;
  value: string; // ISO yyyy-MM-dd or ""
  onChange: (isoDate: string) => void;
  minIsoDate?: string;
  popoverDirection?: "down" | "up";
  popoverAlign?: "left" | "right";
}

function isoToDisplay(iso: string): string {
  if (!iso) return "";
  const parsed = parseISO(iso);
  if (!isValid(parsed)) return "";
  return format(parsed, "dd/MM/yyyy");
}

function parseDisplayToIso(display: string): string | null {
  const trimmed = display.trim();
  if (!/^\d{2}\/\d{2}\/\d{4}$/.test(trimmed)) return null;
  const parsed = parse(trimmed, "dd/MM/yyyy", new Date());
  if (!isValid(parsed) || format(parsed, "dd/MM/yyyy") !== trimmed) {
    return null;
  }
  return format(parsed, "yyyy-MM-dd");
}

const WEEKDAYS = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];

export function DateInput({
  label,
  value,
  onChange,
  minIsoDate,
  popoverDirection = "down",
  popoverAlign = "left",
}: DateInputProps) {
  const [text, setText] = useState(() => isoToDisplay(value));
  const [prevValue, setPrevValue] = useState(value);
  const [open, setOpen] = useState(false);
  const [invalidInput, setInvalidInput] = useState(false);
  const [viewMonth, setViewMonth] = useState<Date>(() => {
    const parsed = value ? parseISO(value) : new Date();
    return startOfMonth(isValid(parsed) ? parsed : new Date());
  });

  const containerRef = useRef<HTMLDivElement>(null);
  const inputId = useId();

  if (value !== prevValue) {
    setPrevValue(value);
    setText(isoToDisplay(value));
    setInvalidInput(false);
    if (value) {
      const parsed = parseISO(value);
      if (isValid(parsed)) {
        setViewMonth(startOfMonth(parsed));
      }
    }
  }

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handlePointerDown);
    window.addEventListener("keydown", handleKeyDown, true);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      window.removeEventListener("keydown", handleKeyDown, true);
    };
  }, [open]);

  const handleTextChange = (rawNext: string) => {
    const isAdding = rawNext.length > text.length;
    let formatted = rawNext.replace(/[^\d/]/g, "");

    if (isAdding) {
      const digitsOnly = formatted.replace(/\//g, "").slice(0, 8);
      if (digitsOnly.length <= 2) {
        formatted = digitsOnly.length === 2 ? `${digitsOnly}/` : digitsOnly;
      } else if (digitsOnly.length <= 4) {
        formatted = `${digitsOnly.slice(0, 2)}/${digitsOnly.slice(2)}${
          digitsOnly.length === 4 ? "/" : ""
        }`;
      } else {
        formatted = `${digitsOnly.slice(0, 2)}/${digitsOnly.slice(2, 4)}/${digitsOnly.slice(4)}`;
      }
    } else {
      formatted = formatted.slice(0, 10);
    }

    setText(formatted);
    setInvalidInput(false);

    if (formatted.trim() === "") {
      onChange("");
      return;
    }

    const parsedIso = parseDisplayToIso(formatted);
    if (parsedIso) {
      if (minIsoDate && parsedIso < minIsoDate) {
        setInvalidInput(true);
        return;
      }
      onChange(parsedIso);
      setViewMonth(startOfMonth(parseISO(parsedIso)));
    }
  };

  const handleBlur = () => {
    if (text.trim() === "") {
      setInvalidInput(false);
      if (value) onChange("");
      return;
    }
    const parsedIso = parseDisplayToIso(text);
    if (!parsedIso || (minIsoDate && parsedIso < minIsoDate)) {
      setInvalidInput(true);
    } else {
      setInvalidInput(false);
    }
  };

  const selectedDate = value ? parseISO(value) : null;
  const validSelected =
    selectedDate && isValid(selectedDate) ? startOfDay(selectedDate) : null;
  const minDateObj =
    minIsoDate && isValid(parseISO(minIsoDate))
      ? startOfDay(parseISO(minIsoDate))
      : null;
  const today = startOfDay(new Date());

  const monthStart = startOfMonth(viewMonth);
  const monthEnd = endOfMonth(viewMonth);
  const days = eachDayOfInterval({ start: monthStart, end: monthEnd });
  const leadingEmptyDays = (getDay(monthStart) + 6) % 7;

  const pickDate = (day: Date) => {
    const iso = format(day, "yyyy-MM-dd");
    setText(format(day, "dd/MM/yyyy"));
    setInvalidInput(false);
    onChange(iso);
    setOpen(false);
  };

  const clearDate = () => {
    setText("");
    setInvalidInput(false);
    onChange("");
    setOpen(false);
  };

  const alignClass = popoverAlign === "right" ? "right-0" : "left-0";
  const directionClass =
    popoverDirection === "up"
      ? `bottom-full mb-1.5 ${popoverAlign === "right" ? "origin-bottom-right" : "origin-bottom-left"}`
      : `top-full mt-1.5 ${popoverAlign === "right" ? "origin-top-right" : "origin-top-left"}`;

  return (
    <div ref={containerRef} className="relative flex flex-col gap-1.5">
      <label htmlFor={inputId} className="font-sans text-[13px] font-medium text-ink">
        {label}
      </label>

      <div className="relative flex items-center">
        <input
          id={inputId}
          type="text"
          inputMode="numeric"
          value={text}
          onChange={(e) => handleTextChange(e.target.value)}
          onBlur={handleBlur}
          placeholder="dd/mm/yyyy"
          maxLength={10}
          aria-invalid={invalidInput}
          className={`w-full min-h-[44px] sm:min-h-[38px] rounded-md pl-3 pr-16 py-2 bg-surface border text-ink placeholder:text-ink-faint font-mono text-[13px] focus:ring-1 ${
            invalidInput
              ? "border-[var(--status-critical-bar)] focus:border-[var(--status-critical-bar)] focus:ring-[var(--status-critical-bar)]"
              : "border-border focus:border-accent focus:ring-accent"
          }`}
        />

        <div className="absolute right-1.5 flex items-center gap-0.5">
          {text && (
            <button
              type="button"
              onClick={clearDate}
              aria-label={`Clear ${label}`}
              className="ui-press p-1.5 rounded text-ink-faint hover:text-[var(--status-critical-ink)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <X className="w-3.5 h-3.5" strokeWidth={1.75} aria-hidden="true" />
            </button>
          )}
          <button
            type="button"
            onClick={() => setOpen((prev) => !prev)}
            aria-label={`Open calendar for ${label}`}
            aria-expanded={open}
            className="ui-press p-1.5 rounded text-ink-faint hover:text-ink hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <Calendar className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
          </button>
        </div>
      </div>

      {invalidInput && (
        <span className="font-sans text-[12px] text-[var(--status-critical-ink)]">
          Enter a valid date as dd/mm/yyyy
        </span>
      )}

      {open && (
        <div
          className={`animate-surface-in absolute z-40 w-72 rounded-lg p-3 bg-surface border border-border shadow-lg ${alignClass} ${directionClass}`}
        >
          <div className="flex items-center justify-between gap-2 mb-2">
            <button
              type="button"
              onClick={() => setViewMonth((m) => subMonths(m, 1))}
              aria-label="Previous month"
              className="ui-press p-1.5 rounded-md hover:bg-surface-subtle text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <ChevronLeft className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
            </button>
            <span className="font-sans text-[13px] font-medium text-ink">
              {format(viewMonth, "MMMM yyyy")}
            </span>
            <button
              type="button"
              onClick={() => setViewMonth((m) => addMonths(m, 1))}
              aria-label="Next month"
              className="ui-press p-1.5 rounded-md hover:bg-surface-subtle text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <ChevronRight className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
            </button>
          </div>

          <div className="grid grid-cols-7 gap-1 mb-1 text-center">
            {WEEKDAYS.map((day) => (
              <span
                key={day}
                className="font-mono text-[11px] text-ink-faint py-1"
              >
                {day}
              </span>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1">
            {Array.from({ length: leadingEmptyDays }).map((_, idx) => (
              <span key={`empty-${idx}`} aria-hidden="true" />
            ))}

            {days.map((day) => {
              const dayStart = startOfDay(day);
              const disabled = minDateObj !== null && dayStart < minDateObj;
              const isSelected =
                validSelected !== null && isSameDay(dayStart, validSelected);
              const isToday = isSameDay(dayStart, today);

              return (
                <button
                  key={day.toISOString()}
                  type="button"
                  disabled={disabled}
                  onClick={() => pickDate(dayStart)}
                  className={`ui-press h-8 rounded-md font-mono text-[12px] tabular-nums flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                    disabled
                      ? "opacity-30 cursor-not-allowed text-ink-faint"
                      : isSelected
                        ? "bg-accent text-on-accent font-medium"
                        : isToday
                          ? "border border-accent text-accent-ink hover:bg-accent-soft"
                          : "text-ink hover:bg-surface-subtle"
                  }`}
                >
                  {format(day, "d")}
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-between pt-2 mt-2 border-t border-border">
            <button
              type="button"
              onClick={clearDate}
              className="ui-press font-sans text-[12px] px-2 py-1 rounded-md text-ink-muted hover:bg-surface-subtle hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              Clear
            </button>
            <button
              type="button"
              disabled={minDateObj !== null && today < minDateObj}
              onClick={() => pickDate(today)}
              className="ui-press font-sans text-[12px] font-medium px-2 py-1 rounded-md text-accent-ink hover:bg-accent-soft disabled:opacity-35 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              Today ({format(today, "dd/MM/yyyy")})
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
