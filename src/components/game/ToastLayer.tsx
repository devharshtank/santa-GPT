"use client";

import { AnimatePresence, motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { useGame } from "@/store/game";
import { Sprite } from "./Sprite";
import { ICONS } from "@/lib/pixel/sprites";

const ICON = { xp: ICONS.star, level: ICONS.star, badge: ICONS.trophy, santa: ICONS.heart, error: ICONS.lock } as const;

export function ToastLayer() {
  const toasts = useGame((s) => s.toasts);
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-3 z-[70] flex flex-col items-center gap-2 px-3" role="status" aria-live="polite">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            initial={{ y: 24, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className={cn("px-panel flex max-w-md items-center gap-3 px-4 py-2", t.tone === "badge" || t.tone === "level" ? "px-panel-dark" : "")}
          >
            <Sprite sprite={ICON[t.tone]} scale={3} />
            <span className="text-sm font-bold">{t.text}</span>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
