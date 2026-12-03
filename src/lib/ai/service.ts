import "server-only";
import { createHash, randomUUID } from "node:crypto";
import { z } from "zod";
import {
  aiResponseSchema,
  type AiResponse,
  type GiftCombination,
  type GiftIdea,
  type RecipientProfile,
  type RecommendationResult,
} from "../schemas";
import { getLlmProvider } from "./gemini";
import { AiServiceError } from "./provider";
import { buildUserPrompt, SYSTEM_PROMPT, type Task } from "./prompts";

const TIMEOUT_MS = 40_000;
/** Whole-request budget, kept under the route's 60s maxDuration. */
const TOTAL_BUDGET_MS = 55_000;
const MAX_ATTEMPTS = 3;
const BACKOFF_MS = [1_500, 4_000];
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const MAX_OUTPUT_TOKENS = 6144;
const CACHE_TTL_MS = 10 * 60_000;
const CACHE_MAX = 200;

/**
 * Gemini rejects schemas with many bounds ("too many states"). The model gets a simplified schema
 * (types, required fields, enums only); the full Zod schema still validates every response server-side.
 */
const STRIP_KEYS = new Set([
  "$schema",
  "minLength",
  "maxLength",
  "minItems",
  "maxItems",
  "minimum",
  "maximum",
  "exclusiveMinimum",
  "exclusiveMaximum",
  "pattern",
  "format",
  "additionalProperties",
]);
function simplifySchema(node: unknown): unknown {
  if (Array.isArray(node)) return node.map(simplifySchema);
  if (!node || typeof node !== "object") return node;
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(node)) if (!STRIP_KEYS.has(k)) out[k] = simplifySchema(v);
  return out;
}
const jsonSchema = simplifySchema(z.toJSONSchema(aiResponseSchema, { target: "draft-7" })) as Record<string, unknown>;

const cache = new Map<string, { at: number; value: RecommendationResult }>();

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

function targetCount(task: Task): { count: number; min: number } {
  if (task.kind === "combinations") return { count: 0, min: 0 };
  if (task.kind === "recommend" && task.mode === "initial") return { count: 9, min: 8 };
  return { count: 8, min: 6 };
}

function tooSimilar(name: string, seen: Set<string>): boolean {
  const n = norm(name);
  if (seen.has(n)) return true;
  for (const s of seen) {
    if (s.length > 8 && n.length > 8 && (s.includes(n) || n.includes(s))) return true;
  }
  return false;
}

/** Server-side validation of money, budget and duplicates. */
function sanitizeIdeas(
  ideas: GiftIdea[],
  profile: RecipientProfile,
  seen: Set<string>,
  notes: string[],
): GiftIdea[] {
  const out: GiftIdea[] = [];
  for (const idea of ideas) {
    const { estimatedPriceMin: lo, estimatedPriceMax: hi } = idea;
    if (![lo, hi].every(Number.isFinite) || lo > hi) {
      notes.push(`Dropped "${idea.giftName}": invalid price range.`);
      continue;
    }
    if (hi > profile.budgetMax) {
      notes.push(`Dropped "${idea.giftName}": estimate exceeds the budget.`);
      continue;
    }
    if (tooSimilar(idea.giftName, seen)) continue;
    seen.add(norm(idea.giftName));
    out.push({ ...idea, id: randomUUID() });
  }
  return out;
}

function sanitizeCombos(combos: GiftCombination[], profile: RecipientProfile): GiftCombination[] {
  const out: GiftCombination[] = [];
  for (const c of combos) {
    if (c.items.some((i) => i.estimatedPriceMin > i.estimatedPriceMax)) continue;
    // Recompute totals ourselves; never trust the model's arithmetic.
    const totalEstimatedMin = c.items.reduce((s, i) => s + i.estimatedPriceMin, 0);
    const totalEstimatedMax = c.items.reduce((s, i) => s + i.estimatedPriceMax, 0);
    if (totalEstimatedMax > profile.budgetMax) continue;
    out.push({ ...c, totalEstimatedMin, totalEstimatedMax });
  }
  return out;
}

function parseModelJson(text: string): AiResponse {
  const cleaned = text.trim().replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "");
  const parsed = aiResponseSchema.safeParse(JSON.parse(cleaned));
  if (!parsed.success) {
    throw new Error(
      parsed.error.issues
        .slice(0, 4)
        .map((i) => `${i.path.join(".")}: ${i.message}`)
        .join("; "),
    );
  }
  return parsed.data;
}

