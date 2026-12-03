import type { IconName } from "../pixel/sprites";

export const INTERESTS: { id: string; label: string; icon: IconName }[] = [
  { id: "technology", label: "Technology", icon: "technology" },
  { id: "gaming", label: "Gaming", icon: "gaming" },
  { id: "books", label: "Books", icon: "books" },
  { id: "music", label: "Music", icon: "music" },
  { id: "fitness", label: "Fitness", icon: "fitness" },
  { id: "travel", label: "Travel", icon: "travel" },
  { id: "fashion", label: "Fashion", icon: "fashion" },
  { id: "food", label: "Food", icon: "food" },
  { id: "art", label: "Art", icon: "art" },
  { id: "photography", label: "Photography", icon: "photography" },
  { id: "sports", label: "Sports", icon: "sports" },
  { id: "movies", label: "Movies", icon: "movies" },
];

export const PERSONALITIES = ["Practical", "Creative", "Funny", "Minimalist", "Adventurous", "Tech enthusiast", "Book lover"];

export const AGE_RANGES = ["Under 13", "13-17", "18-24", "25-34", "35-49", "50-64", "65+"];
export const GENDERS = ["Female", "Male", "Non-binary"];
export const RELATIONSHIPS = ["Friend", "Partner", "Parent", "Sibling", "Colleague", "Boss", "Child", "Relative", "Secret Santa"];

export interface BudgetPreset {
  id: string;
  label: string;
  min: number;
  max: number;
}
export const BUDGETS: BudgetPreset[] = [
  { id: "u300", label: "Under ₹300", min: 0, max: 300 },
  { id: "300-500", label: "₹300–₹500", min: 300, max: 500 },
  { id: "500-1000", label: "₹500–₹1,000", min: 500, max: 1000 },
  { id: "1000-2000", label: "₹1,000–₹2,000", min: 1000, max: 2000 },
  { id: "2000-5000", label: "₹2,000–₹5,000", min: 2000, max: 5000 },
];

export const QUESTS = [
  { n: 1, phase: "recipient", title: "Meet the Recipient" },
  { n: 2, phase: "interests", title: "Discover Their Interests" },
  { n: 3, phase: "budget", title: "The Budget Chest" },
  { n: 4, phase: "workshop", title: "Santa's AI Workshop" },
  { n: 5, phase: "gifts", title: "Open Your Gifts" },
] as const;

export type Phase = "village" | (typeof QUESTS)[number]["phase"];

export const LOADING_MESSAGES = [
  "Santa is checking the nice list...",
  "The elves are brainstorming...",
  "Searching the North Pole...",
  "Wrapping your recommendations...",
];

export const SANTA_APPROVALS = [
  "Ho ho ho! Excellent pick!",
  "Santa approves! That one is a keeper.",
  "Wonderful! Someone is going to be delighted.",
  "The elves are cheering for that gift!",
  "Merry! That is very thoughtful.",
];
