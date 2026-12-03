"use client";
import { Download, Printer, Share2 } from "lucide-react";
import { useState, type RefObject } from "react";
import { PixelButton } from "@/components/game/PixelButton";
import { trackEvent } from "@/lib/analytics";

/** Opens the card image in a clean window and starts the browser print dialog. */
function printImage(dataUrl: string): boolean {
  const w = window.open("", "_blank");
  if (!w) return false;
  w.document.title = "Santa GPT";
  const style = w.document.createElement("style");
  style.textContent = "@page{margin:10mm}body{margin:0;display:grid;place-items:center}img{max-width:100%;max-height:100vh;image-rendering:pixelated}";
  const img = w.document.createElement("img");
  img.alt = "Santa GPT card";
  img.onload = () => w.print();
  img.src = dataUrl;
  w.document.head.append(style);
  w.document.body.append(img);
  return true;
}

/** Share, download and (optionally) print buttons for a card drawn on a canvas. */
export function CardActions({
  canvas,
  filename,
  shareTitle,
  shareText,
  printable,
}: {
  canvas: RefObject<HTMLCanvasElement | null>;
  filename: string;
  shareTitle: string;
  shareText: string;
  printable?: boolean;
}) {
  const [status, setStatus] = useState("");
  const blob = () => new Promise<Blob | null>((res) => (canvas.current ? canvas.current.toBlob(res, "image/png") : res(null)));

  async function download() {
    const b = await blob();
    if (!b) return;
    const url = URL.createObjectURL(b);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setStatus("Card saved as an image.");
    trackEvent("card_shared", `${shareTitle} (download)`);
  }

  async function share() {
    const b = await blob();
    if (!b) return;
    const file = new File([b], filename, { type: "image/png" });
    try {
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], title: shareTitle, text: shareText });
        setStatus("Shared!");
        trackEvent("card_shared", shareTitle);
      } else if (navigator.share) {
        await navigator.share({ title: shareTitle, text: shareText });
        setStatus("Shared!");
        trackEvent("card_shared", shareTitle);
      } else {
        await navigator.clipboard.writeText(shareText);
        setStatus("Copied the text to your clipboard. Use Download for the image.");
      }
    } catch (e) {
      if ((e as Error).name !== "AbortError") setStatus("Sharing isn't available here. Try Download instead.");
    }
  }

  function print() {
    if (!canvas.current) return;
    setStatus(printImage(canvas.current.toDataURL("image/png")) ? "Opening the print window." : "Your browser blocked the print window. Use Download and print the image.");
  }

  return (
    <>
      <div className="flex flex-wrap gap-2">
        <PixelButton tone="green" size="sm" onClick={share}>
          <Share2 size={14} strokeWidth={3} /> Share
        </PixelButton>
        <PixelButton tone="cream" size="sm" onClick={download}>
          <Download size={14} strokeWidth={3} /> Download
        </PixelButton>
        {printable && (
          <PixelButton tone="ice" size="sm" onClick={print}>
            <Printer size={14} strokeWidth={3} /> Print
          </PixelButton>
        )}
      </div>
      <p role="status" className="text-sm font-bold text-forest-dark">
        {status}
      </p>
    </>
  );
}

export const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "card";
