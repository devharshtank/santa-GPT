/** Content and helpers for the interactive village scene. */
export type Character = "santa" | "reindeer" | "snowman" | "elf";

export const CHARACTER_NAMES: Record<Character, string> = {
  santa: "Santa",
  reindeer: "Reindeer",
  snowman: "Snowman",
  elf: "Elf",
};

export const JOKES: Record<Character, string[]> = {
  santa: [
    "Ho ho ho! Merry Christmas!",
    "Ho ho ho! Have you been nice this year?",
    "Ho ho ho! My list is checked twice, and so are your gift ideas.",
  ],
  reindeer: [
    "What do reindeer hang on their Christmas trees? Horn-aments!",
    "Jingle jingle! I can fly, but I still need a snack break.",
    "Why did Rudolph get good grades? Because he was a rain-dear student!",
  ],
  snowman: [
    "What do you call a snowman in July? A puddle!",
    "I'd tell you a snow joke, but it might go over your head.",
    "Please don't stand too close. I'm a little cold-hearted.",
  ],
  elf: [
    "What is an elf's favourite music? Wrap!",
    "Psst! Santa says personal gifts beat expensive ones.",
    "Why was the elf so good at his job? He had the right work-shop attitude!",
  ],
};

/** Local calendar days from `now` until the next 25 December. Returns 0 on Christmas Day. */
export function daysToChristmas(now: Date): number {
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  let target = new Date(now.getFullYear(), 11, 25);
  if (start.getTime() > target.getTime()) target = new Date(now.getFullYear() + 1, 11, 25);
  return Math.round((target.getTime() - start.getTime()) / 864e5);
}

export function countdownLabel(days: number): string {
  if (days === 0) return "MERRY CHRISTMAS!";
  if (days === 1) return "1 DAY TO CHRISTMAS";
  return `${days} DAYS TO CHRISTMAS`;
}

export type TimeOfDay = "day" | "night";

/** Daylight from 06:00 to 17:59 local time. */
export function timeOfDayFor(now: Date): TimeOfDay {
  const h = now.getHours();
  return h >= 6 && h < 18 ? "day" : "night";
}

export const SKY: Record<TimeOfDay, string> = {
  night: "linear-gradient(#0b1d3a 0 14%, #12284d 14% 28%, #1b3a6b 28% 42%, #2a5a95 42% 56%, #4a7fb8 56% 68%, #8ecae6 68% 100%)",
  day: "linear-gradient(#4a90d9 0 14%, #5fa3e3 14% 28%, #78b6ec 28% 42%, #93c6f1 42% 56%, #b0d8f5 56% 68%, #d6ecfa 68% 100%)",
};
