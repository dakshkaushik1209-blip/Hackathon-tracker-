"use client";

import { Moon, Plus, Sun } from "lucide-react";
import { BrandMark } from "@/components/BrandMark";
import { useTheme } from "@/components/ThemeProvider";

interface HeaderProps {
  onAddClick: () => void;
}

export function Header({ onAddClick }: HeaderProps) {
  const { theme, mounted, toggleTheme } = useTheme();
  const isDark = mounted && theme === "dark";

  return (
    <>
      <header className="sticky top-0 z-20 bg-bg border-b border-border">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <BrandMark />
            <div className="min-w-0">
              <h1 className="font-display text-[19px] sm:text-[21px] font-medium tracking-[-0.02em] text-ink truncate">
                Hackathon Tracker
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={
                isDark ? "Switch to light mode" : "Switch to dark mode"
              }
              title={isDark ? "Switch to light mode" : "Switch to dark mode"}
              className="ui-press inline-flex items-center justify-center min-h-[44px] min-w-[44px] sm:min-h-0 sm:min-w-0 sm:w-9 sm:h-9 rounded-md bg-surface text-ink-muted border border-border hover:bg-surface-subtle hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
            >
              {isDark ? (
                <Sun className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
              ) : (
                <Moon className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              onClick={onAddClick}
              className="ui-press hidden sm:inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-md bg-ink text-bg hover:opacity-90 font-sans text-[13px] font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
            >
              <Plus className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
              <span>Add hackathon</span>
            </button>
          </div>
        </div>
      </header>

      <div className="sm:hidden fixed bottom-4 right-4 z-30">
        <button
          type="button"
          onClick={onAddClick}
          className="ui-press inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2.5 rounded-md bg-ink text-bg shadow-md hover:opacity-95 font-sans text-[13px] font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          <Plus className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
          <span>Add hackathon</span>
        </button>
      </div>
    </>
  );
}
