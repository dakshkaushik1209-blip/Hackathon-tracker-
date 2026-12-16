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
import { AnimatePresence, motion } from "motion/react";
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
  // Monday = 0 .. Sunday = 6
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
    <div ref={containerRef} className="relative flex flex-col gap-gutter-xs">
      <label
        htmlFor={inputId}
        className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface"
      >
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
          className={`w-full rounded pl-gutter-md pr-16 py-gutter-sm bg-light-surface-container-lowest dark:bg-dark-surface-container border text-light-on-surface dark:text-dark-on-surface placeholder:text-light-outline dark:placeholder:text-dark-outline font-mono text-mono-sm focus:ring-1 ${
            invalidInput
              ? "border-light-error dark:border-dark-error focus:border-light-error dark:focus:border-dark-error focus:ring-light-error dark:focus:ring-dark-error"
              : "border-light-outline-variant dark:border-dark-outline-variant focus:border-light-primary dark:focus:border-dark-primary focus:ring-light-primary dark:focus:ring-dark-primary"
          }`}
        />

        <div className="absolute right-1.5 flex items-center gap-0.5">
          {text && (
            <button
              type="button"
              onClick={clearDate}
              aria-label={`Clear ${label}`}
              className="pressable p-1.5 rounded text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-error dark:hover:text-dark-error"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          )}
          <button
            type="button"
            onClick={() => setOpen((prev) => !prev)}
            aria-label={`Open calendar for ${label}`}
            aria-expanded={open}
            className="pressable p-1.5 rounded text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-primary dark:hover:text-dark-primary hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high"
          >
            <Calendar className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {invalidInput && (
        <span className="font-body text-label-sm text-light-error dark:text-dark-error">
          Enter a valid date as dd/mm/yyyy
        </span>
      )}

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{
              opacity: 0,
              scale: 0.96,
              y: popoverDirection === "up" ? 4 : -4,
            }}
            animate={{
              opacity: 1,
              scale: 1,
              y: 0,
              transition: { duration: 0.16, ease: [0.23, 1, 0.32, 1] },
            }}
            exit={{
              opacity: 0,
              scale: 0.96,
              y: popoverDirection === "up" ? 4 : -4,
              transition: { duration: 0.12, ease: [0.23, 1, 0.32, 1] },
            }}
            className={`absolute z-40 w-72 rounded-card p-3 bg-light-surface-container-lowest dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant shadow-2xl ${alignClass} ${directionClass}`}
          >
            <div className="flex items-center justify-between gap-2 mb-2">
              <button
                type="button"
                onClick={() => setViewMonth((m) => subMonths(m, 1))}
                aria-label="Previous month"
                className="pressable p-1 rounded hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface"
              >
                <ChevronLeft className="w-4 h-4" aria-hidden="true" />
              </button>
              <span className="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface">
                {format(viewMonth, "MMMM yyyy")}
              </span>
              <button
                type="button"
                onClick={() => setViewMonth((m) => addMonths(m, 1))}
                aria-label="Next month"
                className="pressable p-1 rounded hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface"
              >
                <ChevronRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="grid grid-cols-7 gap-1 mb-1 text-center">
              {WEEKDAYS.map((day) => (
                <span
                  key={day}
                  className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant py-1"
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
                const disabled =
                  minDateObj !== null && dayStart < minDateObj;
                const isSelected =
                  validSelected !== null && isSameDay(dayStart, validSelected);
                const isToday = isSameDay(dayStart, today);

                return (
                  <button
                    key={day.toISOString()}
                    type="button"
                    disabled={disabled}
                    onClick={() => pickDate(dayStart)}
                    className={`pressable h-8 rounded font-mono text-mono-sm tabular-nums flex items-center justify-center transition-colors ${
                      disabled
                        ? "opacity-30 cursor-not-allowed text-light-on-surface-variant dark:text-dark-on-surface-variant"
                        : isSelected
                          ? "bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary font-semibold"
                          : isToday
                            ? "border border-light-primary dark:border-dark-primary text-light-primary dark:text-dark-primary hover:bg-light-primary/10 dark:hover:bg-dark-primary/15"
                            : "text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container"
                    }`}
                  >
                    {format(day, "d")}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between pt-2 mt-2 border-t border-light-outline-variant dark:border-dark-outline-variant">
              <button
                type="button"
                onClick={clearDate}
                className="pressable font-label text-label-sm px-2 py-1 rounded text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container"
              >
                Clear
              </button>
              <button
                type="button"
                disabled={minDateObj !== null && today < minDateObj}
                onClick={() => pickDate(today)}
                className="pressable font-label text-label-sm px-2 py-1 rounded text-light-primary dark:text-dark-primary hover:bg-light-primary/10 dark:hover:bg-dark-primary/15 disabled:opacity-35 disabled:cursor-not-allowed"
              >
                Today ({format(today, "dd/MM/yyyy")})
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
