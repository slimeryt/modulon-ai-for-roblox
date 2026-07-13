import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { users, subscriptions, billingEvents } from "@modulon/db";
import { stripe, planFromStripePrice } from "@/lib/stripe";
import { getDb } from "@/lib/db";

export async function POST(req: Request) {
  if (!stripe) return NextResponse.json({ error: "Stripe not configured" }, { status: 500 });

  const body = await req.text();
  const sig = req.headers.get("stripe-signature");
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!sig || !secret) return NextResponse.json({ error: "Missing signature" }, { status: 400 });

  let event;
  try {
    event = stripe.webhooks.constructEvent(body, sig, secret);
  } catch {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  const db = getDb();
  await db.insert(billingEvents).values({
    stripeEventId: event.id,
    type: event.type,
    payload: event.data.object as object,
  });

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as {
      customer: string;
      subscription: string;
      metadata?: { clerkId?: string };
    };
    const clerkId = session.metadata?.clerkId;
    if (clerkId) {
      const [user] = await db.select().from(users).where(eq(users.clerkId, clerkId)).limit(1);
      if (user) {
        await db
          .update(subscriptions)
          .set({
            stripeCustomerId: session.customer,
            stripeSubscriptionId: session.subscription,
            plan: "creator",
            status: "active",
            updatedAt: new Date(),
          })
          .where(eq(subscriptions.userId, user.id));
      }
    }
  }

  if (event.type === "customer.subscription.updated" || event.type === "customer.subscription.deleted") {
    const sub = event.data.object as {
      customer: string;
      status: string;
      items: { data: { price: { id: string } }[] };
      current_period_end: number;
    };
    const [row] = await db
      .select()
      .from(subscriptions)
      .where(eq(subscriptions.stripeCustomerId, sub.customer as string))
      .limit(1);
    if (row) {
      const priceId = sub.items.data[0]?.price.id;
      const plan = sub.status === "active" ? planFromStripePrice(priceId) : "free";
      await db
        .update(subscriptions)
        .set({
          plan: plan === "free" ? "free" : plan,
          status: sub.status === "active" ? "active" : "canceled",
          currentPeriodEnd: new Date(sub.current_period_end * 1000),
          updatedAt: new Date(),
        })
        .where(eq(subscriptions.userId, row.userId));
    }
  }

  return NextResponse.json({ received: true });
}
