"use client";

import { MessageCircle } from "lucide-react";
import { useState } from "react";
import { PixelButton } from "@/components/game/PixelButton";
import { Sprite } from "@/components/game/Sprite";
import { GiftBox } from "@/components/gifts/GiftBox";
import { GiftReveal } from "@/components/gifts/GiftReveal";
import { ResultsShare } from "@/components/gifts/ResultsShare";
import { CoffeeElf } from "@/components/support/CoffeeElf";
import { SantaCharacter } from "@/components/village/SantaCharacter";
import { INTERESTS } from "@/lib/game/catalog";
import { elfFace, santaFace } from "@/lib/pixel/sprites";
import { inr } from "@/lib/utils";
import { MAX_MAGIC, useGame, type AiKind } from "@/store/game";
import { useLoadingMessage } from "./AIWorkshopQuest";

function headline(name: string, interests: string[], personalities: string[]) {
  const who = name ? `${name}'s` : "their";
  const topics = interests.map((id) => INTERESTS.find((x) => x.id === id)?.label.toLowerCase() ?? id).slice(0, 3);
  const traits = personalities.map((p) => p.toLowerCase()).slice(0, 2);
  const about = topics.length
    ? `love for ${topics.length > 1 ? `${topics.slice(0, -1).join(", ")} and ${topics.at(-1)}` : topics[0]}`
    : traits.length
      ? `${traits.join(" and ")} personality`
      : "personality and lifestyle";
  return `Based on ${who} ${about}, here are some gifts ${name || "they"} might genuinely enjoy.`;
}

const REFINE_SUGGESTIONS = ["Make it more practical", "Something more creative", "Avoid electronic gadgets", "Suggest something premium-looking", "Make it funny", "Something they probably don't own already"];

