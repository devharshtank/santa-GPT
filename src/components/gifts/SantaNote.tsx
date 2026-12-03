"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { drawSprite, wrap } from "@/lib/pixel/canvas";
import { santa, sparkle } from "@/lib/pixel/sprites";
import type { GiftIdea } from "@/lib/schemas";
import { CardActions, slug } from "./CardActions";

const W = 600;
const H = 800;

interface NoteFields {
  to: string;
  from: string;
  message: string;
  hint: string;
}

function render(canvas: HTMLCanvasElement, f: NoteFields) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.imageSmoothingEnabled = false;
  // frame: ink, red, then cream paper
  ctx.fillStyle = "#1b1f2e";
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = "#c62828";
  ctx.fillRect(8, 8, W - 16, H - 16);
  ctx.fillStyle = "#1b1f2e";
  ctx.fillRect(28, 28, W - 56, H - 56);
  ctx.fillStyle = "#fff1d6";
  ctx.fillRect(36, 36, W - 72, H - 72);
  // candy-stripe corners and a green strip on the red band
  ctx.fillStyle = "#f8fbff";
  for (let i = 0; i < 28; i++) {
    ctx.fillRect(8 + i * 20, 8, 10, 20);
    ctx.fillRect(8 + i * 20, H - 28, 10, 20);
  }
  // Santa
  const scale = 8;
  drawSprite(ctx, santa, Math.round((W - santa.w * scale) / 2), 70, scale, 0);
  drawSprite(ctx, sparkle, 90, 100, 6, 1);
  drawSprite(ctx, sparkle, W - 150, 130, 5, 0);
  drawSprite(ctx, sparkle, 130, 220, 4, 0);
  ctx.textBaseline = "top";
  ctx.textAlign = "center";
  ctx.fillStyle = "#c62828";
  ctx.font = "20px 'Press Start 2P', monospace";
  ctx.fillText("A NOTE FROM SANTA", W / 2, 70 + santa.h * scale + 24);
  ctx.textAlign = "left";
  let y = 70 + santa.h * scale + 80;
  const x = 80;
  const maxW = W - 160;
  if (f.to.trim()) {
    ctx.fillStyle = "#1b1f2e";
    ctx.font = "bold 34px system-ui, sans-serif";
    wrap(ctx, `Dear ${f.to.trim()},`, maxW, 1).forEach((l) => ctx.fillText(l, x, y));
    y += 56;
  }
  ctx.fillStyle = "#1b1f2e";
  ctx.font = "28px system-ui, sans-serif";
  const room = Math.max(2, Math.floor((H - 190 - y) / 38) - (f.hint ? 2 : 0));
  wrap(ctx, f.message, maxW, room).forEach((l, i) => ctx.fillText(l, x, y + i * 38));
  const bodyLines = wrap(ctx, f.message, maxW, room).length;
  y += bodyLines * 38 + 16;
  if (f.hint) {
    ctx.fillStyle = "#1f6f3a";
    ctx.font = "bold 26px system-ui, sans-serif";
    wrap(ctx, f.hint, maxW, 2).forEach((l, i) => ctx.fillText(l, x, y + i * 34));
  }
  // sign-off
  ctx.fillStyle = "#c62828";
  ctx.font = "bold 32px system-ui, sans-serif";
  ctx.fillText("Ho ho ho! Santa", x, H - 150);
  if (f.from.trim()) {
    ctx.fillStyle = "#5c6578";
    ctx.font = "22px system-ui, sans-serif";
    wrap(ctx, `with a little help from ${f.from.trim()}`, maxW, 1).forEach((l) => ctx.fillText(l, x, H - 108));
  }
  ctx.fillStyle = "#1b1f2e";
  ctx.font = "12px 'Press Start 2P', monospace";
  ctx.fillText("SANTA GPT", x, H - 72);
}

/** Printable letter from Santa to the recipient. The gift is only named if the giver opts in. */
export function SantaNote({ gift, recipientName }: { gift: GiftIdea; recipientName: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [to, setTo] = useState(recipientName);
  const [from, setFrom] = useState("");
  const [message, setMessage] = useState("I have been watching all year, and you have been wonderful. A special surprise is on its way to you. Merry Christmas!");
  const [reveal, setReveal] = useState(false);
  const hint = reveal ? `Look out for: ${gift.giftName}` : "";
  const fields = useMemo<NoteFields>(() => ({ to, from, message, hint }), [to, from, message, hint]);

  useEffect(() => {
    const c = canvas.current;
    if (!c) return;
    let cancelled = false;
    void document.fonts?.load("20px 'Press Start 2P'").finally(() => {
      if (!cancelled) render(c, fields);
    });
    return () => {
      cancelled = true;
    };
  }, [fields]);

  return (
    <div className="flex flex-col gap-3">
      <canvas ref={canvas} width={W} height={H} className="pixelated mx-auto w-full max-w-xs border-4 border-ink" role="img" aria-label={`Note from Santa${to.trim() ? ` to ${to.trim()}` : ""}`} />
      <div className="grid gap-2 sm:grid-cols-2">
        <label>
          <span className="px-label">TO</span>
          <input className="px-input" value={to} maxLength={40} onChange={(e) => setTo(e.target.value)} placeholder="Their name" />
        </label>
        <label>
          <span className="px-label">FROM (OPTIONAL)</span>
          <input className="px-input" value={from} maxLength={40} onChange={(e) => setFrom(e.target.value)} placeholder="Your name" />
        </label>
      </div>
      <label>
        <span className="px-label">SANTA&apos;S MESSAGE</span>
        <textarea className="px-input min-h-24 text-sm" maxLength={300} value={message} onChange={(e) => setMessage(e.target.value)} />
      </label>
      <label className="inline-flex items-center gap-2 text-sm font-semibold">
        <input type="checkbox" className="h-5 w-5 accent-forest" checked={reveal} onChange={(e) => setReveal(e.target.checked)} />
        Name the gift on the note (off keeps it a surprise)
      </label>
      <CardActions canvas={canvas} filename={`santa-note-${slug(to || "friend")}.png`} shareTitle="A note from Santa" shareText={`A note from Santa${to.trim() ? ` for ${to.trim()}` : ""}. Made with Santa GPT.`} printable />
    </div>
  );
}
