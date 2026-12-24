import { NextResponse } from "next/server";
import crypto from "crypto";
import { connectDB } from "@/lib/mongodb";
import { Order } from "@/models/Order";
import { recordPayment, recordRefund } from "@/lib/order-payment";
import { logError, logWarn } from "@/lib/logger";
import { matchRazorpayOrderId } from "@/lib/razorpay-order";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * POST /api/razorpay/webhook
 * Wire this URL in Razorpay Dashboard → Settings → Webhooks.
 * Subscribe to: payment.captured, payment.failed, refund.processed.
 *
 * Server-to-server confirmation, independent of the customer's browser.
 * Without this, a payment only gets marked "paid" if the customer's tab
 * stays open long enough for /api/razorpay/verify's client-side handler to
 * fire — closing the tab right after paying left the order "unpaid" forever
 * despite Razorpay having actually collected the money, with no way to
 * reconcile it after the fact.
 */
export async function POST(req: Request) {
  const sig = req.headers.get("x-razorpay-signature");
  const whSecret = process.env.RAZORPAY_WEBHOOK_SECRET;
  if (!whSecret) {
    // Config error: with no secret EVERY webhook 400s, so payments made with a
    // closed tab never reconcile. Must page someone, not fail silently.
    logError("razorpay/webhook", new Error("RAZORPAY_WEBHOOK_SECRET is not set — webhooks are being rejected"));
    return NextResponse.json({ error: "missing signature/secret" }, { status: 400 });
  }
  if (!sig) {
    logWarn("razorpay/webhook", "request without x-razorpay-signature (probe?)");
    return NextResponse.json({ error: "missing signature/secret" }, { status: 400 });
  }

  const body = await req.text();

  // Razorpay's documented webhook formula: hmac_sha256(raw body, webhook secret),
  // hex-encoded. Same constant-time comparison pattern as /api/razorpay/verify.
  const expected = crypto.createHmac("sha256", whSecret).update(body).digest("hex");
  const expectedBuf = Buffer.from(expected, "hex");
  let sigBuf: Buffer;
  try {
    sigBuf = Buffer.from(sig, "hex");
  } catch {
    return NextResponse.json({ error: "invalid signature" }, { status: 400 });
  }
  if (expectedBuf.length !== sigBuf.length || !crypto.timingSafeEqual(expectedBuf, sigBuf)) {
    // Most likely cause in production: dashboard webhook secret != RAZORPAY_WEBHOOK_SECRET
    // (every real payment webhook then fails). Sentry groups repeats, so a bot can't flood alerts.
    logError("razorpay/webhook", new Error("invalid webhook signature — check RAZORPAY_WEBHOOK_SECRET matches the dashboard"));
    return NextResponse.json({ error: "invalid signature" }, { status: 400 });
  }

  let event: any;
  try {
    event = JSON.parse(body);
  } catch {
    return NextResponse.json({ error: "invalid payload" }, { status: 400 });
  }

  // A DB failure here must be logged AND answered 500 so the provider retries —
  // an uncaught throw would skip our logger, and a missed payment goes unnoticed.
  try {
    await connectDB();

    switch (event.event) {
      case "payment.captured": {
        const payment = event.payload?.payment?.entity;
        const razorpayOrderId = payment?.order_id;
        const razorpayPaymentId = payment?.id;
        if (razorpayOrderId && razorpayPaymentId) {
          // Match ANY attempt's Razorpay order id: money collected on an older retry must still count.
          const result = await recordPayment(matchRazorpayOrderId(razorpayOrderId), { razorpayPaymentId });
          if (result === "none") {
            // Money was captured but no order carries this id: needs a human.
            logError("razorpay/webhook", new Error("payment.captured matches no order — reconcile or refund"), {
              razorpayOrderId, razorpayPaymentId,
            });
          }
        }
        break;
      }
      case "payment.failed": {
        const payment = event.payload?.payment?.entity;
        const razorpayOrderId = payment?.order_id;
        if (razorpayOrderId) {
          // Only downgrade a still-unpaid order — if payment.captured already
          // arrived (or the customer retried, which overwrites razorpayOrderId
          // on the order with a fresh one), this correctly becomes a no-op.
          await Order.findOneAndUpdate(
            { razorpayOrderId, paymentStatus: "unpaid" },
            { paymentStatus: "failed" }
          );
        }
        break;
      }
      // Razorpay has no "payment.refunded" event; refunds arrive as refund.* and carry
      // the parent payment. "processed" (not "created") = the money actually went back.
      case "refund.processed": {
        const payment = event.payload?.payment?.entity;
        const razorpayPaymentId = payment?.id ?? event.payload?.refund?.entity?.payment_id;
        // Only mark fully refunded — a partial refund must not drop the order
        // out of fulfillment (same rule as the Stripe refund handler).
        const fullyRefunded =
          payment?.refund_status === "full" ||
          (payment?.amount > 0 && (payment?.amount_refunded ?? 0) >= payment.amount); // no amount → not proof of a full refund
        if (razorpayPaymentId && fullyRefunded) await recordRefund({ razorpayPaymentId });
        break;
      }
    }
  } catch (e) {
    logError("razorpay/webhook", e, { phase: "db", event: event.event });
    return NextResponse.json({ error: "temporary failure" }, { status: 500 });
  }

  return NextResponse.json({ status: "ok" });
}
