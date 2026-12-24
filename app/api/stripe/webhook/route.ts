import { NextResponse } from "next/server";
import type Stripe from "stripe";
import mongoose from "mongoose";
import { getStripe } from "@/lib/stripe";
import { connectDB } from "@/lib/mongodb";
import { recordPayment, recordRefund } from "@/lib/order-payment";
import { logError, logWarn } from "@/lib/logger";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * POST /api/stripe/webhook
 * Wire this URL in Stripe Dashboard → Developers → Webhooks.
 * Subscribe to: checkout.session.completed, charge.refunded.
 */
export async function POST(req: Request) {
  const sig = req.headers.get("stripe-signature");
  const whSecret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!whSecret) {
    logError("stripe/webhook", new Error("STRIPE_WEBHOOK_SECRET is not set — webhooks are being rejected"));
    return NextResponse.json({ error: "missing signature/secret" }, { status: 400 });
  }
  if (!sig) {
    logWarn("stripe/webhook", "request without stripe-signature (probe?)");
    return NextResponse.json({ error: "missing signature/secret" }, { status: 400 });
  }
  const stripe = getStripe();
  const body = await req.text();

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(body, sig, whSecret);
  } catch (e: unknown) {
    // Most likely cause in production: dashboard signing secret != STRIPE_WEBHOOK_SECRET.
    logError("stripe/webhook", e instanceof Error ? e : new Error(String(e)), { phase: "signature" });
    return NextResponse.json({ error: "invalid signature" }, { status: 400 });
  }

  // A DB failure here must be logged AND answered 500 so the provider retries —
  // an uncaught throw would skip our logger, and a missed payment goes unnoticed.
  try {
    await connectDB();

    switch (event.type) {
      case "checkout.session.completed": {
        const s = event.data.object as Stripe.Checkout.Session;
        // Only mark paid when Stripe has actually collected the money.
        // Async payment methods (e.g. bank transfer) complete the session before
        // funds clear; guard against marking as paid prematurely.
        if (s.payment_status !== "paid") break;
        const orderId = s.metadata?.orderId;
        if (orderId && mongoose.isValidObjectId(orderId)) {
          const result = await recordPayment({ _id: orderId }, { paymentIntentId: s.payment_intent as string });
          if (result === "none") {
            logError("stripe/webhook", new Error("checkout.session.completed matches no order — reconcile or refund"), {
              orderId, paymentIntent: s.payment_intent,
            });
          }
        } else {
          logError("stripe/webhook", new Error("paid checkout session has no valid orderId metadata — reconcile or refund"), {
            sessionId: s.id, paymentIntent: s.payment_intent,
          });
        }
        break;
      }
      case "charge.refunded": {
        // Charge objects do NOT inherit checkout.session metadata — look up the
        // order via paymentIntentId (stored in the paid webhook above).
        const c = event.data.object as Stripe.Charge;
        const piId = typeof c.payment_intent === "string" ? c.payment_intent : null;
        // Only mark the order fully refunded on a FULL refund. A partial refund
        // (e.g. ₹100 goodwill on a ₹2000 order) must not drop the whole order out
        // of fulfillment — the customer still paid the balance.
        const fullyRefunded = c.refunded === true || (c.amount_refunded ?? 0) >= (c.amount ?? 0);
        if (piId && fullyRefunded) await recordRefund({ paymentIntentId: piId });
        break;
      }
    }
  } catch (e) {
    logError("stripe/webhook", e, { phase: "db", event: event.type });
    return NextResponse.json({ error: "temporary failure" }, { status: 500 });
  }

  return NextResponse.json({ received: true });
}
