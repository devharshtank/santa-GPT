import { recipientProfileSchema, type RecipientProfile } from "../schemas";
import { INTERESTS } from "./catalog";

export interface Recipient {
  name: string;
  ageRange: string;
  gender: string;
  relationship: string;
  profession: string;
}

export interface Budget {
  preset: string | null;
  min: number;
  max: number;
}

export interface ProfileInput {
  recipient: Recipient;
  interests: string[];
  personalities: string[];
  description: string;
  budget: Budget;
}

function giftStyle(personalities: string[]): RecipientProfile["giftStyle"] {
  if (personalities.includes("Funny")) return "Funny";
  if (personalities.includes("Creative") || personalities.includes("Adventurous")) return "Unique";
  if (personalities.includes("Practical") || personalities.includes("Minimalist")) return "Practical";
  return "Surprise Me";
}

/** Maps the quest answers onto the server's recipient profile schema. */
export function buildProfile(i: ProfileInput): RecipientProfile | null {
  const labels = i.interests.map((id) => INTERESTS.find((x) => x.id === id)?.label ?? id);
  const parsed = recipientProfileSchema.safeParse({
    description: i.description || undefined,
    name: i.recipient.name || undefined,
    ageRange: i.recipient.ageRange || undefined,
    gender: i.recipient.gender || undefined,
    relationship: i.recipient.relationship,
    profession: i.recipient.profession || undefined,
    interests: labels.join(", ") || undefined,
    personality: i.personalities.join(", ") || undefined,
    techPreferences: i.interests.includes("technology") || i.personalities.includes("Tech enthusiast") ? "Enjoys technology" : undefined,
    occasion: "Christmas",
    budgetMin: i.budget.min,
    budgetMax: i.budget.max,
    giftStyle: giftStyle(i.personalities),
  });
  return parsed.success ? parsed.data : null;
}

export const profileKey = (p: RecipientProfile) => JSON.stringify(p);
