"use client";

import { Check, ChevronDown } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";

export interface SelectOption<T extends string> {
  value: T;
  label: string;
  dotClass?: string;
}

interface CustomSelectProps<T extends string> {
  value: T;
  options: SelectOption<T>[];
  onChange: (value: T) => void;
  ariaLabel: string;
  size?: "sm" | "md";
  align?: "left" | "right";
  menuDirection?: "down" | "up";
}

export function CustomSelect<T extends string>({
  value,
  options,
  onChange,
  ariaLabel,
  size = "md",
  align = "left",
  menuDirection = "down",
}: CustomSelectProps<T>) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const listboxId = useId();

  const selected = options.find((opt) => opt.value === value) ?? options[0];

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
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handlePointerDown);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  const buttonSizeClasses =
    size === "sm"
      ? "min-h-[40px] sm:min-h-[32px] px-2.5 py-1 text-[12px] font-medium bg-surface-subtle/80"
      : "min-h-[44px] sm:min-h-[36px] px-3 py-1.5 text-[13px] bg-surface";

  const alignClass = align === "right" ? "right-0" : "left-0";
  const directionClass =
    menuDirection === "up"
      ? `bottom-full mb-1.5 ${align === "right" ? "origin-bottom-right" : "origin-bottom-left"}`
      : `top-full mt-1.5 ${align === "right" ? "origin-top-right" : "origin-top-left"}`;

  return (
    <div ref={containerRef} className="relative inline-block">
      <button
        type="button"
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listboxId}
        onClick={() => setOpen((prev) => !prev)}
        className={`ui-press inline-flex items-center justify-between gap-2 w-full sm:w-auto rounded-md border border-border text-ink hover:border-border-strong hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg font-sans ${buttonSizeClasses}`}
      >
        <span className="inline-flex items-center gap-2 truncate">
          {selected?.dotClass && (
            <span
              className={`w-2 h-2 rounded-full shrink-0 ${selected.dotClass}`}
              aria-hidden="true"
            />
          )}
          <span className="truncate">{selected?.label}</span>
        </span>
        <ChevronDown
          className={`w-3.5 h-3.5 shrink-0 text-ink-faint transition-transform duration-ui ease-ui ${
            open ? "rotate-180" : ""
          }`}
          strokeWidth={1.75}
          aria-hidden="true"
        />
      </button>

      {open && (
        <ul
          id={listboxId}
          role="listbox"
          aria-label={ariaLabel}
          className={`animate-surface-in absolute z-30 min-w-[180px] rounded-lg p-1 bg-surface border border-border shadow-md ${alignClass} ${directionClass}`}
        >
          {options.map((opt) => {
            const isSelected = opt.value === value;
            return (
              <li
                key={opt.value}
                role="option"
                aria-selected={isSelected}
                onClick={() => {
                  onChange(opt.value);
                  setOpen(false);
                }}
                className={`flex items-center justify-between gap-2 px-2.5 py-2 sm:py-1.5 rounded-md cursor-pointer font-sans text-[13px] transition-colors duration-ui ${
                  isSelected
                    ? "bg-accent-soft text-accent-ink font-medium"
                    : "text-ink hover:bg-surface-subtle"
                }`}
              >
                <span className="inline-flex items-center gap-2 truncate">
                  {opt.dotClass && (
                    <span
                      className={`w-2 h-2 rounded-full shrink-0 ${opt.dotClass}`}
                      aria-hidden="true"
                    />
                  )}
                  <span className="truncate">{opt.label}</span>
                </span>
                {isSelected && (
                  <Check className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
