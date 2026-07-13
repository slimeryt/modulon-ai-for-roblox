export type PlanId = "free" | "creator" | "studio" | "enterprise";

export const PLAN_LIMITS: Record<
  PlanId,
  { creditsPerMonth: number; maxProjects: number; label: string; priceMonthly: number | null }
> = {
  free: { creditsPerMonth: 30, maxProjects: 2, label: "Free", priceMonthly: 0 },
  creator: { creditsPerMonth: 500, maxProjects: 10, label: "Creator", priceMonthly: 12 },
  studio: { creditsPerMonth: 2500, maxProjects: Infinity, label: "Studio", priceMonthly: 39 },
  enterprise: { creditsPerMonth: Infinity, maxProjects: Infinity, label: "Enterprise", priceMonthly: null },
};

export const PLAN_ORDER: PlanId[] = ["free", "creator", "studio", "enterprise"];

export function planAtLeast(userPlan: PlanId, required: PlanId): boolean {
  return PLAN_ORDER.indexOf(userPlan) >= PLAN_ORDER.indexOf(required);
}
