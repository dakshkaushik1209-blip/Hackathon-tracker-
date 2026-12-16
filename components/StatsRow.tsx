"use client";

import { CheckCircle2, Clock, Trophy, UserPlus } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import type { Hackathon } from "@/types/hackathon";

interface StatsRowProps {
  hackathons: Hackathon[];
}

export function StatsRow({ hackathons }: StatsRowProps) {
  const total = hackathons.length;
  const registered = hackathons.filter((h) => h.registered).length;
  const needToRegister = total - registered;
  const needTeammates = hackathons.filter(
    (h) =>
      h.category !== "solo" &&
      h.teamSizeLimit !== null &&
      h.members.length < h.teamSizeLimit
  ).length;

  const stats = [
    {
      label: "Total",
      value: total,
      icon: Trophy,
      iconWrapClass:
        "bg-light-primary/10 text-light-primary dark:bg-dark-primary/15 dark:text-dark-primary",
    },
    {
      label: "Registered",
      value: registered,
      icon: CheckCircle2,
      iconWrapClass:
        "bg-light-cat-team-container/70 text-light-cat-team dark:bg-dark-cat-team-container/70 dark:text-dark-cat-team",
    },
    {
      label: "Need to register",
      value: needToRegister,
      icon: Clock,
      iconWrapClass:
        "bg-light-error-container/80 text-light-error dark:bg-dark-error-container/70 dark:text-dark-error",
    },
    {
      label: "Need teammates",
      value: needTeammates,
      icon: UserPlus,
      iconWrapClass:
        "bg-light-cat-duo-container/80 text-light-cat-duo dark:bg-dark-cat-duo-container/70 dark:text-dark-cat-duo",
    },
  ];

  return (
    <section
      aria-label="Hackathon summary stats"
      className="grid grid-cols-2 lg:grid-cols-4 gap-gutter-md sm:gap-gutter-lg items-stretch"
    >
      {stats.map((stat, idx) => {
        const Icon = stat.icon;
        return (
          <motion.article
            key={stat.label}
            initial={{ opacity: 0, y: 8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{
              duration: 0.24,
              delay: idx * 0.04,
              ease: [0.23, 1, 0.32, 1],
            }}
            className="card-interactive h-full rounded-card bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg flex flex-col justify-between gap-gutter-sm"
          >
            <header className="flex items-center justify-between gap-gutter-sm">
              <h2 className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {stat.label}
              </h2>
              <span
                className={`w-7 h-7 rounded-md inline-flex items-center justify-center shrink-0 ${stat.iconWrapClass}`}
              >
                <Icon className="w-4 h-4" aria-hidden="true" />
              </span>
            </header>
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.p
                key={stat.value}
                initial={{ opacity: 0.5, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.18, ease: [0.23, 1, 0.32, 1] }}
                className="font-headline text-headline-lg-mobile sm:text-headline-lg tabular-nums text-light-on-surface dark:text-dark-on-surface"
              >
                {stat.value}
              </motion.p>
            </AnimatePresence>
          </motion.article>
        );
      })}
    </section>
  );
}
