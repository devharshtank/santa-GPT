"use client";

import { motion } from "framer-motion";
import { Sprite } from "@/components/game/Sprite";
import { GIFT_PALETTES, giftBox } from "@/lib/pixel/sprites";
import { cn } from "@/lib/utils";

export function GiftBox({
  index,
  opened,
  title,
  onClick,
}: {
  index: number;
  opened: boolean;
  title: string;
  onClick: () => void;
}) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: Math.min(index, 10) * 0.05, duration: 0.25 }}
      className={cn(
        "group flex flex-col items-center gap-2 border-4 border-ink p-3 shadow-[0_4px_0_0_#1b1f2e] transition-transform active:translate-y-1 active:shadow-none",
        opened ? "bg-cream" : "bg-night-light hover:bg-night",
      )}
      aria-label={opened ? `Opened gift: ${title}. View details` : `Wrapped gift ${index + 1}. Open it`}
    >
      <span className={cn(!opened && "anim-wiggle")} style={{ animationDelay: `${(index % 4) * 0.2}s` }}>
        <Sprite sprite={giftBox} frame={opened ? 1 : 0} scale={6} palette={GIFT_PALETTES[index % GIFT_PALETTES.length]} />
      </span>
      <span className={cn("line-clamp-2 min-h-[2.5rem] text-center text-xs font-bold leading-tight sm:text-sm", opened ? "text-ink" : "font-pixel !text-[0.5rem] text-gold")}>
        {opened ? title : `GIFT #${index + 1}`}
      </span>
    </motion.button>
  );
}
