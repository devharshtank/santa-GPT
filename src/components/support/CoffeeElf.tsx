"use client";

import { ElfCharacter } from "@/components/village/ElfCharacter";
import { Sprite } from "@/components/game/Sprite";
import { PixelButton } from "@/components/game/PixelButton";
import { cup } from "@/lib/pixel/sprites";

const COFFEE_URL = process.env.NEXT_PUBLIC_BUYMEACOFFEE_URL;
const COFFEE_PALETTE = { G: "#7a4a2a", g: "#9a6339", D: "#4e2e19", R: "#ffd23f" };

/** Optional support NPC. Never gates features and never grants rewards. */
export function CoffeeElf() {
  return (
    <aside className="px-panel mx-auto flex max-w-2xl items-center gap-4 p-3 sm:p-4" aria-label="Optional support">
      <div className="flex flex-none items-end gap-1">
        <ElfCharacter scale={4} palette={COFFEE_PALETTE} label="The Coffee Elf" />
        <Sprite sprite={cup} scale={3} />
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-3">
        <p className="text-sm font-semibold sm:text-base">
          <span className="font-pixel mb-1 block text-[0.55rem] text-forest-dark">THE COFFEE ELF</span>
          Did Santa help you find the perfect gift? The Coffee Elf would love a little support!
        </p>
        {COFFEE_URL ? (
          <PixelButton asChild tone="gold" size="sm" className="self-start">
            <a href={COFFEE_URL} target="_blank" rel="noopener noreferrer">
              Buy me a coffee
            </a>
          </PixelButton>
        ) : (
          <p className="text-xs text-ink/70">Support link is not configured yet.</p>
        )}
        <p className="text-xs text-ink/70">Totally optional. It never unlocks anything in the game.</p>
      </div>
    </aside>
  );
}
