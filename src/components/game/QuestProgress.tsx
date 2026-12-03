"use client";

import { QUESTS, type Phase } from "@/lib/game/catalog";
import { cn } from "@/lib/utils";

export function QuestProgress({ phase, className }: { phase: Phase; className?: string }) {
  const current = QUESTS.findIndex((q) => q.phase === phase);
  if (current < 0) return null;
  return (
    <div className={cn("flex min-w-0 flex-col gap-1", className)} role="progressbar" aria-valuemin={1} aria-valuemax={5} aria-valuenow={current + 1} aria-label={`Quest ${current + 1} of 5: ${QUESTS[current].title}`}>
      <span className="font-pixel truncate text-[0.5rem] text-gold">
        QUEST {current + 1}/5 <span className="hidden text-cream sm:inline">{QUESTS[current].title}</span>
      </span>
      <div className="flex gap-1">
        {QUESTS.map((q, i) => (
          <i
            key={q.n}
            className={cn("block h-3 flex-1 border-2 border-ink", i < current ? "bg-forest-light" : i === current ? "bg-gold" : "bg-night")}
          />
        ))}
      </div>
    </div>
  );
}
