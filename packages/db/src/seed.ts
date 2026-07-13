import { createDb, models } from "./index.js";

const SEED_MODELS = [
  {
    id: "deepseek-chat",
    label: "DeepSeek Flash",
    provider: "deepseek",
    apiModelId: "deepseek-chat",
    tier: "fast" as const,
    creditMultiplier: 1,
    minPlan: "free" as const,
    description: "Fast Luau fixes and quick answers",
    enabled: true,
    sortOrder: 0,
  },
  {
    id: "deepseek-reasoner",
    label: "DeepSeek Reasoner",
    provider: "deepseek",
    apiModelId: "deepseek-reasoner",
    tier: "reasoning" as const,
    creditMultiplier: 3,
    minPlan: "creator" as const,
    description: "Deep analysis for design, economy, and architecture",
    enabled: true,
    sortOrder: 1,
  },
];

async function seed() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL required");

  const db = createDb(url);
  for (const m of SEED_MODELS) {
    await db
      .insert(models)
      .values(m)
      .onConflictDoUpdate({
        target: models.id,
        set: {
          label: m.label,
          provider: m.provider,
          apiModelId: m.apiModelId,
          tier: m.tier,
          creditMultiplier: m.creditMultiplier,
          minPlan: m.minPlan,
          description: m.description,
          enabled: m.enabled,
          sortOrder: m.sortOrder,
        },
      });
  }
  console.log("Seeded models:", SEED_MODELS.map((m) => m.id).join(", "));
  process.exit(0);
}

seed().catch((e) => {
  console.error(e);
  process.exit(1);
});
