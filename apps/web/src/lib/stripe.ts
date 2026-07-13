import Stripe from "stripe";
import type { PlanId } from "@modulon/shared";

export const stripe = process.env.STRIPE_SECRET_KEY
  ? new Stripe(process.env.STRIPE_SECRET_KEY)
  : null;

export const CREATOR_PRICE_ID = process.env.STRIPE_CREATOR_PRICE_ID ?? "";

export function planFromStripePrice(priceId: string): PlanId {
  if (priceId === CREATOR_PRICE_ID) return "creator";
  return "free";
}
