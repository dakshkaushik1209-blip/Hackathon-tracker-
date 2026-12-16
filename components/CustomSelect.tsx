"use client";

import { Check, ChevronDown } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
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
      ? "px-gutter-sm py-gutter-xs text-label-sm font-label bg-light-surface-container-low dark:bg-dark-surface-container"
      : "px-gutter-md py-gutter-sm text-body-sm font-body bg-light-surface-container-lowest dark:bg-dark-surface-container-low";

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
        className={`pressable inline-flex items-center justify-between gap-2 w-full sm:w-auto rounded border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface hover:border-light-primary dark:hover:border-dark-primary focus:outline-none focus:border-light-primary dark:focus:border-dark-primary focus:ring-1 focus:ring-light-primary dark:focus:ring-dark-primary ${buttonSizeClasses}`}
      >
        <span className="inline-flex items-center gap-gutter-xs truncate">
          {selected?.dotClass && (
            <span
              className={`w-2 h-2 rounded-full shrink-0 ${selected.dotClass}`}
              aria-hidden="true"
            />
          )}
          <span className="truncate">{selected?.label}</span>
        </span>
        <ChevronDown
          className={`w-3.5 h-3.5 shrink-0 text-light-on-surface-variant dark:text-dark-on-surface-variant transition-transform duration-150 ${
            open ? "rotate-180" : ""
          }`}
          aria-hidden="true"
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.ul
            id={listboxId}
            role="listbox"
            aria-label={ariaLabel}
            initial={{
              opacity: 0,
              scale: 0.96,
              y: menuDirection === "up" ? 4 : -4,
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
              y: menuDirection === "up" ? 4 : -4,
              transition: { duration: 0.12, ease: [0.23, 1, 0.32, 1] },
            }}
            className={`absolute z-30 min-w-[175px] rounded-md p-1 bg-light-surface-container-lowest dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant shadow-xl ${alignClass} ${directionClass}`}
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
                  className={`flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-sm cursor-pointer font-body text-body-sm transition-colors duration-100 ${
                    isSelected
                      ? "bg-light-primary/10 text-light-primary dark:bg-dark-primary/15 dark:text-dark-primary font-medium"
                      : "text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container"
                  }`}
                >
                  <span className="inline-flex items-center gap-gutter-xs truncate">
                    {opt.dotClass && (
                      <span
                        className={`w-2 h-2 rounded-full shrink-0 ${opt.dotClass}`}
                        aria-hidden="true"
                      />
                    )}
                    <span className="truncate">{opt.label}</span>
                  </span>
                  {isSelected && (
                    <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  )}
                </li>
              );
            })}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}
