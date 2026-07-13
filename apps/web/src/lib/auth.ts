import { auth, currentUser } from "@clerk/nextjs/server";
import { eq } from "drizzle-orm";
import { users, subscriptions, userPreferences } from "@modulon/db";
import { getDb } from "./db";
import type { PlanId } from "@modulon/shared";

export async function getAuthUserId(): Promise<string | null> {
  const { userId } = await auth();
  return userId;
}

export async function requireDbUser() {
  const clerkId = await getAuthUserId();
  if (!clerkId) throw new Error("Unauthorized");

  const db = getDb();
  let [user] = await db.select().from(users).where(eq(users.clerkId, clerkId)).limit(1);

  if (!user) {
    const clerkUser = await currentUser();
    if (!clerkUser) throw new Error("Unauthorized");
    const email = clerkUser.emailAddresses[0]?.emailAddress ?? "";
    const name = [clerkUser.firstName, clerkUser.lastName].filter(Boolean).join(" ") || null;
    [user] = await db
      .insert(users)
      .values({ clerkId, email, name })
      .returning();
    await db.insert(subscriptions).values({ userId: user.id, plan: "free", status: "active" });
    await db.insert(userPreferences).values({ userId: user.id, defaultModelId: "deepseek-chat" });
  }

  return user;
}

export async function getUserPlan(userId: string): Promise<PlanId> {
  const db = getDb();
  const [sub] = await db
    .select()
    .from(subscriptions)
    .where(eq(subscriptions.userId, userId))
    .limit(1);
  return (sub?.plan as PlanId) ?? "free";
}
