import { NextResponse } from "next/server";
import crypto from "crypto";
import mongoose from "mongoose";
import { connectDB } from "@/lib/mongodb";
import { recordPayment } from "@/lib/order-payment";
import { logError } from "@/lib/logger";
import { matchRazorpayOrderId } from "@/lib/razorpay-order";

/**
 * POST /api/razorpay/verify
 * Body: { razorpay_order_id, razorpay_payment_id, razorpay_signature, orderId }
 *
 * Verifies the HMAC signature with constant-time comparison, cross-checks that
 * razorpay_order_id matches the order stored in DB (prevents id-swapping), then
 * marks the order as paid.
 */
export async function POST(req: Request) {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, orderId } = (await req.json().catch(() => null)) ?? {};
    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature || !orderId) {
      return NextResponse.json({ ok: false, error: "Missing payment fields" }, { status: 400 });
    }
    if (!mongoose.isValidObjectId(orderId)) {
      return NextResponse.json({ ok: false, error: "Invalid request" }, { status: 400 });
    }

    const secret = process.env.RAZORPAY_KEY_SECRET;
    if (!secret) {
      logError("razorpay/verify", new Error("RAZORPAY_KEY_SECRET is not set"));
      return NextResponse.json({ ok: false, error: "Payment verification unavailable" }, { status: 500 });
    }

    // Compute expected HMAC
    const expected = crypto
      .createHmac("sha256", secret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    // Constant-time comparison prevents timing oracle attacks
    const expectedBuf = Buffer.from(expected, "hex");
    let signatureBuf: Buffer;
    try {
      signatureBuf = Buffer.from(razorpay_signature, "hex");
    } catch {
      return NextResponse.json({ ok: false, error: "Invalid signature" }, { status: 400 });
    }
    if (
      expectedBuf.length !== signatureBuf.length ||
      !crypto.timingSafeEqual(expectedBuf, signatureBuf)
    ) {
      return NextResponse.json({ ok: false, error: "Invalid signature" }, { status: 400 });
    }

    await connectDB();

    // Cross-check that razorpay_order_id belongs to THIS order (a valid signature
    // from a different, cheaper Razorpay order must not pay for it). The match
    // accepts earlier attempts too: a late UPI payment can land on an older one.
    const result = await recordPayment(
      { _id: orderId, ...matchRazorpayOrderId(razorpay_order_id) },
      { razorpayPaymentId: razorpay_payment_id }
    );
    if (result !== "paid") {
      return NextResponse.json({ ok: false, error: "Invalid request" }, { status: 400 });
    }

    return NextResponse.json({ ok: true });
  } catch (e: unknown) {
    logError("razorpay/verify", e);
    return NextResponse.json({ ok: false, error: "Verification failed" }, { status: 500 });
  }
}
