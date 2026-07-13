import type { CoachingModeId } from "@modulon/shared";
import type { PlanId } from "@modulon/shared";

export interface ModelDefinition {
  id: string;
  label: string;
  provider: string;
  apiModelId: string;
  tier: "fast" | "standard" | "reasoning";
  creditMultiplier: number;
  minPlan: PlanId;
  description: string;
}

export const MODEL_REGISTRY: ModelDefinition[] = [
  {
    id: "deepseek-chat",
    label: "DeepSeek Flash",
    provider: "deepseek",
    apiModelId: "deepseek-chat",
    tier: "fast",
    creditMultiplier: 1,
    minPlan: "free",
    description: "Fast Luau fixes and quick answers",
  },
  {
    id: "deepseek-reasoner",
    label: "DeepSeek Reasoner",
    provider: "deepseek",
    apiModelId: "deepseek-reasoner",
    tier: "reasoning",
    creditMultiplier: 3,
    minPlan: "creator",
    description: "Deep analysis for design, economy, and architecture",
  },
];

export function getModelById(id: string): ModelDefinition | undefined {
  return MODEL_REGISTRY.find((m) => m.id === id);
}
