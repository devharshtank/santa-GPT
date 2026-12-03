"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import { PixelButton } from "@/components/game/PixelButton";
import { Sprite } from "@/components/game/Sprite";
import { sfx } from "@/lib/game/audio";
import { BUDGETS } from "@/lib/game/catalog";
import { chestSprite, coin } from "@/lib/pixel/sprites";
import { inr } from "@/lib/utils";
import { useGame } from "@/store/game";

function CoinCounter({ min, max }: { min: number; max: number }) {
  const digits = String(max).padStart(5, "0").split("");
  return (
    <div className="flex flex-col items-center gap-2" aria-live="polite">
      <div className="px-panel px-panel-night flex items-center gap-3 px-4 py-3">
        <Sprite sprite={coin} scale={4} animate duration={0.9} />
        <span className="font-pixel text-gold">₹</span>
        <div className="flex gap-1" aria-hidden>
          {digits.map((d, i) => (
            <span key={i} className="font-pixel grid h-10 w-8 place-items-center border-4 border-ink bg-night text-base text-gold">
              {d}
            </span>
          ))}
        </div>
      </div>
      <span className="text-sm font-bold text-cream">
        {max ? `Budget: ${min ? `${inr(min)} to ` : "up to "}${inr(max)}` : "Choose a budget"}
      </span>
    </div>
  );
}

export function BudgetQuest({ onNext, onBack }: { onNext: () => void; onBack: () => void }) {
  const { budget, setBudget, completeQuest } = useGame();
  const [open, setOpen] = useState(budget.max > 0);
  const [custom, setCustom] = useState({ min: budget.preset === "custom" ? String(budget.min) : "", max: budget.preset === "custom" ? String(budget.max) : "" });
  const [error, setError] = useState("");

  function applyCustom(min: string, max: string) {
    setCustom({ min, max });
    const lo = Number(min || 0);
    const hi = Number(max);
    if (!max) return setError("");
    if (!Number.isFinite(hi) || hi < 50) return setError("Max budget should be at least ₹50.");
    if (hi > 1_000_000) return setError("That's more than Santa's sleigh can carry. Try under ₹10,00,000.");
    if (lo > hi) return setError("Minimum can't be more than maximum.");
    setError("");
    setBudget({ preset: "custom", min: Math.round(lo), max: Math.round(hi) });
  }

  function next() {
    if (!budget.max) return setError("Pick a budget from the chest first.");
    if (error) return;
    sfx("coin");
    completeQuest(3);
    onNext();
  }

  return (
    <section className="mx-auto flex w-full max-w-3xl flex-col items-center gap-5" aria-labelledby="q3-title">
      <h2 id="q3-title" className="font-pixel text-center text-sm text-gold sm:text-base">
        QUEST 3: THE BUDGET CHEST
      </h2>

      <button
        type="button"
        aria-expanded={open}
        aria-controls="budget-panel"
        onClick={() => {
          if (!open) sfx("open");
          setOpen(true);
        }}
        className={open ? "cursor-default" : "anim-float cursor-pointer"}
        aria-label={open ? "Treasure chest is open" : "Open the treasure chest to choose a budget"}
      >
        <motion.div animate={open ? { scale: [1, 1.15, 1] } : {}} transition={{ duration: 0.4 }} className="relative">
          <Sprite sprite={chestSprite} frame={open ? 1 : 0} scale={8} />
          {open && (
            <motion.div initial={{ y: 0, opacity: 0 }} animate={{ y: -30, opacity: [0, 1, 0] }} transition={{ duration: 1.1 }} className="absolute left-1/2 top-0 flex -translate-x-1/2 gap-2" aria-hidden>
              <Sprite sprite={coin} scale={3} />
              <Sprite sprite={coin} scale={3} frame={1} />
              <Sprite sprite={coin} scale={3} />
            </motion.div>
          )}
        </motion.div>
      </button>
      {!open && <p className="font-pixel text-center text-[0.6rem] text-cream">TAP THE CHEST TO OPEN IT</p>}

      <AnimatePresence>
        {open && (
          <motion.div id="budget-panel" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="flex w-full flex-col items-center gap-5">
            <CoinCounter min={budget.min} max={budget.max} />
            <div className="px-panel w-full p-4 sm:p-6">
              <fieldset>
                <legend className="px-label">HOW MUCH TREASURE?</legend>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {BUDGETS.map((b) => (
                    <button
                      key={b.id}
                      type="button"
                      className="px-chip !min-h-12"
                      aria-pressed={budget.preset === b.id}
                      onClick={() => {
                        sfx("coin");
                        setError("");
                        setBudget({ preset: b.id, min: b.min, max: b.max });
                      }}
                    >
                      {b.label}
                    </button>
                  ))}
                  <button type="button" className="px-chip !min-h-12" aria-pressed={budget.preset === "custom"} onClick={() => setBudget({ preset: "custom", min: 0, max: 0 })}>
                    Custom budget
                  </button>
                </div>
              </fieldset>

              {budget.preset === "custom" && (
                <div className="mt-4 grid grid-cols-2 gap-3">
                  <label>
                    <span className="px-label">MIN ₹</span>
                    <input className="px-input" type="number" inputMode="numeric" min={0} value={custom.min} onChange={(e) => applyCustom(e.target.value, custom.max)} placeholder="0" />
                  </label>
                  <label>
                    <span className="px-label">MAX ₹ *</span>
                    <input className="px-input" type="number" inputMode="numeric" min={50} value={custom.max} onChange={(e) => applyCustom(custom.min, e.target.value)} placeholder="1500" aria-invalid={Boolean(error)} />
                  </label>
                </div>
              )}
              {error && (
                <p role="alert" className="mt-3 font-bold text-christmas">
                  {error}
                </p>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex w-full flex-wrap justify-between gap-3">
        <PixelButton tone="cream" size="sm" onClick={onBack}>
          ◀ Back
        </PixelButton>
        <PixelButton tone="gold" onClick={next} disabled={!budget.max || Boolean(error)}>
          Enter Santa&apos;s workshop ▶
        </PixelButton>
      </div>
    </section>
  );
}
