import { eq, and } from "drizzle-orm";
import { usageLimits } from "@modulon/db";
import { PLAN_LIMITS, type PlanId } from "@modulon/shared";
import { getDb } from "./db";
import { getUserPlan } from "./auth";

function currentMonth(): string {
  const d = new Date();
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
}

export async function getUsage(userId: string) {
  const db = getDb();
  const month = currentMonth();
  const plan = await getUserPlan(userId);
  const limits = PLAN_LIMITS[plan];

  let [usage] = await db
    .select()
    .from(usageLimits)
    .where(and(eq(usageLimits.userId, userId), eq(usageLimits.month, month)))
    .limit(1);

  if (!usage) {
    [usage] = await db
      .insert(usageLimits)
      .values({ userId, month, creditsUsed: 0, messagesUsed: 0, tokensUsed: 0 })
      .returning();
  }

  return {
    plan,
    month,
    creditsUsed: usage.creditsUsed,
    creditsLimit: limits.creditsPerMonth,
    creditsRemaining: Math.max(0, limits.creditsPerMonth - usage.creditsUsed),
    messagesUsed: usage.messagesUsed,
    tokensUsed: usage.tokensUsed,
    maxProjects: limits.maxProjects,
  };
}

export async function checkAndChargeCredits(userId: string, credits: number) {
  const usage = await getUsage(userId);
  if (usage.creditsUsed + credits > usage.creditsLimit) {
    throw new Error("Monthly credit limit reached. Upgrade your plan for more credits.");
  }
  return usage;
}

export async function chargeCredits(userId: string, credits: number, tokens = 0) {
  const db = getDb();
  const month = currentMonth();
  const usage = await getUsage(userId);

  await db
    .update(usageLimits)
    .set({
      creditsUsed: usage.creditsUsed + credits,
      messagesUsed: usage.messagesUsed + 1,
      tokensUsed: usage.tokensUsed + tokens,
    })
    .where(and(eq(usageLimits.userId, userId), eq(usageLimits.month, month)));
}
