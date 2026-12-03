"use client";

import { levelOf, xpInLevel, XP_PER_LEVEL } from "@/lib/game/achievements";
import { ICONS, coin, santaFace } from "@/lib/pixel/sprites";
import { useGame } from "@/store/game";
import { PixelButton } from "./PixelButton";
import { QuestProgress } from "./QuestProgress";
import { Sprite } from "./Sprite";

export function GameHUD({ onInventory, onTrophies }: { onInventory: () => void; onTrophies: () => void }) {
  const { xp, coins, phase, sound, music, saved, toggleSound, toggleMusic } = useGame();
  const level = levelOf(xp);

  return (
    <header className="px-panel px-panel-night sticky top-0 z-40 mx-auto flex w-full max-w-6xl flex-wrap items-center gap-x-4 gap-y-2 !border-b-4 px-3 py-2">
      <div className="flex min-w-0 items-center gap-3">
        <div className="border-4 border-ink bg-ice p-1" aria-hidden>
          <Sprite sprite={santaFace} scale={2} />
        </div>
        <div className="flex w-28 flex-col gap-1 sm:w-36">
          <span className="font-pixel text-[0.55rem] text-gold">LV {level}</span>
          <div className="px-bar" role="progressbar" aria-label="Experience" aria-valuemin={0} aria-valuemax={XP_PER_LEVEL} aria-valuenow={xpInLevel(xp)}>
            <i style={{ width: `${xpInLevel(xp)}%` }} />
          </div>
          <span className="font-pixel text-[0.45rem] text-ice">{xp} XP</span>
        </div>
        <div className="flex items-center gap-2" aria-label={`${coins} gift coins`}>
          <Sprite sprite={coin} scale={3} animate duration={0.9} />
          <span className="font-pixel text-xs text-gold">{coins}</span>
        </div>
      </div>

      <QuestProgress phase={phase} className="order-last w-full flex-1 sm:order-none sm:w-auto sm:min-w-40" />

      <div className="ml-auto flex items-center gap-2">
        <PixelButton tone={sound ? "green" : "red"} size="icon" onClick={toggleSound} aria-pressed={sound} aria-label={sound ? "Turn sound effects off" : "Turn sound effects on"} title="Sound effects">
          <Sprite sprite={sound ? ICONS.speakerOn : ICONS.speakerOff} scale={3} />
        </PixelButton>
        <PixelButton tone={music ? "green" : "cream"} size="icon" onClick={toggleMusic} aria-pressed={music} aria-label={music ? "Turn music off" : "Turn music on"} title="Music">
          <Sprite sprite={ICONS.music} scale={3} />
        </PixelButton>
        <PixelButton tone="gold" size="icon" onClick={onInventory} aria-label={`Open backpack, ${saved.length} saved gifts`} title="Backpack" className="relative">
          <Sprite sprite={ICONS.bag} scale={3} />
          {saved.length > 0 && (
            <span className="font-pixel absolute -right-1 -top-2 border-2 border-ink bg-christmas px-1 text-[0.5rem] text-white">{saved.length}</span>
          )}
        </PixelButton>
        <PixelButton tone="ice" size="icon" onClick={onTrophies} aria-label="Open trophies" title="Trophies">
          <Sprite sprite={ICONS.trophy} scale={3} />
        </PixelButton>
      </div>
    </header>
  );
}
