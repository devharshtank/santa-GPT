"use client";

import { useReducedMotion } from "framer-motion";
import { useCallback, useEffect, useState } from "react";
import { sfx } from "@/lib/game/audio";
import { cn } from "@/lib/utils";
import { PixelButton } from "./PixelButton";

/**
 * RPG-style dialogue. Types text out (instant for reduced-motion users) and advances line by line.
 * `portrait` is any node, usually a Sprite of the speaker's face.
 */
export function DialogueBox({
  speaker,
  portrait,
  lines,
  onDone,
  doneLabel = "Let's go!",
  className,
}: {
  speaker: string;
  portrait: React.ReactNode;
  lines: string[];
  onDone?: () => void;
  doneLabel?: string;
  className?: string;
}) {
  const reduce = useReducedMotion();
  const [idx, setIdx] = useState(0);
  const [n, setN] = useState(0);
  const line = lines[Math.min(idx, lines.length - 1)] ?? "";
  const typing = !reduce && n < line.length;
  const last = idx >= lines.length - 1;

  useEffect(() => {
    setIdx(0);
  }, [lines]);

  useEffect(() => {
    setN(reduce ? line.length : 0);
  }, [line, reduce]);

  useEffect(() => {
    if (!typing) return;
    const t = setInterval(() => {
      setN((v) => {
        if (v % 3 === 0) sfx("click");
        return v + 1;
      });
    }, 24);
    return () => clearInterval(t);
  }, [typing, line]);

  const advance = useCallback(() => {
    if (typing) return setN(line.length);
    if (last) onDone?.();
    else setIdx((i) => i + 1);
  }, [typing, line, last, onDone]);

  return (
    <div className={cn("px-panel flex items-stretch gap-3 p-3 sm:gap-4 sm:p-4", className)}>
      <div className="flex flex-none flex-col items-center gap-2">
        <div className="px-panel px-panel-night grid place-items-center p-2">{portrait}</div>
        <span className="font-pixel text-[0.55rem] uppercase text-forest-dark">{speaker}</span>
      </div>
      <div className="flex min-w-0 flex-1 flex-col justify-between gap-3">
        <p className="min-h-[4.5rem] text-base font-semibold leading-snug sm:text-lg" aria-hidden>
          {line.slice(0, n)}
          {typing && <span className="anim-caret">▌</span>}
        </p>
        <span className="sr-only-live" role="status">
          {line}
        </span>
        <div className="flex justify-end">
          <PixelButton tone={last ? "green" : "gold"} size="sm" onClick={advance} aria-label={typing ? "Show full text" : last ? doneLabel : "Next line"}>
            {typing ? "Skip" : last ? doneLabel : "Next ▼"}
          </PixelButton>
        </div>
      </div>
    </div>
  );
}
