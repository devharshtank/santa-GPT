"use client";
import { Share2 } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { PixelButton } from "@/components/game/PixelButton";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { drawSprite, wrap } from "@/lib/pixel/canvas";
import { santa, sparkle } from "@/lib/pixel/sprites";
import type { GiftIdea } from "@/lib/schemas";
import { inr } from "@/lib/utils";
import { CardActions } from "./CardActions";

const W = 720;
const H = 900; // 4:5, a good fit for social feeds
const MAX_ITEMS = 5;

function render(canvas: HTMLCanvasElement, gifts: GiftIdea[], headline: string, showPrices: boolean) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.imageSmoothingEnabled = false;
  ["#0b1d3a", "#12284d", "#1b3a6b", "#2a5a95"].forEach((c, i) => {
    ctx.fillStyle = c;
    ctx.fillRect(0, i * 80, W, 80);
  });
  ctx.fillStyle = "#f8fbff";
  for (let i = 0; i < 60; i++) ctx.fillRect((i * 97) % W, (i * 53) % 300, i % 6 ? 4 : 8, i % 6 ? 4 : 8);
  ctx.fillStyle = "#f8fbff";
  ctx.fillRect(0, 300, W, H - 300);
  drawSprite(ctx, santa, 40, 70, 8, 0);
  drawSprite(ctx, sparkle, 170, 80, 6, 1);
  drawSprite(ctx, sparkle, W - 70, 60, 5, 0);
  // title
  ctx.textBaseline = "top";
  ctx.textAlign = "left";
  ctx.fillStyle = "#1b1f2e";
  ctx.font = "26px 'Press Start 2P', monospace";
  ctx.fillText("MY GIFT PICKS", 222, 92);
  ctx.fillStyle = "#ffd23f";
  ctx.fillText("MY GIFT PICKS", 220, 90);
  ctx.fillStyle = "#f8fbff";
  ctx.font = "bold 26px system-ui, sans-serif";
  wrap(ctx, headline, W - 260, 2).forEach((l, i) => ctx.fillText(l, 222, 146 + i * 34));
  // panel
  const px = 32;
  const py = 270;
  const pw = W - 64;
  const ph = H - py - 80;
  ctx.fillStyle = "#1b1f2e";
  ctx.fillRect(px - 8, py - 8, pw + 16, ph + 16);
  ctx.fillStyle = "#fff1d6";
  ctx.fillRect(px, py, pw, ph);
  const rowH = Math.floor(ph / MAX_ITEMS);
  gifts.slice(0, MAX_ITEMS).forEach((g, i) => {
    const y = py + i * rowH;
    if (i) {
      ctx.fillStyle = "rgba(27,31,46,0.2)";
      ctx.fillRect(px + 20, y, pw - 40, 3);
    }
    ctx.fillStyle = "#c62828";
    ctx.font = "22px 'Press Start 2P', monospace";
    ctx.fillText(String(i + 1), px + 22, y + 26);
    ctx.fillStyle = "#1b1f2e";
    ctx.font = "bold 30px system-ui, sans-serif";
    const lines = wrap(ctx, g.giftName, pw - 130, 2);
    lines.forEach((l, j) => ctx.fillText(l, px + 80, y + 14 + j * 36));
    if (showPrices) {
      ctx.fillStyle = "#1f6f3a";
      ctx.font = "bold 24px system-ui, sans-serif";
      ctx.fillText(`about ${inr(g.estimatedPriceMin)} – ${inr(g.estimatedPriceMax)}`, px + 80, y + 18 + lines.length * 36);
    }
  });
  ctx.fillStyle = "#1b1f2e";
  ctx.font = "22px 'Press Start 2P', monospace";
  ctx.fillText("SANTA GPT", px, H - 52);
  ctx.fillStyle = "#c62828";
  ctx.font = "12px 'Press Start 2P', monospace";
  ctx.fillText("AI-GENERATED IDEAS, PRICES ARE ESTIMATES", px + 250, H - 46);
}

/** Button and dialog that make one shareable image of the top gift picks. No recipient details are drawn. */
export function ResultsShare({ gifts, saved }: { gifts: GiftIdea[]; saved: GiftIdea[] }) {
  const [open, setOpen] = useState(false);
  const picks = useMemo(() => (saved.length ? saved : gifts).slice(0, MAX_ITEMS), [saved, gifts]);
  return (
    <>
      <PixelButton tone="ice" size="sm" onClick={() => setOpen(true)} disabled={!picks.length}>
        <Share2 size={14} strokeWidth={3} /> Share results
      </PixelButton>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          {open && <ResultsBody picks={picks} fromSaved={saved.length > 0} />}
        </DialogContent>
      </Dialog>
    </>
  );
}

function ResultsBody({ picks, fromSaved }: { picks: GiftIdea[]; fromSaved: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [headline, setHeadline] = useState("Ideas from Santa's AI workshop");
  const [prices, setPrices] = useState(true);
  useEffect(() => {
    const c = canvas.current;
    if (!c) return;
    let cancelled = false;
    void document.fonts?.load("20px 'Press Start 2P'").finally(() => {
      if (!cancelled) render(c, picks, headline, prices);
    });
    return () => {
      cancelled = true;
    };
  }, [picks, headline, prices]);
  const text = `My gift picks from Santa GPT: ${picks.map((g) => g.giftName).join(", ")}.`;
  return (
    <div className="flex flex-col gap-3">
      <DialogTitle className="font-pixel pr-10 text-sm">SHARE YOUR RESULTS</DialogTitle>
      <DialogDescription className="text-sm">
        {fromSaved ? "Using the gifts in your backpack." : "Using your first gift ideas. Save gifts to your backpack to choose which ones appear."} The image has no recipient details.
      </DialogDescription>
      <canvas ref={canvas} width={W} height={H} className="pixelated mx-auto w-full max-w-xs border-4 border-ink" role="img" aria-label={`Results image listing ${picks.length} gift ideas`} />
      <label>
        <span className="px-label">HEADLINE</span>
        <input className="px-input" value={headline} maxLength={70} onChange={(e) => setHeadline(e.target.value)} />
      </label>
      <label className="inline-flex items-center gap-2 text-sm font-semibold">
        <input type="checkbox" className="h-5 w-5 accent-forest" checked={prices} onChange={(e) => setPrices(e.target.checked)} />
        Show estimated prices
      </label>
      <CardActions canvas={canvas} filename="santa-gpt-my-gift-picks.png" shareTitle="My Santa GPT gift picks" shareText={text} />
    </div>
  );
}
