interface TopDeadlineBannerProps {
  text: string;
  hasUpcoming: boolean;
}

export function TopDeadlineBanner({ text, hasUpcoming }: TopDeadlineBannerProps) {
  return (
    <div className="bg-[var(--banner-bg)] text-[var(--banner-ink)] border-b border-white/10 px-4 sm:px-6 py-2">
      <div className="max-w-6xl mx-auto flex items-center justify-center gap-2.5 text-center">
        <span className="font-mono text-[10px] uppercase tracking-[0.06em] px-1.5 py-0.5 rounded-sm border border-white/20 text-white/80 shrink-0">
          {hasUpcoming ? "Next" : "Clear"}
        </span>
        <p className="font-sans text-[12px] sm:text-[13px] leading-snug text-[var(--banner-ink)]">
          {text}
        </p>
      </div>
    </div>
  );
}
