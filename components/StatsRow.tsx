import { CheckCircle2, Clock, FolderKanban, UserPlus } from "lucide-react";
import type { Hackathon } from "@/types/hackathon";

interface StatsRowProps {
  hackathons: Hackathon[];
}

export function StatsRow({ hackathons }: StatsRowProps) {
  const total = hackathons.length;
  const registered = hackathons.filter((h) => h.registered).length;
  const needToRegister = total - registered;
  const needTeammates = hackathons.filter(
    (h) => h.teamSizeLimit !== null && h.members.length < h.teamSizeLimit
  ).length;

  const stats = [
    {
      label: "Total",
      value: total,
      icon: FolderKanban,
    },
    {
      label: "Registered",
      value: registered,
      icon: CheckCircle2,
    },
    {
      label: "Need to register",
      value: needToRegister,
      icon: Clock,
    },
    {
      label: "Need teammates",
      value: needTeammates,
      icon: UserPlus,
    },
  ];

  return (
    <section aria-label="Summary metrics">
      <div className="rounded-lg bg-surface border border-border grid grid-cols-2 lg:grid-cols-4 overflow-hidden">
        {stats.map((stat, idx) => {
          const Icon = stat.icon;
          const borderClasses = [
            idx % 2 === 1 ? "border-l border-border" : "",
            idx >= 2 ? "border-t border-border lg:border-t-0" : "",
            idx > 0 ? "lg:border-l lg:border-border" : "",
          ]
            .filter(Boolean)
            .join(" ");

          return (
            <div
              key={stat.label}
              className={`p-4 sm:p-5 flex flex-col justify-between gap-2 ${borderClasses}`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-sans text-[13px] text-ink-muted">
                  {stat.label}
                </span>
                <Icon
                  className="w-4 h-4 text-ink-faint shrink-0"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
              </div>
              <p className="font-display text-[28px] sm:text-[32px] leading-none font-medium tracking-[-0.03em] tabular-nums text-ink">
                {stat.value}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
