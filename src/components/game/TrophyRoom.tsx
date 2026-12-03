"use client";

import { Sprite } from "@/components/game/Sprite";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { ACHIEVEMENTS, DECORATIONS, levelOf } from "@/lib/game/achievements";
import { ICONS } from "@/lib/pixel/sprites";
import { cn } from "@/lib/utils";
import { useGame } from "@/store/game";

export function TrophyRoom({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const { achievements, xp, streak, stats, saved } = useGame();
  const level = levelOf(xp);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <div className="flex items-center gap-3 pr-10">
          <Sprite sprite={ICONS.trophy} scale={4} />
          <div>
            <DialogTitle className="font-pixel text-sm">TROPHY ROOM</DialogTitle>
            <DialogDescription className="text-sm">Badges and village decorations are just for fun.</DialogDescription>
          </div>
        </div>

        <dl className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {[
            ["Level", level],
            ["Streak", `${streak} day${streak === 1 ? "" : "s"}`],
            ["Gifts opened", stats.opened],
            ["Saved", saved.length],
          ].map(([k, v]) => (
            <div key={k} className="border-4 border-ink bg-night p-2 text-center text-snow">
              <dt className="font-pixel text-[0.45rem] text-ice">{String(k).toUpperCase()}</dt>
              <dd className="font-pixel mt-1 text-xs text-gold">{v}</dd>
            </div>
          ))}
        </dl>

        <h3 className="font-pixel mb-2 mt-6 text-[0.6rem]">ACHIEVEMENTS</h3>
        <ul className="grid gap-2 sm:grid-cols-2">
          {ACHIEVEMENTS.map((a) => {
            const got = achievements.includes(a.id);
            return (
              <li key={a.id} className={cn("flex items-center gap-3 border-4 border-ink p-2", got ? "bg-gold" : "bg-snow opacity-70")}>
                <Sprite sprite={got ? ICONS.trophy : ICONS.lock} scale={3} />
                <div>
                  <p className="font-bold">{a.title}</p>
                  <p className="text-xs">{got ? "Unlocked!" : a.hint}</p>
                </div>
              </li>
            );
          })}
        </ul>

        <h3 className="font-pixel mb-2 mt-6 text-[0.6rem]">VILLAGE DECORATIONS</h3>
        <ul className="grid gap-2 sm:grid-cols-2">
          {DECORATIONS.map((d) => {
            const got = d.unlocked(level, achievements);
            return (
              <li key={d.id} className={cn("flex items-center gap-3 border-4 border-ink p-2", got ? "bg-forest-light text-white" : "bg-snow opacity-70")}>
                <Sprite sprite={got ? ICONS.star : ICONS.lock} scale={3} />
                <div>
                  <p className="font-bold">{d.title}</p>
                  <p className="text-xs">{got ? "Shown in Santa's village" : d.hint}</p>
                </div>
              </li>
            );
          })}
        </ul>
      </DialogContent>
    </Dialog>
  );
}