export async function runTask(
  profile: RecipientProfile,
  task: Task,
  previousGifts: string[],
  opts: { skipCache?: boolean } = {},
): Promise<RecommendationResult> {
  const provider = getLlmProvider();

  const key = createHash("sha256")
    .update(JSON.stringify({ profile, task, previousGifts, model: provider.model }))
    .digest("hex");
  const hit = opts.skipCache ? undefined : cache.get(key);
  if (hit && Date.now() - hit.at < CACHE_TTL_MS) return hit.value;

  const { count, min } = targetCount(task);
  const seen = new Set(previousGifts.map(norm));
  const notes: string[] = [];
  let ideas: GiftIdea[] = [];
  let combos: GiftCombination[] = [];
  let meta: Pick<AiResponse, "recipientSummary" | "recommendationReasoning" | "additionalQuestions"> | null = null;
  let feedback: string | undefined;
  let lastError = "";

  const deadline = Date.now() + TOTAL_BUDGET_MS;
  let busyError: AiServiceError | null = null;
  let model = provider.model;

  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
    const remaining = deadline - Date.now();
    if (remaining < 5_000) break;
    const need = Math.max(count - ideas.length, 4);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), Math.min(TIMEOUT_MS, remaining));
    let raw: string;
    try {
      raw = await provider.generateJson({
        model,
        systemPrompt: SYSTEM_PROMPT,
        userPrompt: buildUserPrompt(
          profile,
          task,
          [...previousGifts, ...ideas.map((i) => i.giftName)],
          ideas.length ? need : count,
          feedback,
        ),
        jsonSchema,
        maxOutputTokens: MAX_OUTPUT_TOKENS,
        temperature: attempt === 0 ? 1 : 0.8,
        signal: controller.signal,
      });
      busyError = null;
    } catch (e) {
      // Temporary upstream trouble: back off, switch to the fallback model if one is set, and retry.
      if (e instanceof AiServiceError && e.retryable && attempt < MAX_ATTEMPTS - 1) {
        busyError = e;
        if (provider.fallbackModel) model = provider.fallbackModel;
        await sleep(Math.min(BACKOFF_MS[attempt] ?? 3_000, Math.max(0, deadline - Date.now() - 5_000)));
        continue;
      }
      throw e;
    } finally {
      clearTimeout(timer);
    }

    let data: AiResponse;
    try {
      data = parseModelJson(raw);
    } catch (e) {
      lastError = (e as Error).message;
      feedback = `Your last output was not valid for the schema (${lastError}). Return only valid JSON matching the schema.`;
      continue;
    }

    meta ??= data;
    ideas.push(...sanitizeIdeas(data.giftIdeas, profile, seen, notes));
    combos.push(...sanitizeCombos(data.giftCombinationIdeas, profile));

    const enough = task.kind === "combinations" ? combos.length >= 3 : ideas.length >= min;
    if (enough) break;
    feedback =
      task.kind === "combinations"
        ? `Only ${combos.length} valid bundles were usable. Total of item maximum prices must be <= INR ${profile.budgetMax}.`
        : `Only ${ideas.length} usable ideas so far. Every estimatedPriceMax must be <= INR ${profile.budgetMax} and ideas must not repeat earlier ones. Provide the missing ideas.`;
  }

  const usable = task.kind === "combinations" ? combos.length >= 1 : ideas.length >= Math.min(min, 4);
  if ((!meta || !usable) && busyError) throw busyError;
  if (!meta || !usable) {
    throw new AiServiceError(
      `The AI could not produce valid suggestions${lastError ? ` (${lastError})` : ""}. Please try again.`,
      502,
      "invalid_ai_output",
    );
  }

  const result: RecommendationResult = {
    source: "ai",
    model,
    recipientSummary: meta.recipientSummary,
    recommendationReasoning: meta.recommendationReasoning,
    giftIdeas: ideas.slice(0, 10),
    giftCombinationIdeas: combos.slice(0, 5),
    additionalQuestions: meta.additionalQuestions,
    notes: notes.length ? notes : undefined,
  };

  if (cache.size >= CACHE_MAX) cache.delete(cache.keys().next().value!);
  cache.set(key, { at: Date.now(), value: result });
  return result;
}
