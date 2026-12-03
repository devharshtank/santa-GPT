"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { drawSprite, wrap } from "@/lib/pixel/canvas";
import { GIFT_PALETTES, giftBox, santa, sparkle } from "@/lib/pixel/sprites";
import type { GiftIdea } from "@/lib/schemas";
import { inr } from "@/lib/utils";
import { CardActions, slug } from "./CardActions";

const W = 600;
const H = 800;

/** Removes the recipient's name so shared cards stay anonymous by default. */
export function anonymize(text: string, name: string) {
  let out = text;
  const n = name.trim();
  if (n.length >= 2) {
    const esc = n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    out = out.replace(new RegExp(`\\b${esc}'s\\b`, "gi"), "their").replace(new RegExp(`\\b${esc}\\b`, "gi"), "them");
  }
  const first = out.split(/(?<=[.!?])\s+/)[0] ?? out;
  return first.length > 180 ? `${first.slice(0, 177)}…` : first;
}

function render(canvas: HTMLCanvasElement, gift: GiftIdea, reason: string) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.imageSmoothingEnabled = false;
  // night sky bands
  const bands = ["#0b1d3a", "#12284d", "#1b3a6b", "#2a5a95"];
  bands.forEach((c, i) => {
    ctx.fillStyle = c;
    ctx.fillRect(0, i * 80, W, 80);
  });
  ctx.fillStyle = "#f8fbff";
  for (let i = 0; i < 70; i++) ctx.fillRect((i * 97) % W, (i * 53) % 320, i % 6 ? 4 : 8, i % 6 ? 4 : 8);
  // snow ground
  ctx.fillStyle = "#f8fbff";
  ctx.fillRect(0, 320, W, H - 320);
  ctx.fillStyle = "#c9dcef";
  for (let i = 0; i < 90; i++) ctx.fillRect((i * 61) % W, 330 + ((i * 37) % (H - 340)), 8, 4);

  drawSprite(ctx, santa, 60, 160, 8, 0);
  drawSprite(ctx, giftBox, 380, 192, 10, 1, GIFT_PALETTES[0]);
  drawSprite(ctx, sparkle, 470, 120, 6, 1);
  drawSprite(ctx, sparkle, 330, 150, 4, 0);

  // panel
  const px = 32;
  const py = 352;
  const pw = W - 64;
  const ph = 400;
  ctx.fillStyle = "#1b1f2e";
  ctx.fillRect(px - 8, py - 8, pw + 16, ph + 16);
  ctx.fillStyle = "#fff1d6";
  ctx.fillRect(px, py, pw, ph);
  ctx.fillStyle = "#c62828";
  ctx.fillRect(px, py, pw, 56);

  ctx.textBaseline = "top";
  ctx.fillStyle = "#ffd23f";
  ctx.font = "20px 'Press Start 2P', monospace";
  ctx.fillText("A GIFT IDEA", px + 20, py + 18);

  ctx.fillStyle = "#1b1f2e";
  ctx.font = "bold 34px system-ui, sans-serif";
  const nameLines = wrap(ctx, gift.giftName, pw - 40, 3);
  nameLines.forEach((l, i) => ctx.fillText(l, px + 20, py + 80 + i * 42));
  let y = py + 90 + nameLines.length * 42;

  ctx.fillStyle = "#1f6f3a";
  ctx.font = "bold 28px system-ui, sans-serif";
  ctx.fillText(`${inr(gift.estimatedPriceMin)} – ${inr(gift.estimatedPriceMax)}`, px + 20, y);
  ctx.fillStyle = "#5c6578";
  ctx.font = "18px system-ui, sans-serif";
  ctx.fillText("estimated price", px + 20, y + 34);
  y += 72;

  ctx.fillStyle = "#1b1f2e";
  ctx.font = "24px system-ui, sans-serif";
  wrap(ctx, reason, pw - 40, Math.max(1, Math.floor((py + ph - 20 - y) / 32))).forEach((l, i) => ctx.fillText(l, px + 20, y + i * 32));

  ctx.fillStyle = "#1b1f2e";
  ctx.font = "22px 'Press Start 2P', monospace";
  ctx.fillText("SANTA GPT", px, H - 36);
  ctx.fillStyle = "#c62828";
  ctx.font = "12px 'Press Start 2P', monospace";
  ctx.fillText("SANTA'S AI GIFT QUEST", px + 200, H - 30);
}

/** Shareable pixel-art card. Contains gift name, estimate, a short reason and branding only. */
export function GiftCard({ gift, recipientName }: { gift: GiftIdea; recipientName: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const initial = useMemo(() => anonymize(gift.whyThisGift, recipientName), [gift, recipientName]);
  const [reason, setReason] = useState(initial);

  useEffect(() => setReason(initial), [initial]);

  useEffect(() => {
    const c = canvas.current;
    if (!c) return;
    let cancelled = false;
    void document.fonts?.load("20px 'Press Start 2P'").finally(() => {
      if (!cancelled) render(c, gift, reason);
    });
    return () => {
      cancelled = true;
    };
  }, [gift, reason]);

  const filename = `santa-gpt-${slug(gift.giftName)}.png`;
  const text = `Gift idea: ${gift.giftName} (about ${inr(gift.estimatedPriceMin)}–${inr(gift.estimatedPriceMax)}). Found with Santa GPT.`;
  return (
    <div className="flex flex-col gap-3">
      <canvas ref={canvas} width={W} height={H} className="pixelated mx-auto w-full max-w-xs border-4 border-ink" role="img" aria-label={`Share card for ${gift.giftName}`} />
      <label>
        <span className="px-label">MESSAGE ON THE CARD</span>
        <textarea className="px-input min-h-20 text-sm" maxLength={220} value={reason} onChange={(e) => setReason(e.target.value)} />
      </label>
      <p className="text-xs text-ink/70">The card shows the gift, the estimate and this message only. Recipient details are left out.</p>
      <CardActions canvas={canvas} filename={filename} shareTitle="Santa GPT gift idea" shareText={text} />
    </div>
  );
}
