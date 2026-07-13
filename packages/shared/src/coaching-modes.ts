export const COACHING_MODES = [
  { id: "debug", label: "Debug Luau", description: "Fix errors and bugs in your scripts", suggestedTier: "fast" as const },
  { id: "review", label: "Code Review", description: "Senior dev review of your Luau code", suggestedTier: "fast" as const },
  { id: "design", label: "Game Design", description: "Gameplay loops, fun factor, scope", suggestedTier: "reasoning" as const },
  { id: "economy", label: "Economy & Progression", description: "Balance currencies, upgrades, grind", suggestedTier: "reasoning" as const },
  { id: "retention", label: "Player Retention", description: "Why players might leave your game", suggestedTier: "reasoning" as const },
  { id: "general", label: "General", description: "Open coaching conversation", suggestedTier: "fast" as const },
] as const;

export type CoachingModeId = (typeof COACHING_MODES)[number]["id"];

export const GAME_GENRES = [
  "obby",
  "tycoon",
  "simulator",
  "horror",
  "rpg",
  "fps",
  "roleplay",
  "puzzle",
  "other",
] as const;
