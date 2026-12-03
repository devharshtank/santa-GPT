"use client";

import { useEffect, useRef, useState } from "react";
import { DialogueBox } from "@/components/game/DialogueBox";
import { PixelButton } from "@/components/game/PixelButton";
import { Sprite } from "@/components/game/Sprite";
import { Workshop } from "@/components/village/Workshop";
import { LOADING_MESSAGES } from "@/lib/game/catalog";
import { buildProfile, profileKey } from "@/lib/game/profile";
import { santaFace } from "@/lib/pixel/sprites";
import { useGame } from "@/store/game";

/** Rotates themed messages while a real request is in flight. No fake progress or timer. */
export function useLoadingMessage(active: boolean) {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (!active) return;
    setI(0);
    const t = setInterval(() => setI((v) => (v + 1) % LOADING_MESSAGES.length), 2600);
    return () => clearInterval(t);
  }, [active]);
  return LOADING_MESSAGES[i];
}

export function AIWorkshopQuest({ onDone, onBack }: { onDone: () => void; onBack: () => void }) {
  const s = useGame();
  const { ai, generate, gifts, resultKey } = s;
  const loading = ai.status === "loading";
  const message = useLoadingMessage(loading);
  const started = useRef(false);
  const profile = buildProfile(s);
  const cached = profile && gifts.length > 0 && resultKey === profileKey(profile);

  async function start(fresh = false) {
    const ok = await generate("initial", { fresh });
    if (ok) onDone();
  }

  // Start automatically once on entry, unless results for this exact profile already exist.
  useEffect(() => {
    if (started.current || cached || loading) return;
    started.current = true;
    void start();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <section className="mx-auto flex w-full max-w-4xl flex-col gap-4" aria-labelledby="q4-title" aria-busy={loading}>
      <h2 id="q4-title" className="font-pixel text-center text-sm text-gold sm:text-base">
        QUEST 4: SANTA&apos;S AI WORKSHOP
      </h2>
      <Workshop active={loading} />

      {loading && (
        <div className="px-panel px-panel-night flex items-center justify-center gap-3 p-4" role="status" aria-live="polite">
          <span className="font-pixel anim-twinkle text-gold" aria-hidden style={{ ["--t" as string]: "0.8s" }}>
            ✦
          </span>
          <span className="font-pixel text-center text-[0.6rem] leading-loose sm:text-xs">{message}</span>
        </div>
      )}

      {ai.status === "error" && (
        <div className="flex flex-col gap-3">
          <DialogueBox
            speaker="Santa"
            portrait={<Sprite sprite={santaFace} scale={3} />}
            lines={[`Oh dear, the workshop machine sputtered! ${ai.error ?? "Something went wrong."}`]}
            doneLabel="Try again"
            onDone={start}
          />
          <div className="flex justify-between">
            <PixelButton tone="cream" size="sm" onClick={onBack}>
              ◀ Change answers
            </PixelButton>
          </div>
        </div>
      )}

      {!loading && ai.status !== "error" && cached && (
        <div className="flex flex-col gap-3">
          <DialogueBox speaker="Santa" portrait={<Sprite sprite={santaFace} scale={3} />} lines={["Your gifts are already wrapped and waiting! Open them, or ask the machine for a fresh batch."]} doneLabel="Open my gifts" onDone={onDone} />
          <div className="flex flex-wrap justify-between gap-3">
            <PixelButton tone="cream" size="sm" onClick={onBack}>
              ◀ Change answers
            </PixelButton>
            <PixelButton tone="red" size="sm" onClick={() => start(true)}>
              Start a fresh batch
            </PixelButton>
          </div>
        </div>
      )}
    </section>
  );
}
