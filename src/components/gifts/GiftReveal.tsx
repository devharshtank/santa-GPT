"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ExternalLink, Heart, Mail, Search, Share2, Sparkles } from "lucide-react";
import { useState } from "react";
import { PixelButton } from "@/components/game/PixelButton";
import { Sprite } from "@/components/game/Sprite";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { GIFT_PALETTES, giftBox, sparkle } from "@/lib/pixel/sprites";
import type { GiftIdea } from "@/lib/schemas";
import { externalSearchLinks } from "@/lib/shopping";
import { inr } from "@/lib/utils";
import { GiftCard } from "./GiftCard";
import { SantaNote } from "./SantaNote";

export function GiftReveal({
  gift,
  index,
  open,
  onOpenChange,
  saved,
  onToggleSave,
  onMoreLikeThis,
  busy,
  recipientName,
}: {
  gift: GiftIdea | null;
  index: number;
  open: boolean;
  onOpenChange: (o: boolean) => void;
  saved: boolean;
  onToggleSave: () => void;
  onMoreLikeThis: () => void;
  busy: boolean;
  recipientName: string;
}) {
  const reduce = useReducedMotion();
  const [mode, setMode] = useState<"card" | "note" | null>(null);
  const sharing = mode !== null;
  if (!gift) return null;

  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        if (!o) setMode(null);
        onOpenChange(o);
      }}
    >
      <DialogContent>
        <AnimatePresence mode="wait">
          <motion.div
            key={gift.id + String(mode)}
            initial={reduce ? false : { scale: 0.6, opacity: 0, rotate: -6 }}
            animate={{ scale: 1, opacity: 1, rotate: 0 }}
            transition={{ type: "spring", stiffness: 320, damping: 18 }}
            className="flex flex-col gap-4"
          >
            <div className="flex items-center gap-4 pr-10">
              <div className="relative flex-none">
                <Sprite sprite={giftBox} frame={1} scale={5} palette={GIFT_PALETTES[index % GIFT_PALETTES.length]} />
                <Sprite sprite={sparkle} animate duration={0.8} scale={2} className="absolute -right-3 -top-2" />
              </div>
              <div className="min-w-0">
                <div className="mb-1 flex flex-wrap gap-1">
                  <span className="font-pixel border-2 border-ink bg-forest-light px-1.5 py-0.5 text-[0.45rem] uppercase text-white">{gift.category}</span>
                  <span className="font-pixel border-2 border-ink bg-ice px-1.5 py-0.5 text-[0.45rem] uppercase">{gift.giftType}</span>
                </div>
                <DialogTitle className="text-xl font-extrabold leading-tight sm:text-2xl">{gift.giftName}</DialogTitle>
                <p className="mt-1 text-lg font-extrabold text-forest-dark">
                  {inr(gift.estimatedPriceMin)} – {inr(gift.estimatedPriceMax)} <span className="text-xs font-semibold text-ink/60">AI estimate, not a live price</span>
                </p>
              </div>
            </div>

            {sharing ? (
              <>
                <DialogDescription className="sr-only">Create a shareable card or a printable note from Santa for this gift</DialogDescription>
                {mode === "note" ? <SantaNote gift={gift} recipientName={recipientName} /> : <GiftCard gift={gift} recipientName={recipientName} />}
                <PixelButton tone="cream" size="sm" onClick={() => setMode(null)} className="self-start">
                  ◀ Back to gift
                </PixelButton>
              </>
            ) : (
              <>
                <DialogDescription className="text-base leading-relaxed">{gift.whyThisGift}</DialogDescription>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="border-4 border-ink bg-snow p-3">
                    <p className="px-label text-forest-dark">MATCHES THEIR INTERESTS</p>
                    <p className="text-sm">{gift.recipientInterestMatch}</p>
                  </div>
                  <div className="border-4 border-ink bg-snow p-3">
                    <p className="px-label text-christmas">MAKE IT PERSONAL</p>
                    <p className="text-sm">{gift.personalizationIdea}</p>
                  </div>
                </div>
                <p className="text-sm">
                  <strong>Budget fit:</strong> {gift.budgetFit}
                </p>
                <p className="text-xs text-ink/70">{gift.estimatedPriceDisclaimer}</p>

                <div className="border-4 border-dashed border-ink/40 p-3">
                  <p className="px-label">FIND IT IN SHOPS</p>
                  <p className="mb-2 text-xs text-ink/70">No verified product listing is available, so these links run a search. Check prices and sellers yourself.</p>
                  <div className="flex flex-wrap gap-2">
                    {externalSearchLinks(gift.giftName).map((l) => (
                      <a key={l.url} href={l.url} target="_blank" rel="noopener noreferrer nofollow" className="inline-flex items-center gap-1 border-2 border-ink bg-white px-2 py-1 text-sm font-bold text-ice-dark underline-offset-2 hover:underline">
                        <Search size={14} /> {l.label} <ExternalLink size={12} />
                      </a>
                    ))}
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  <PixelButton tone={saved ? "cream" : "red"} size="sm" onClick={onToggleSave} aria-pressed={saved}>
                    <Heart size={14} strokeWidth={3} fill={saved ? "#c62828" : "none"} /> {saved ? "Saved" : "Save to backpack"}
                  </PixelButton>
                  <PixelButton tone="gold" size="sm" onClick={onMoreLikeThis} disabled={busy}>
                    <Sparkles size={14} strokeWidth={3} /> More like this
                  </PixelButton>
                  <PixelButton tone="ice" size="sm" onClick={() => setMode("card")}>
                    <Share2 size={14} strokeWidth={3} /> Share card
                  </PixelButton>
                  <PixelButton tone="green" size="sm" onClick={() => setMode("note")}>
                    <Mail size={14} strokeWidth={3} /> Santa note
                  </PixelButton>
                </div>
              </>
            )}
          </motion.div>
        </AnimatePresence>
      </DialogContent>
    </Dialog>
  );
}
