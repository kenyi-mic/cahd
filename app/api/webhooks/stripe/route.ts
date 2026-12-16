import Stripe from "stripe";
import { db } from "@/lib/private";
export async function POST(request: Request) {
  const key = process.env.STRIPE_SECRET_KEY,
    secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!key || !secret) return new Response(null, { status: 503 });
  const stripe = new Stripe(key);
  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(
      await request.text(),
      request.headers.get("stripe-signature") || "",
      secret,
    );
  } catch {
    return new Response(null, { status: 400 });
  }
  if (
    event.type === "checkout.session.completed" ||
    event.type === "checkout.session.async_payment_succeeded"
  ) {
    const session = event.data.object;
    if (
      session.metadata?.source === "cahd-donation" &&
      session.payment_status === "paid" &&
      session.currency === "usd" &&
      session.amount_total &&
      session.amount_total >= 100 &&
      session.amount_total <= 1000000
    ) {
      try {
        await db().execute(
          "INSERT INTO donations(checkout_id,event_id,amount_cents,currency) VALUES (?,?,?,?) ON DUPLICATE KEY UPDATE checkout_id=checkout_id",
          [session.id, event.id, session.amount_total, session.currency],
        );
      } catch {
        return new Response(null, { status: 503 });
      }
    }
  }
  return Response.json({ received: true });
}
