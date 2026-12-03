import { z } from "zod";

export const GIFT_STYLES = [
  "Practical",
  "Funny",
  "Unique",
  "Premium-looking",
  "Personalized",
  "Surprise Me",
] as const;

const optText = (max = 600) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .transform((v) => (v ? v : undefined));

export const recipientProfileSchema = z
  .object({
    description: optText(2000),
    name: optText(60),
    ageRange: optText(40),
    gender: optText(40),
    relationship: z.string().trim().min(1, "Relationship is required").max(80),
    profession: optText(100),
    interests: optText(),
    personality: optText(),
    lifestyle: optText(),
    techPreferences: optText(),
    alreadyOwns: optText(),
    dislikes: optText(),
    occasion: z.string().trim().min(1, "Occasion is required").max(80),
    budgetMin: z.number().int().min(0).max(10_000_000).default(0),
    budgetMax: z.number().int().min(1, "Maximum budget is required").max(10_000_000),
    giftStyle: z.enum(GIFT_STYLES).default("Surprise Me"),
  })
  .refine((p) => p.budgetMin <= p.budgetMax, {
    message: "Minimum budget cannot exceed maximum budget",
    path: ["budgetMin"],
  });

export type RecipientProfile = z.infer<typeof recipientProfileSchema>;

export const GIFT_TYPES = [
  "practical",
  "fun",
  "creative",
  "memorable",
  "experience",
  "personalized",
] as const;

export const giftIdeaSchema = z.object({
  id: z.string().min(1),
  giftName: z.string().min(2).max(160),
  category: z.string().min(2).max(80),
  estimatedPriceMin: z.number().nonnegative(),
  estimatedPriceMax: z.number().positive(),
  whyThisGift: z.string().min(10).max(700),
  recipientInterestMatch: z.string().min(3).max(400),
  personalizationIdea: z.string().min(3).max(400),
  giftType: z.enum(GIFT_TYPES),
  budgetFit: z.string().min(3).max(300),
  estimatedPriceDisclaimer: z.string().min(3).max(300),
});
export type GiftIdea = z.infer<typeof giftIdeaSchema>;

export const giftCombinationSchema = z.object({
  title: z.string().min(2).max(120),
  items: z
    .array(
      z.object({
        name: z.string().min(2).max(160),
        estimatedPriceMin: z.number().nonnegative(),
        estimatedPriceMax: z.number().positive(),
      }),
    )
    .min(2)
    .max(6),
  totalEstimatedMin: z.number().nonnegative(),
  totalEstimatedMax: z.number().positive(),
  whyItWorks: z.string().min(10).max(600),
});
export type GiftCombination = z.infer<typeof giftCombinationSchema>;

/** Shape the LLM must return. */
export const aiResponseSchema = z.object({
  recipientSummary: z.string().min(10).max(800),
  recommendationReasoning: z.string().min(10).max(1000),
  giftIdeas: z.array(giftIdeaSchema).max(14),
  giftCombinationIdeas: z.array(giftCombinationSchema).max(6),
  additionalQuestions: z.array(z.string().max(200)).max(4).optional(),
});
export type AiResponse = z.infer<typeof aiResponseSchema>;

/** Shape returned to the browser after server-side validation. */
export const recommendationResultSchema = aiResponseSchema.extend({
  source: z.literal("ai"),
  model: z.string(),
  notes: z.array(z.string()).optional(),
});
export type RecommendationResult = z.infer<typeof recommendationResultSchema>;

const previousGifts = z.array(z.string().trim().max(160)).max(150).default([]);

export const recommendRequestSchema = z.object({
  profile: recipientProfileSchema,
  mode: z.enum(["initial", "surprise", "different", "more"]).default("initial"),
  previousGifts,
  /** User explicitly asked for a new batch: skip the response cache. */
  fresh: z.boolean().default(false),
});

export const chatTurnSchema = z.object({
  role: z.enum(["user", "assistant"]),
  content: z.string().trim().max(1000),
});
export type ChatTurn = z.infer<typeof chatTurnSchema>;

export const refineRequestSchema = z.object({
  profile: recipientProfileSchema,
  instruction: z.string().trim().min(2).max(500),
  previousGifts,
  history: z.array(chatTurnSchema).max(20).default([]),
});

export const combinationsRequestSchema = z.object({
  profile: recipientProfileSchema,
  previousGifts,
  preferredGifts: z.array(z.string().trim().max(160)).max(10).default([]),
});

export const moreLikeThisRequestSchema = z.object({
  profile: recipientProfileSchema,
  likedGift: giftIdeaSchema.pick({
    giftName: true,
    category: true,
    giftType: true,
    whyThisGift: true,
  }),
  previousGifts,
});
