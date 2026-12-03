"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { callApi } from "@/lib/client";
import { ACHIEVEMENTS, levelOf, type Stats } from "@/lib/game/achievements";
import { SANTA_APPROVALS, type Phase } from "@/lib/game/catalog";
import { trackEvent } from "@/lib/analytics";
import { setAudioPrefs, sfx } from "@/lib/game/audio";
import { buildProfile, profileKey, type Budget, type Recipient } from "@/lib/game/profile";
import { giftIdeaSchema, giftCombinationSchema, type ChatTurn, type GiftCombination, type GiftIdea } from "@/lib/schemas";
import { z } from "zod";

export const MAX_MAGIC = 12;

export interface SavedGift extends GiftIdea {
  savedAt: number;
}
export interface Toast {
  id: number;
  text: string;
  tone: "xp" | "level" | "badge" | "santa" | "error";
}
export type AiKind = "initial" | "more" | "surprise" | "different" | "bundle" | "like" | "refine";

interface AiState {
  status: "idle" | "loading" | "error";
  error?: string;
  kind?: AiKind;
}

const EMPTY_RECIPIENT: Recipient = { name: "", ageRange: "", gender: "", relationship: "", profession: "" };
const EMPTY_BUDGET: Budget = { preset: null, min: 0, max: 0 };
const EMPTY_STATS: Stats = { opened: 0, generations: 0, creative: 0, thoughtful: 0, bundles: 0 };

interface GameState {
  phase: Phase;
  recipient: Recipient;
  interests: string[];
  personalities: string[];
  description: string;
  budget: Budget;
  questDone: number[];

  gifts: GiftIdea[];
  combos: GiftCombination[];
  summary: string;
  reasoning: string;
  questions: string[];
  model: string;
  resultKey: string;
  history: string[];
  chat: ChatTurn[];
  opened: string[];
  magicUsed: number;

  saved: SavedGift[];
  xp: number;
  coins: number;
  streak: number;
  lastDay: string;
  achievements: string[];
  stats: Stats;
  sound: boolean;
  music: boolean;

  // ephemeral (not persisted)
  ai: AiState;
  toasts: Toast[];

  setPhase: (p: Phase) => void;
  patchRecipient: (r: Partial<Recipient>) => void;
  toggleInterest: (id: string) => void;
  togglePersonality: (id: string) => void;
  setDescription: (d: string) => void;
  setBudget: (b: Budget) => void;
  completeQuest: (n: number) => void;
  generate: (kind: AiKind, arg?: { liked?: GiftIdea; instruction?: string; fresh?: boolean }) => Promise<boolean>;
  openGift: (id: string) => void;
  toggleSave: (g: GiftIdea) => void;
  removeSaved: (id: string) => void;
  newQuest: () => void;
  toggleSound: () => void;
  toggleMusic: () => void;
  pushToast: (text: string, tone?: Toast["tone"]) => void;
  dismissToast: (id: number) => void;
}

let toastId = 1;

const memory = new Map<string, string>();
/** localStorage when available; in-memory when blocked (private mode, sandboxed iframes, SSR). */
function safeStorage() {
  const fallback = {
    getItem: (k: string) => memory.get(k) ?? null,
    setItem: (k: string, v: string) => void memory.set(k, v),
    removeItem: (k: string) => void memory.delete(k),
  };
  if (typeof window === "undefined") return fallback;
  try {
    const ls = window.localStorage;
    const probe = "__santa_gpt_probe__";
    ls.setItem(probe, "1");
    ls.removeItem(probe);
    return {
      getItem: (k: string) => {
        try {
          return ls.getItem(k);
        } catch {
          return fallback.getItem(k);
        }
      },
      setItem: (k: string, v: string) => {
        try {
          ls.setItem(k, v);
        } catch {
          fallback.setItem(k, v); // quota exceeded etc.
        }
      },
      removeItem: (k: string) => {
        try {
          ls.removeItem(k);
        } catch {
          fallback.removeItem(k);
        }
      },
    };
  } catch {
    return fallback;
  }
}
const today = () => new Date().toLocaleDateString("en-CA");
const yesterday = () => new Date(Date.now() - 864e5).toLocaleDateString("en-CA");

