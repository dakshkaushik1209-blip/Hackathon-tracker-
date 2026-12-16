"use client";

import { Moon, Plus, Sun, Terminal } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useTheme } from "@/components/ThemeProvider";

interface HeaderProps {
  onAddClick: () => void;
}

export function Header({ onAddClick }: HeaderProps) {
  const { theme, mounted, toggleTheme } = useTheme();
  const isDark = mounted && theme === "dark";

  return (
    <>
      <header className="sticky top-0 z-20 bg-light-surface-container-lowest/95 dark:bg-dark-surface-container-low/95 backdrop-blur-md border-b border-light-outline-variant dark:border-dark-outline-variant">
        <div className="max-w-7xl mx-auto px-gutter-md sm:px-gutter-xl py-gutter-md flex items-center justify-between gap-gutter-sm">
          <div className="flex items-center gap-gutter-sm sm:gap-gutter-md min-w-0">
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary flex items-center justify-center shrink-0 shadow-sm">
              <Terminal
                className="w-[18px] h-[18px] sm:w-5 sm:h-5"
                aria-hidden="true"
              />
            </div>
            <div className="min-w-0">
              <h1 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface truncate">
                Hackathon Tracker
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-gutter-xs sm:gap-gutter-sm shrink-0">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={
                isDark ? "Switch to light mode" : "Switch to dark mode"
              }
              title={isDark ? "Switch to light mode" : "Switch to dark mode"}
              className="pressable inline-flex items-center justify-center w-9 h-9 rounded bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high"
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={isDark ? "sun" : "moon"}
                  initial={{ opacity: 0, rotate: -35, scale: 0.85 }}
                  animate={{ opacity: 1, rotate: 0, scale: 1 }}
                  exit={{ opacity: 0, rotate: 35, scale: 0.85 }}
                  transition={{ duration: 0.16, ease: [0.23, 1, 0.32, 1] }}
                  className="inline-flex"
                >
                  {isDark ? (
                    <Sun className="w-5 h-5" aria-hidden="true" />
                  ) : (
                    <Moon className="w-5 h-5" aria-hidden="true" />
                  )}
                </motion.span>
              </AnimatePresence>
            </button>

            <button
              type="button"
              onClick={onAddClick}
              className="pressable hidden sm:inline-flex items-center justify-center gap-gutter-xs px-gutter-lg py-gutter-sm rounded bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary hover:opacity-90 shadow-sm"
            >
              <Plus className="w-[18px] h-[18px]" aria-hidden="true" />
              <span className="font-label text-label-lg">Add Hackathon</span>
            </button>
          </div>
        </div>
      </header>

      <button
        type="button"
        onClick={onAddClick}
        aria-label="Add Hackathon"
        className="pressable sm:hidden fixed bottom-gutter-xl right-gutter-xl z-30 inline-flex items-center gap-gutter-xs px-gutter-lg py-gutter-md rounded-full bg-light-primary text-light-on-primary dark:bg-dark-primary dark:text-dark-on-primary shadow-lg hover:opacity-95"
      >
        <Plus className="w-5 h-5" aria-hidden="true" />
        <span className="font-label text-label-lg">Add Hackathon</span>
      </button>
    </>
  );
}
