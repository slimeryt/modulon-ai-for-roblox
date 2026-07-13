import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { models } from "@modulon/db";
import { MODEL_REGISTRY } from "@modulon/ai";
import { planAtLeast } from "@modulon/shared";
import { requireDbUser, getUserPlan } from "@/lib/auth";
import { getDb } from "@/lib/db";

export async function GET() {
  try {
    const user = await requireDbUser();
    const plan = await getUserPlan(user.id);
    const db = getDb();

    let dbModels = await db.select().from(models).where(eq(models.enabled, true));
    if (dbModels.length === 0) {
      dbModels = MODEL_REGISTRY.map((m, i) => ({
        id: m.id,
        label: m.label,
        provider: m.provider,
        apiModelId: m.apiModelId,
        tier: m.tier,
        creditMultiplier: m.creditMultiplier,
        minPlan: m.minPlan,
        description: m.description,
        enabled: true,
        sortOrder: i,
      }));
    }

    const list = dbModels
      .sort((a, b) => a.sortOrder - b.sortOrder)
      .map((m) => ({
        id: m.id,
        label: m.label,
        tier: m.tier,
        creditMultiplier: m.creditMultiplier,
        description: m.description ?? "",
        locked: !planAtLeast(plan, m.minPlan),
      }));

    return NextResponse.json({ models: list, plan });
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
}
