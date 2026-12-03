"use client";

import { Sprite } from "@/components/game/Sprite";
import { elf } from "@/lib/pixel/sprites";
import { cn } from "@/lib/utils";

export function ElfCharacter({
  scale = 1,
  className,
  palette,
  label = "Christmas elf",
}: {
  scale?: number;
  className?: string;
  palette?: Record<string, string>;
  label?: string;
}) {
  return (
    <div className={cn("anim-bob", className)}>
      <Sprite sprite={elf} scale={scale} animate duration={1.1} palette={palette} label={label} />
    </div>
  );
}
