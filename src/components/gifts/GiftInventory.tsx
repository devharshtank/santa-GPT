"use client";

import { Trash2 } from "lucide-react";
import { useState } from "react";
import { PixelButton } from "@/components/game/PixelButton";
import { Sprite } from "@/components/game/Sprite";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { GIFT_PALETTES, ICONS, giftBox } from "@/lib/pixel/sprites";
import { inr } from "@/lib/utils";
import { useGame } from "@/store/game";

export function GiftInventory({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const { saved, removeSaved } = useGame();
  const [compare, setCompare] = useState<string[]>([]);
  const picked = saved.filter((g) => compare.includes(g.id));
  const totalMin = saved.reduce((s, g) => s + g.estimatedPriceMin, 0);
  const totalMax = saved.reduce((s, g) => s + g.estimatedPriceMax, 0);

  const toggleCompare = (id: string) =>
    setCompare((c) => (c.includes(id) ? c.filter((x) => x !== id) : c.length >= 3 ? [...c.slice(1), id] : [...c, id]));

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl">
        <div className="flex items-center gap-3 pr-10">
          <Sprite sprite={ICONS.bag} scale={4} />
          <div>
            <DialogTitle className="font-pixel text-sm">GIFT BACKPACK</DialogTitle>
            <DialogDescription className="text-sm">Saved on this device. Pick up to 3 gifts to compare.</DialogDescription>
          </div>
        </div>

        {saved.length === 0 ? (
          <p className="mt-6 text-center font-semibold">Your backpack is empty. Open a gift and tap &quot;Save to backpack&quot;.</p>
        ) : (
          <>
            <div className="px-panel px-panel-night mt-4 flex flex-wrap items-center justify-between gap-2 px-3 py-2">
              <span className="font-pixel text-[0.55rem]">{saved.length} ITEMS</span>
              <span className="font-bold text-gold">
                Estimated total: {inr(totalMin)} – {inr(totalMax)}
              </span>
            </div>

            <ul className="mt-4 grid gap-3 sm:grid-cols-2">
              {saved.map((g, i) => (
                <li key={g.id} className="flex gap-3 border-4 border-ink bg-snow p-3">
                  <Sprite sprite={giftBox} frame={1} scale={3} palette={GIFT_PALETTES[i % GIFT_PALETTES.length]} />
                  <div className="flex min-w-0 flex-1 flex-col gap-1">
                    <p className="font-bold leading-tight">{g.giftName}</p>
                    <p className="text-sm font-bold text-forest-dark">
                      {inr(g.estimatedPriceMin)} – {inr(g.estimatedPriceMax)} <span className="text-xs font-normal text-ink/60">est.</span>
                    </p>
                    <div className="mt-1 flex flex-wrap gap-2">
                      <label className="inline-flex cursor-pointer items-center gap-1 text-sm font-semibold">
                        <input type="checkbox" className="h-5 w-5 accent-forest" checked={compare.includes(g.id)} onChange={() => toggleCompare(g.id)} />
                        Compare
                      </label>
                      <button
                        type="button"
                        className="ml-auto inline-flex items-center gap-1 border-2 border-ink bg-white px-2 py-1 text-xs font-bold text-christmas"
                        onClick={() => {
                          removeSaved(g.id);
                          setCompare((c) => c.filter((x) => x !== g.id));
                        }}
                        aria-label={`Remove ${g.giftName} from backpack`}
                      >
                        <Trash2 size={14} /> Remove
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>

            {picked.length >= 2 && (
              <div className="mt-6 overflow-x-auto">
                <h3 className="font-pixel mb-2 text-[0.6rem]">COMPARE</h3>
                <table className="w-full min-w-[520px] border-4 border-ink bg-white text-left text-sm">
                  <thead>
                    <tr className="bg-forest text-white">
                      <th className="p-2" scope="col">
                        <span className="sr-only">Field</span>
                      </th>
                      {picked.map((g) => (
                        <th key={g.id} scope="col" className="p-2 font-bold">
                          {g.giftName}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {(
                      [
                        ["Estimate", (g) => `${inr(g.estimatedPriceMin)} – ${inr(g.estimatedPriceMax)}`],
                        ["Type", (g) => g.giftType],
                        ["Category", (g) => g.category],
                        ["Why", (g) => g.whyThisGift],
                        ["Personal touch", (g) => g.personalizationIdea],
                      ] as [string, (g: (typeof picked)[number]) => string][]
                    ).map(([label, fn]) => (
                      <tr key={label} className="border-t-2 border-ink/20 align-top">
                        <th scope="row" className="p-2 font-bold">
                          {label}
                        </th>
                        {picked.map((g) => (
                          <td key={g.id} className="p-2">
                            {fn(g)}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            {picked.length === 1 && <p className="mt-4 text-sm">Pick one more gift to compare.</p>}
          </>
        )}
        <div className="mt-6 flex justify-end">
          <PixelButton tone="green" size="sm" onClick={() => onOpenChange(false)}>
            Close
          </PixelButton>
        </div>
      </DialogContent>
    </Dialog>
  );
}
