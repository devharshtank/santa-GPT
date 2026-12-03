"use client";

import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { useCallback, useEffect, useRef, useState } from "react";
import { DECORATIONS, levelOf } from "@/lib/game/achievements";
import type { Phase } from "@/lib/game/catalog";
import { trackEvent } from "@/lib/analytics";
import { COFFEE_URL } from "@/lib/site";
import { setAudioPrefs, sfx } from "@/lib/game/audio";
import { useGame } from "@/store/game";
import { GiftInventory } from "../gifts/GiftInventory";
import { AIWorkshopQuest } from "../quests/AIWorkshopQuest";
import { BudgetQuest } from "../quests/BudgetQuest";
import { GiftRevealQuest } from "../quests/GiftRevealQuest";
import { InterestsQuest } from "../quests/InterestsQuest";
import { RecipientQuest } from "../quests/RecipientQuest";
import { ChristmasVillage } from "../village/ChristmasVillage";
import { GameHUD } from "./GameHUD";
import { GameTransition } from "./GameTransition";
import { ToastLayer } from "./ToastLayer";
import { TrophyRoom } from "./TrophyRoom";

export default function GameApp() {
  const [ready, setReady] = useState(false);
  const [cover, setCover] = useState(false);
  const [inventory, setInventory] = useState(false);
  const [trophies, setTrophies] = useState(false);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const phase = useGame((s) => s.phase);
  const setPhase = useGame((s) => s.setPhase);
  const newQuest = useGame((s) => s.newQuest);
  const xp = useGame((s) => s.xp);
  const achievements = useGame((s) => s.achievements);
  const loading = useGame((s) => s.ai.status === "loading");
  /** Where an unfinished quest should resume, or null when there is nothing to continue. */
  const resumePhase = useGame((s): Phase | null => {
    if (s.gifts.length) return "gifts";
    if (s.questDone.includes(3)) return "workshop";
    if (s.questDone.includes(2)) return "budget";
    if (s.questDone.includes(1)) return "interests";
    if (s.recipient.relationship || s.recipient.name) return "recipient";
    return null;
  });

  useEffect(() => {
    // Always finish loading, even if saved progress can't be read.
    Promise.resolve()
      .then(() => useGame.persist.rehydrate())
      .catch(() => undefined)
      .finally(() => {
        setAudioPrefs(useGame.getState().sound, false);
        setReady(true);
      });
    const t = timers.current;
    return () => t.forEach(clearTimeout);
  }, []);

  /** Pixel-wipe between scenes. */
  const go = useCallback(
    (next: Phase, before?: () => void) => {
      sfx("whoosh");
      setCover(true);
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      timers.current.push(
        setTimeout(
          () => {
            before?.();
            setPhase(next);
            window.scrollTo({ top: 0 });
            timers.current.push(setTimeout(() => setCover(false), 80));
          },
          reduce ? 0 : 450,
        ),
      );
    },
    [setPhase],
  );

  const level = levelOf(xp);
  const decor = DECORATIONS.filter((d) => d.unlocked(level, achievements)).map((d) => d.id);

  // Announce village decorations as they unlock (not the ones already earned at load).
  const seenDecor = useRef<string[] | null>(null);
  const pushToast = useGame((s) => s.pushToast);
  const decorKey = decor.join(",");
  useEffect(() => {
    if (!ready) return;
    const prev = seenDecor.current;
    seenDecor.current = decor;
    if (!prev) return;
    for (const id of decor.filter((d) => !prev.includes(d))) {
      const title = DECORATIONS.find((d) => d.id === id)?.title;
      if (title) pushToast(`Village unlocked: ${title}`, "badge");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, decorKey, pushToast]);
  if (!ready) {
    return (
      <main className="grid min-h-dvh place-items-center bg-night">
        <p className="font-pixel text-xs text-gold" role="status">
          LOADING...
        </p>
      </main>
    );
  }

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-dvh overflow-x-hidden bg-night bg-[radial-gradient(#1b3a6b_1px,transparent_1px)] [background-size:16px_16px]">
        <GameHUD onInventory={() => setInventory(true)} onTrophies={() => setTrophies(true)} />
        <main className="relative z-10 px-2 pb-10 pt-5 sm:px-4">
          <AnimatePresence mode="wait">
            <motion.div key={phase} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }}>
              {phase === "village" && (
                <ChristmasVillage
                  decor={decor}
                  resumePhase={resumePhase}
                  onStart={() => {
                    trackEvent("quest_started");
                    go("recipient", newQuest);
                  }}
                  onContinue={() => resumePhase && go(resumePhase)}
                />
              )}
              {phase === "recipient" && <RecipientQuest onNext={() => go("interests")} onBack={() => go("village")} />}
              {phase === "interests" && <InterestsQuest onNext={() => go("budget")} onBack={() => go("recipient")} />}
              {phase === "budget" && <BudgetQuest onNext={() => go("workshop")} onBack={() => go("interests")} />}
              {phase === "workshop" && <AIWorkshopQuest onDone={() => go("gifts")} onBack={() => !loading && go("budget")} />}
              {phase === "gifts" && <GiftRevealQuest onNewQuest={() => go("recipient", newQuest)} onEdit={() => go("recipient")} />}
            </motion.div>
          </AnimatePresence>
        </main>
        <footer className="relative z-10 pb-24 text-center">
          {phase !== "village" && (
            <button type="button" className="font-pixel text-[0.5rem] text-ice underline-offset-4 hover:underline" onClick={() => go("village")}>
              RETURN TO SANTA&apos;S VILLAGE
            </button>
          )}
          {COFFEE_URL && (
            <div className="mt-3">
            <a
              href={COFFEE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="font-pixel inline-block text-[0.5rem] text-gold underline-offset-4 hover:underline"
            >
              BUY ME A COFFEE
            </a>
            </div>
          )}
          <p className="mt-2 px-4 text-xs text-ice/70">Gift ideas are AI-generated suggestions with estimated prices. Always check details before buying.</p>
        </footer>
        <GiftInventory open={inventory} onOpenChange={setInventory} />
        <TrophyRoom open={trophies} onOpenChange={setTrophies} />
        <ToastLayer />
        <GameTransition cover={cover} />
      </div>
    </MotionConfig>
  );
}
