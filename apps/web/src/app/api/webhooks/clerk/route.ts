import { NextResponse } from "next/server";
import { Webhook } from "svix";
import { eq } from "drizzle-orm";
import { users, subscriptions, userPreferences } from "@modulon/db";
import { getDb } from "@/lib/db";

export async function POST(req: Request) {
  const secret = process.env.CLERK_WEBHOOK_SECRET;
  if (!secret) return NextResponse.json({ error: "Not configured" }, { status: 500 });

  const payload = await req.text();
  const headers = {
    "svix-id": req.headers.get("svix-id") ?? "",
    "svix-timestamp": req.headers.get("svix-timestamp") ?? "",
    "svix-signature": req.headers.get("svix-signature") ?? "",
  };

  let evt: { type: string; data: { id: string; email_addresses?: { email_address: string }[]; first_name?: string; last_name?: string } };
  try {
    const wh = new Webhook(secret);
    evt = wh.verify(payload, headers) as typeof evt;
  } catch {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  const db = getDb();

  if (evt.type === "user.created") {
    const email = evt.data.email_addresses?.[0]?.email_address ?? "";
    const name = [evt.data.first_name, evt.data.last_name].filter(Boolean).join(" ") || null;
    const [existing] = await db
      .select()
      .from(users)
      .where(eq(users.clerkId, evt.data.id))
      .limit(1);
    if (!existing) {
      const [user] = await db
        .insert(users)
        .values({ clerkId: evt.data.id, email, name })
        .returning();
      await db.insert(subscriptions).values({ userId: user.id, plan: "free", status: "active" });
      await db.insert(userPreferences).values({ userId: user.id, defaultModelId: "deepseek-chat" });
    }
  }

  return NextResponse.json({ ok: true });
}
