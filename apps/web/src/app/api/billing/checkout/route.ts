import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { subscriptions } from "@modulon/db";
import { requireDbUser } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { stripe, CREATOR_PRICE_ID } from "@/lib/stripe";

export async function POST() {
  try {
    if (!stripe || !CREATOR_PRICE_ID) {
      return NextResponse.json({ error: "Billing not configured" }, { status: 503 });
    }

    const user = await requireDbUser();
    const db = getDb();
    const [sub] = await db
      .select()
      .from(subscriptions)
      .where(eq(subscriptions.userId, user.id))
      .limit(1);

    let customerId = sub?.stripeCustomerId;
    if (!customerId) {
      const customer = await stripe.customers.create({
        email: user.email,
        metadata: { userId: user.id, clerkId: user.clerkId },
      });
      customerId = customer.id;
      await db
        .update(subscriptions)
        .set({ stripeCustomerId: customerId, updatedAt: new Date() })
        .where(eq(subscriptions.userId, user.id));
    }

    const session = await stripe.checkout.sessions.create({
      customer: customerId,
      mode: "subscription",
      line_items: [{ price: CREATOR_PRICE_ID, quantity: 1 }],
      success_url: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard/billing?success=1`,
      cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard/billing?canceled=1`,
      metadata: { clerkId: user.clerkId },
    });

    return NextResponse.json({ url: session.url });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Checkout failed";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