export const useGame = create<GameState>()(
  persist(
    (set, get) => {
      /** Adds XP/coins and raises toasts, level-ups and badge unlocks. */
      const reward = (xp: number, coins = 0, note?: string) => {
        const before = levelOf(get().xp);
        const nextXp = get().xp + xp;
        set({ xp: nextXp, coins: get().coins + coins });
        if (xp) get().pushToast(`+${xp} XP${coins ? `  +${coins} coins` : ""}${note ? `  ${note}` : ""}`, "xp");
        if (levelOf(nextXp) > before) {
          sfx("level");
          get().pushToast(`LEVEL UP! You are now level ${levelOf(nextXp)}`, "level");
        }
      };

      const checkBadges = () => {
        const s = get();
        for (const a of ACHIEVEMENTS) {
          if (!s.achievements.includes(a.id) && a.test(s.stats, { saved: s.saved.length })) {
            set({ achievements: [...get().achievements, a.id] });
            sfx("level");
            get().pushToast(`Achievement: ${a.title}`, "badge");
            reward(15, 5);
          }
        }
      };

      return {
        phase: "village",
        recipient: EMPTY_RECIPIENT,
        interests: [],
        personalities: [],
        description: "",
        budget: EMPTY_BUDGET,
        questDone: [],

        gifts: [],
        combos: [],
        summary: "",
        reasoning: "",
        questions: [],
        model: "",
        resultKey: "",
        history: [],
        chat: [],
        opened: [],
        magicUsed: 0,

        saved: [],
        xp: 0,
        coins: 0,
        streak: 0,
        lastDay: "",
        achievements: [],
        stats: EMPTY_STATS,
        sound: true,
        music: false,

        ai: { status: "idle" },
        toasts: [],

        setPhase: (phase) => set({ phase }),
        patchRecipient: (r) => set({ recipient: { ...get().recipient, ...r } }),
        toggleInterest: (id) => {
          const cur = get().interests;
          set({ interests: cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id] });
        },
        togglePersonality: (id) => {
          const cur = get().personalities;
          set({ personalities: cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id] });
        },
        setDescription: (description) => set({ description }),
        setBudget: (budget) => set({ budget }),

        completeQuest: (n) => {
          if (get().questDone.includes(n)) return;
          set({ questDone: [...get().questDone, n] });
          reward(n === 4 ? 30 : 20, 10);
        },

        generate: async (kind, arg) => {
          const s = get();
          if (s.ai.status === "loading") return false;
          const profile = buildProfile(s);
          if (!profile) {
            set({ ai: { status: "error", error: "Santa needs a relationship and a budget before the workshop can start.", kind } });
            return false;
          }
          const key = profileKey(profile);
          const fresh = kind === "initial";
          if (!fresh && s.magicUsed >= MAX_MAGIC) {
            set({ ai: { status: "error", error: "The workshop magic is used up for this quest. Start a new quest to continue.", kind } });
            return false;
          }

          const previousGifts = fresh ? [] : s.history.slice(-150);
          let path = "/api/gifts/recommend";
          let body: Record<string, unknown> = { profile, previousGifts };
          if (kind === "initial") {
            body.mode = "initial";
            if (arg?.fresh) body.fresh = true;
          }
          if (kind === "more") body.mode = "more";
          if (kind === "surprise") body.mode = "surprise";
          if (kind === "different") body.mode = "different";
          if (kind === "bundle") {
            path = "/api/gifts/combinations";
            const liked = s.saved.length ? s.saved : s.gifts.filter((g) => s.opened.includes(g.id));
            body = { profile, previousGifts, preferredGifts: liked.slice(0, 3).map((g) => g.giftName) };
          }
          if (kind === "like" && arg?.liked) {
            path = "/api/gifts/more-like-this";
            const g = arg.liked;
            body = { profile, previousGifts, likedGift: { giftName: g.giftName, category: g.category, giftType: g.giftType, whyThisGift: g.whyThisGift } };
          }
          let chat = s.chat;
          if (kind === "refine" && arg?.instruction) {
            path = "/api/gifts/refine";
            chat = [...s.chat, { role: "user", content: arg.instruction }];
            body = { profile, previousGifts, instruction: arg.instruction, history: s.chat.slice(-10) };
          }

          set({ ai: { status: "loading", kind } });
          if (fresh) set({ gifts: [], combos: [], opened: [], history: [], chat: [], summary: "", reasoning: "" });
          try {
            const res = await callApi(path, body);
            const st = get();
            const append = kind === "more" || kind === "like";
            const patch: Partial<GameState> = {
              summary: res.recipientSummary,
              reasoning: res.recommendationReasoning,
              questions: res.additionalQuestions ?? [],
              model: res.model,
              resultKey: key,
              ai: { status: "idle" },
            };
            if (kind === "bundle") {
              patch.combos = res.giftCombinationIdeas;
              patch.stats = { ...st.stats, bundles: st.stats.bundles + 1 };
            } else {
              patch.gifts = append ? [...st.gifts, ...res.giftIdeas] : res.giftIdeas;
              patch.combos = res.giftCombinationIdeas.length ? res.giftCombinationIdeas : append ? st.combos : [];
              patch.history = [...st.history, ...res.giftIdeas.map((g) => g.giftName)];
            }
            if (kind === "refine") {
              patch.chat = [...chat, { role: "assistant", content: `Here are ${res.giftIdeas.length} new ideas. ${res.recommendationReasoning}` }];
            }
            if (!fresh) patch.magicUsed = st.magicUsed + 1;

            // streak: consecutive days with a successful discovery
            const t = today();
            if (st.lastDay !== t) {
              patch.streak = st.lastDay === yesterday() ? st.streak + 1 : 1;
              patch.lastDay = t;
            }
            const stats: Stats = { ...(patch.stats ?? st.stats) };
            stats.generations += 1;
            if (kind === "surprise" || kind === "different" || kind === "refine") stats.creative += 1;
            if (fresh && st.description.trim().length >= 20 && st.interests.length + st.personalities.length >= 3) stats.thoughtful += 1;
            patch.stats = stats;
                        set(patch);
            trackEvent("gifts_generated", kind);
            sfx("confirm");
            if (fresh) get().completeQuest(4);
            checkBadges();
            return true;
          } catch (e) {
            sfx("error");
            set({ ai: { status: "error", error: (e as Error).message, kind } });
            return false;
          }
        },

        openGift: (id) => {
          const s = get();
          if (s.opened.includes(id)) return;
          set({ opened: [...s.opened, id], stats: { ...s.stats, opened: s.stats.opened + 1 } });
                    sfx("open");
          trackEvent("gift_opened");
          reward(10, 2);
          get().pushToast(SANTA_APPROVALS[Math.floor(Math.random() * SANTA_APPROVALS.length)], "santa");
          checkBadges();
        },

        toggleSave: (g) => {
          const s = get();
          if (s.saved.some((x) => x.id === g.id)) {
            set({ saved: s.saved.filter((x) => x.id !== g.id) });
            return;
          }
          set({ saved: [...s.saved, { ...g, savedAt: Date.now() }] });
          sfx("coin");
          reward(5, 1);
          checkBadges();
        },
        removeSaved: (id) => set({ saved: get().saved.filter((x) => x.id !== id) }),

        newQuest: () =>
          set({
            phase: "recipient",
            recipient: EMPTY_RECIPIENT,
            interests: [],
            personalities: [],
            description: "",
            budget: EMPTY_BUDGET,
            questDone: [],
            gifts: [],
            combos: [],
            summary: "",
            reasoning: "",
            questions: [],
            resultKey: "",
            history: [],
            chat: [],
            opened: [],
            magicUsed: 0,
            ai: { status: "idle" },
          }),

        toggleSound: () => {
          const sound = !get().sound;
          set({ sound });
          setAudioPrefs(sound, get().music);
          if (sound) sfx("click");
        },
        toggleMusic: () => {
          const music = !get().music;
          set({ music });
          setAudioPrefs(get().sound, music);
        },

        pushToast: (text, tone = "xp") => {
          const id = toastId++;
          set({ toasts: [...get().toasts.slice(-3), { id, text, tone }] });
          setTimeout(() => get().dismissToast(id), 3800);
        },
        dismissToast: (id) => set({ toasts: get().toasts.filter((t) => t.id !== id) }),
      };
    },
    {
      name: "santa-gpt-adventure-v1",
      // Kept at 2 so progress already saved as v2 still loads. Music is always off after a reload.
      version: 2,
      migrate: (persisted) => ({ ...(persisted as object), music: false }) as GameState,
      storage: createJSONStorage(safeStorage),
      skipHydration: true,
      partialize: (s) => ({
        phase: s.phase,
        recipient: s.recipient,
        interests: s.interests,
        personalities: s.personalities,
        description: s.description,
        budget: s.budget,
        questDone: s.questDone,
        gifts: s.gifts,
        combos: s.combos,
        summary: s.summary,
        reasoning: s.reasoning,
        questions: s.questions,
        model: s.model,
        resultKey: s.resultKey,
        history: s.history,
        chat: s.chat,
        opened: s.opened,
        magicUsed: s.magicUsed,
        saved: s.saved,
        xp: s.xp,
        coins: s.coins,
        streak: s.streak,
        lastDay: s.lastDay,
        achievements: s.achievements,
        stats: s.stats,
        sound: s.sound,
        music: false, // never autoplay audio on reload
      }),
      // Stored data is untrusted: validate before it reaches the UI.
      merge: (persisted, current) => {
        const p = (persisted ?? {}) as Partial<GameState>;
        const gifts = z.array(giftIdeaSchema).safeParse(p.gifts);
        const combos = z.array(giftCombinationSchema).safeParse(p.combos);
        const saved = z.array(giftIdeaSchema.extend({ savedAt: z.number() })).safeParse(p.saved);
        return {
          ...current,
          ...p,
          gifts: gifts.success ? gifts.data : [],
          combos: combos.success ? combos.data : [],
          saved: saved.success ? saved.data : [],
          stats: { ...EMPTY_STATS, ...(p.stats ?? {}) },
          music: false,
          ai: { status: "idle" },
          toasts: [],
        } as GameState;
      },
    },
  ),
);
