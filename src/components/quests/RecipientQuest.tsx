"use client";

import { useState } from "react";
import { DialogueBox } from "@/components/game/DialogueBox";
import { PixelButton } from "@/components/game/PixelButton";
import { Sprite } from "@/components/game/Sprite";
import { SantaCharacter } from "@/components/village/SantaCharacter";
import { AGE_RANGES, GENDERS, RELATIONSHIPS } from "@/lib/game/catalog";
import { santaFace } from "@/lib/pixel/sprites";
import { useGame } from "@/store/game";

const INTRO = [
  "Ho ho ho! We have a special mission today. Someone needs a wonderful Christmas gift. Can you help me?",
  "First, tell me a little about them. Only their relationship to you is required. Everything else helps my elves.",
];

function Choice({ options, value, onChange, label }: { options: string[]; value: string; onChange: (v: string) => void; label: string }) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2">
      {options.map((o) => (
        <button key={o} type="button" className="px-chip" aria-pressed={value === o} onClick={() => onChange(value === o ? "" : o)}>
          {o}
        </button>
      ))}
    </div>
  );
}

export function RecipientQuest({ onNext, onBack }: { onNext: () => void; onBack: () => void }) {
  const { recipient, patchRecipient, completeQuest, questDone } = useGame();
  const [talked, setTalked] = useState(questDone.includes(1) || Boolean(recipient.relationship));
  const [error, setError] = useState("");

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!recipient.relationship.trim()) {
      setError("Santa needs to know how you know them.");
      return;
    }
    setError("");
    completeQuest(1);
    onNext();
  }

  return (
    <section className="mx-auto flex w-full max-w-3xl flex-col gap-4" aria-labelledby="q1-title">
      <h2 id="q1-title" className="font-pixel text-center text-sm text-gold sm:text-base">
        QUEST 1: MEET THE RECIPIENT
      </h2>
      <div className="flex items-end justify-center">
        <SantaCharacter scale={4} />
      </div>
      <DialogueBox speaker="Santa" portrait={<Sprite sprite={santaFace} scale={3} />} lines={INTRO} onDone={() => setTalked(true)} doneLabel="I'll help!" />

      {talked && (
        <form onSubmit={submit} className="px-panel flex flex-col gap-5 p-4 sm:p-6" noValidate>
          <div className="grid gap-4 sm:grid-cols-2">
            <label>
              <span className="px-label">NAME (OPTIONAL)</span>
              <input className="px-input" value={recipient.name} maxLength={60} placeholder="Rahul" onChange={(e) => patchRecipient({ name: e.target.value })} autoComplete="off" />
            </label>
            <label>
              <span className="px-label">PROFESSION</span>
              <input className="px-input" value={recipient.profession} maxLength={100} placeholder="Software developer" onChange={(e) => patchRecipient({ profession: e.target.value })} />
            </label>
          </div>

          <div>
            <span className="px-label" id="rel-label">
              RELATIONSHIP *
            </span>
            <Choice label="Relationship" options={RELATIONSHIPS} value={RELATIONSHIPS.includes(recipient.relationship) ? recipient.relationship : ""} onChange={(v) => patchRecipient({ relationship: v })} />
            <input
              className="px-input mt-2"
              aria-labelledby="rel-label"
              aria-invalid={Boolean(error)}
              placeholder="...or type it: mentor, neighbour, best friend"
              maxLength={80}
              value={recipient.relationship}
              onChange={(e) => patchRecipient({ relationship: e.target.value })}
            />
          </div>

          <div>
            <span className="px-label">AGE RANGE (OPTIONAL)</span>
            <Choice label="Age range" options={AGE_RANGES} value={recipient.ageRange} onChange={(v) => patchRecipient({ ageRange: v })} />
          </div>
          <div>
            <span className="px-label">GENDER (OPTIONAL)</span>
            <Choice label="Gender" options={GENDERS} value={recipient.gender} onChange={(v) => patchRecipient({ gender: v })} />
          </div>

          {error && (
            <p role="alert" className="font-bold text-christmas">
              {error}
            </p>
          )}
          <div className="flex flex-wrap justify-between gap-3">
            <PixelButton tone="cream" size="sm" onClick={onBack}>
              ◀ Village
            </PixelButton>
            <PixelButton type="submit" tone="green">
              Next quest ▶
            </PixelButton>
          </div>
        </form>
      )}
    </section>
  );
}
