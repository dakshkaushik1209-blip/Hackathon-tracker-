"use client";

import { RotateCcw, X } from "lucide-react";

export interface ToastItem {
  id: string;
  message: string;
  onUndo?: () => void;
}

interface ToastRegionProps {
  toasts: ToastItem[];
  onDismiss: (id: string) => void;
}

export function ToastRegion({ toasts, onDismiss }: ToastRegionProps) {
  if (toasts.length === 0) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-20 sm:bottom-5 right-4 sm:right-6 z-50 flex flex-col gap-2 max-w-[calc(100vw-32px)] sm:max-w-sm"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className="animate-toast-in flex items-center justify-between gap-3 rounded-lg bg-[var(--banner-bg)] text-[var(--banner-ink)] border border-white/10 px-3.5 py-2.5 shadow-lg"
        >
          <p className="font-sans text-[13px] leading-snug">{toast.message}</p>

          <div className="flex items-center gap-1.5 shrink-0">
            {toast.onUndo && (
              <button
                type="button"
                onClick={() => {
                  toast.onUndo?.();
                  onDismiss(toast.id);
                }}
                className="ui-press inline-flex items-center gap-1 rounded px-2 py-1 text-[12px] font-medium bg-white/10 hover:bg-white/20 text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.75} aria-hidden="true" />
                <span>Undo</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              aria-label="Dismiss notification"
              className="ui-press p-1 rounded text-white/60 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <X className="w-3.5 h-3.5" strokeWidth={1.75} aria-hidden="true" />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
