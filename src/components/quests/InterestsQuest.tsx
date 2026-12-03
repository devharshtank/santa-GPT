"use client";

import { DialogueBox } from "@/components/game/DialogueBox";
import { PixelButton } from "@/components/game/PixelButton";
import { Sprite } from "@/components/game/Sprite";
import { ElfCharacter } from "@/components/village/ElfCharacter";
import { INTERESTS, PERSONALITIES } from "@/lib/game/catalog";
import { sfx } from "@/lib/game/audio";
import { ICONS, elfFace } from "@/lib/pixel/sprites";
import { cn } from "@/lib/utils";
import { useGame } from "@/store/game";

export function InterestsQuest({ onNext, onBack }: { onNext: () => void; onBack: () => void }) {
  const { recipient, interests, personalities, description, toggleInterest, togglePersonality, setDescription, completeQuest } = useGame();
  const who = recipient.name || "they";
  const lines = [
    `Hi! I'm Jingle, Santa's chief gift elf. What does ${recipient.name || "your recipient"} love doing?`,
    "Pick as many cards as you like. If you know a lot about them, write it in your own words. The more I know, the better the gifts!",
  ];

  return (
    <section className="mx-auto flex w-full max-w-4xl flex-col gap-4" aria-labelledby="q2-title">
      <h2 id="q2-title" className="font-pixel text-center text-sm text-gold sm:text-base">
        QUEST 2: DISCOVER THEIR INTERESTS
      </h2>
      <div className="flex justify-center">
        <ElfCharacter scale={5} />
      </div>
      <DialogueBox speaker="Jingle" portrait={<Sprite sprite={elfFace} scale={4} />} lines={lines} doneLabel="Got it!" />

      <div className="px-panel flex flex-col gap-6 p-4 sm:p-6">
        <fieldset>
          <legend className="px-label">INTERESTS: PICK ANY</legend>
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-6">
            {INTERESTS.map((it) => {
              const on = interests.includes(it.id);
              return (
                <button
                  key={it.id}
                  type="button"
                  aria-pressed={on}
                  onClick={() => {
                    sfx(on ? "click" : "coin");
                    toggleInterest(it.id);
                  }}
                  className={cn(
                    "flex min-h-24 flex-col items-center justify-center gap-2 border-4 border-ink p-2 shadow-[0_4px_0_0_#1b1f2e] transition-transform active:translate-y-1 active:shadow-none",
                    on ? "bg-forest-light text-white" : "bg-snow hover:bg-cream",
                  )}
                >
                  <Sprite sprite={ICONS[it.icon]} scale={4} />
                  <span className="text-xs font-bold sm:text-sm">{it.label}</span>
                  {on && <span className="font-pixel text-[0.45rem] text-gold">✓ PICKED</span>}
                </button>
              );
            })}
          </div>
        </fieldset>

        <fieldset>
          <legend className="px-label">PERSONALITY</legend>
          <div className="flex flex-wrap gap-2">
            {PERSONALITIES.map((p) => (
              <button key={p} type="button" className="px-chip" aria-pressed={personalities.includes(p)} onClick={() => togglePersonality(p)}>
                {p}
              </button>
            ))}
          </div>
        </fieldset>

        <label>
          <span className="px-label">DESCRIBE {who.toUpperCase()} IN YOUR OWN WORDS (OPTIONAL)</span>
          <textarea
            className="px-input min-h-28"
            maxLength={2000}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="He loves coding, mechanical keyboards, coffee and desk setups. He's introverted and prefers useful things. He already has a nice keyboard."
          />
          <span className="mt-1 block text-right text-xs text-ink/60">{description.length}/2000</span>
        </label>

        <p className="text-sm text-ink/80">Don&apos;t know much about them? That&apos;s fine. Santa will suggest safe, thoughtful ideas.</p>

        <div className="flex flex-wrap justify-between gap-3">
          <PixelButton tone="cream" size="sm" onClick={onBack}>
            ◀ Back
          </PixelButton>
          <PixelButton
            tone="green"
            onClick={() => {
              completeQuest(2);
              onNext();
            }}
          >
            To the budget chest ▶
          </PixelButton>
        </div>
      </div>
    </section>
  );
}