export function GiftRevealQuest({ onNewQuest, onEdit }: { onNewQuest: () => void; onEdit: () => void }) {
  const s = useGame();
  const { gifts, combos, summary, reasoning, questions, opened, saved, ai, generate, openGift, toggleSave, recipient, interests, personalities, magicUsed, chat, budget, model } = s;
  const [active, setActive] = useState<string | null>(null);
  const [chatOpen, setChatOpen] = useState(false);
  const [input, setInput] = useState("");
  const loading = ai.status === "loading";
  const message = useLoadingMessage(loading);
  const out = magicUsed >= MAX_MAGIC;
  const activeIndex = gifts.findIndex((g) => g.id === active);
  const activeGift = activeIndex >= 0 ? gifts[activeIndex] : null;

  const run = (kind: AiKind, arg?: Parameters<typeof generate>[1]) => {
    setActive(null);
    void generate(kind, arg).then((ok) => {
      if (ok && kind === "bundle") document.getElementById("bundles")?.scrollIntoView({ behavior: "smooth" });
    });
  };

  function refine(text: string) {
    const t = text.trim();
    if (!t || loading || out) return;
    setInput("");
    run("refine", { instruction: t });
  }

  if (!gifts.length && !loading) {
    return (
      <section className="mx-auto max-w-xl text-center">
        <p className="font-pixel text-xs text-cream">No gifts yet.</p>
        <PixelButton tone="gold" className="mt-4" onClick={onEdit}>
          Back to the workshop
        </PixelButton>
      </section>
    );
  }

  return (
    <section className="mx-auto flex w-full max-w-6xl flex-col gap-5" aria-labelledby="q5-title" aria-busy={loading}>
      <h2 id="q5-title" className="font-pixel text-center text-sm text-gold sm:text-base">
        QUEST 5: OPEN YOUR GIFTS
      </h2>

      <div className="px-panel flex flex-col gap-3 p-4 sm:flex-row sm:items-start sm:gap-5 sm:p-5">
        <div className="hidden flex-none sm:block">
          <SantaCharacter scale={4} />
        </div>
        <div className="min-w-0">
          <p className="text-lg font-extrabold leading-snug sm:text-xl">{headline(recipient.name, interests, personalities)}</p>
          {summary && <p className="mt-2">{summary}</p>}
          {reasoning && <p className="mt-2 text-sm text-ink/75">{reasoning}</p>}
          {questions.length > 0 && (
            <details className="mt-2 text-sm">
              <summary className="cursor-pointer font-bold text-forest-dark">Optional: Santa has a few questions for sharper ideas</summary>
              <ul className="ml-5 mt-1 list-disc">
                {questions.map((q) => (
                  <li key={q}>{q}</li>
                ))}
              </ul>
              <p className="mt-1">Answer them in &quot;Refine with AI&quot; below.</p>
            </details>
          )}
          <p className="mt-2 text-xs text-ink/60">
            AI-generated{model ? ` by ${model}` : ""} for a {inr(budget.max)} budget. Prices are estimates in INR, not live prices. Workshop magic used: {magicUsed}/{MAX_MAGIC}.
          </p>
        </div>
      </div>

      <div className="flex flex-wrap justify-center gap-2" role="toolbar" aria-label="Gift actions">
        <PixelButton tone="green" size="sm" disabled={loading || out} onClick={() => run("more")}>
          Generate more gifts
        </PixelButton>
        <PixelButton tone="gold" size="sm" disabled={loading || out} onClick={() => run("surprise")}>
          Surprise me
        </PixelButton>
        <PixelButton tone="ice" size="sm" disabled={loading || out} onClick={() => run("different")}>
          Different ideas
        </PixelButton>
        <PixelButton tone="cream" size="sm" disabled={loading || out} onClick={() => run("refine", { instruction: "Make it more practical." })}>
          More practical
        </PixelButton>
        <PixelButton tone="cream" size="sm" disabled={loading || out} onClick={() => run("refine", { instruction: "Make it more unique and creative." })}>
          More unique
        </PixelButton>
        <PixelButton tone="red" size="sm" disabled={loading || out} onClick={() => run("bundle")}>
          Build a gift bundle
        </PixelButton>
        <PixelButton tone={chatOpen ? "green" : "cream"} size="sm" disabled={out} onClick={() => setChatOpen((o) => !o)} aria-expanded={chatOpen} aria-controls="refine-chat">
          <MessageCircle size={14} strokeWidth={3} /> Refine with AI
        </PixelButton>
      </div>
      {out && <p className="text-center font-bold text-gold">The workshop magic is used up for this quest. Start a new quest for a fresh batch.</p>}

      {loading && (
        <div className="px-panel px-panel-night flex items-center justify-center gap-3 p-3" role="status" aria-live="polite">
          <Sprite sprite={elfFace} scale={3} />
          <span className="font-pixel text-[0.6rem] leading-loose">{message}</span>
        </div>
      )}
      {ai.status === "error" && (
        <div role="alert" className="px-panel flex flex-wrap items-center gap-3 border-christmas p-3">
          <Sprite sprite={santaFace} scale={3} />
          <p className="flex-1 font-bold text-christmas">Oh dear! {ai.error}</p>
        </div>
      )}

      {chatOpen && (
        <div id="refine-chat" className="px-panel flex flex-col gap-3 p-4">
          <p className="px-label">TELL SANTA WHAT TO CHANGE</p>
          {chat.length === 0 && (
            <div className="flex flex-wrap gap-2">
              {REFINE_SUGGESTIONS.map((t) => (
                <button key={t} type="button" className="px-chip !text-sm" disabled={loading || out} onClick={() => refine(t)}>
                  {t}
                </button>
              ))}
            </div>
          )}
          <ol className="flex max-h-72 flex-col gap-2 overflow-y-auto" aria-live="polite">
            {chat.map((t, i) => (
              <li key={i} className={`flex items-start gap-2 ${t.role === "user" ? "flex-row-reverse text-right" : ""}`}>
                {t.role === "assistant" && <Sprite sprite={santaFace} scale={2} />}
                <p className={`max-w-[85%] border-4 border-ink px-3 py-2 text-sm ${t.role === "user" ? "bg-ice" : "bg-snow"}`}>
                  <span className="sr-only">{t.role === "user" ? "You: " : "Santa: "}</span>
                  {t.content}
                </p>
              </li>
            ))}
          </ol>
          <form
            className="flex gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              refine(input);
            }}
          >
            <label className="sr-only" htmlFor="refine-input">
              Refinement instruction
            </label>
            <input id="refine-input" className="px-input" value={input} maxLength={500} onChange={(e) => setInput(e.target.value)} placeholder="He already has a mechanical keyboard..." disabled={out} />
            <PixelButton type="submit" tone="green" size="sm" disabled={loading || out || !input.trim()}>
              Send
            </PixelButton>
          </form>
        </div>
      )}

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
        {gifts.map((g, i) => (
          <GiftBox
            key={g.id}
            index={i}
            opened={opened.includes(g.id)}
            title={g.giftName}
            onClick={() => {
              openGift(g.id);
              setActive(g.id);
            }}
          />
        ))}
      </div>
      <p className="text-center text-sm text-cream">
        {opened.length}/{gifts.length} gifts opened
      </p>

      {combos.length > 0 && (
        <section id="bundles" aria-labelledby="bundles-title" className="flex flex-col gap-3">
          <h3 id="bundles-title" className="font-pixel text-center text-xs text-gold">
            GIFT BUNDLES
          </h3>
          <div className="grid gap-3 md:grid-cols-2">
            {combos.map((c) => (
              <article key={c.title} className="px-panel p-4">
                <h4 className="text-lg font-extrabold">{c.title}</h4>
                <ul className="my-2 flex flex-col gap-1">
                  {c.items.map((it) => (
                    <li key={it.name} className="flex justify-between gap-3 border-b-2 border-dashed border-ink/20 py-1 text-sm">
                      <span>{it.name}</span>
                      <span className="whitespace-nowrap font-bold">
                        {inr(it.estimatedPriceMin)} – {inr(it.estimatedPriceMax)}
                      </span>
                    </li>
                  ))}
                </ul>
                <p className="font-extrabold text-forest-dark">
                  Total {inr(c.totalEstimatedMin)} – {inr(c.totalEstimatedMax)} <span className="text-xs font-semibold text-ink/60">est., within {inr(budget.max)}</span>
                </p>
                <p className="mt-2 text-sm">{c.whyItWorks}</p>
              </article>
            ))}
          </div>
        </section>
      )}

      <div className="flex flex-wrap justify-center gap-3">
        <ResultsShare gifts={gifts} saved={saved} />
        <PixelButton tone="cream" size="sm" onClick={onEdit}>
          ◀ Change answers
        </PixelButton>
        <PixelButton tone="red" size="sm" onClick={onNewQuest}>
          Start a new quest
        </PixelButton>
      </div>

      {opened.length > 0 && <CoffeeElf />}

      <GiftReveal
        gift={activeGift}
        index={activeIndex}
        open={Boolean(activeGift)}
        onOpenChange={(o) => !o && setActive(null)}
        saved={Boolean(activeGift && saved.some((x) => x.id === activeGift.id))}
        onToggleSave={() => activeGift && toggleSave(activeGift)}
        onMoreLikeThis={() => activeGift && run("like", { liked: activeGift })}
        busy={loading || out}
        recipientName={recipient.name}
      />
    </section>
  );
}
