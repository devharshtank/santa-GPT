export interface Stats {
  opened: number;
  generations: number;
  creative: number;
  thoughtful: number;
  bundles: number;
}

export interface Achievement {
  id: string;
  title: string;
  hint: string;
  test: (s: Stats, ctx: { saved: number }) => boolean;
}

export const ACHIEVEMENTS: Achievement[] = [
  { id: "first_gift", title: "First Gift Discovered", hint: "Open your first gift box.", test: (s) => s.opened >= 1 },
  { id: "budget_master", title: "Budget Master", hint: "Get a set of ideas that all fit your budget.", test: (s) => s.generations >= 1 },
  { id: "creative_santa", title: "Creative Santa", hint: "Ask for a surprise, a new direction or a refinement.", test: (s) => s.creative >= 1 },
  { id: "thoughtful_gifter", title: "Thoughtful Gifter", hint: "Describe the recipient and pick 3 or more interests or traits.", test: (s) => s.thoughtful >= 1 },
  { id: "christmas_hero", title: "Christmas Hero", hint: "Open 8 gifts and save 3 to your backpack.", test: (s, c) => s.opened >= 8 && c.saved >= 3 },
];

export interface Decoration {
  id: string;
  title: string;
  hint: string;
  unlocked: (level: number, achievements: string[]) => boolean;
}

export const DECORATIONS: Decoration[] = [
  { id: "star", title: "Golden Tree Star", hint: "Reach level 2", unlocked: (l) => l >= 2 },
  { id: "lights", title: "House String Lights", hint: "Reach level 3", unlocked: (l) => l >= 3 },
  { id: "wreath", title: "Door Wreath", hint: "Unlock First Gift Discovered", unlocked: (_l, a) => a.includes("first_gift") },
  { id: "candy", title: "Candy Cane Posts", hint: "Reach level 4", unlocked: (l) => l >= 4 },
  { id: "bonus_trees", title: "Bonus Pine Grove", hint: "Unlock Budget Master", unlocked: (_l, a) => a.includes("budget_master") },
  { id: "gold_pile", title: "Golden Gift Pile", hint: "Unlock Christmas Hero", unlocked: (_l, a) => a.includes("christmas_hero") },
  { id: "tree_gifts", title: "Presents Under the Tree", hint: "Unlock Creative Santa", unlocked: (_l, a) => a.includes("creative_santa") },
  { id: "aurora", title: "Northern Lights", hint: "Unlock Thoughtful Gifter (visible at night)", unlocked: (_l, a) => a.includes("thoughtful_gifter") },
  { id: "snow_family", title: "Snowman Friend", hint: "Reach level 5", unlocked: (l) => l >= 5 },
  { id: "elf_helper", title: "Helper Elf", hint: "Reach level 6", unlocked: (l) => l >= 6 },
];

export const XP_PER_LEVEL = 100;
export const levelOf = (xp: number) => Math.floor(xp / XP_PER_LEVEL) + 1;
export const xpInLevel = (xp: number) => xp % XP_PER_LEVEL;
