"use client";

import { Sprite } from "@/components/game/Sprite";
import { santa } from "@/lib/pixel/sprites";
import { cn } from "@/lib/utils";

/** Animated Santa (2-frame sprite sheet) with an idle bob. */
export function SantaCharacter({ scale = 1, className, bubble }: { scale?: number; className?: string; bubble?: boolean }) {
  return (
    <div className={cn("relative", className)}>
      {bubble && (
        <div className="anim-hoho font-pixel absolute left-full top-0 ml-1 whitespace-nowrap border-2 border-ink bg-snow px-1 py-0.5 text-[5px] text-christmas" aria-hidden>
          HO HO HO!
        </div>
      )}
      <div className="anim-bob">
        <Sprite sprite={santa} scale={scale} animate duration={1.6} label="Santa Claus" />
      </div>
    </div>
  );
}
