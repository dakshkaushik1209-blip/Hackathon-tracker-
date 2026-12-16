"use client";

import { BellRing } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";

interface TopDeadlineBannerProps {
  text: string;
}

export function TopDeadlineBanner({ text }: TopDeadlineBannerProps) {
  return (
    <div className="bg-light-primary-container text-light-on-primary-container dark:bg-dark-primary-container dark:text-dark-on-primary-container px-gutter-md sm:px-gutter-xl py-gutter-sm overflow-hidden">
      <div className="max-w-7xl mx-auto flex items-center justify-center gap-gutter-sm text-center">
        <BellRing className="w-4 h-4 shrink-0" aria-hidden="true" />
        <AnimatePresence mode="wait" initial={false}>
          <motion.p
            key={text}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.18, ease: [0.23, 1, 0.32, 1] }}
            className="font-label text-label-lg text-balance"
          >
            {text}
          </motion.p>
        </AnimatePresence>
      </div>
    </div>
  );
}
