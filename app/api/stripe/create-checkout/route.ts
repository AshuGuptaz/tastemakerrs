import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import mongoose from "mongoose";
import { getStripe } from "@/lib/stripe";
import { connectDB } from "@/lib/mongodb";
import { Order } from "@/models/Order";
import { otpEnabled } from "@/lib/notify";
import { verifyCheckout, contactMatches, CHECKOUT_COOKIE } from "@/lib/checkout-token";
import { verifyCustomer, CUSTOMER_COOKIE } from "@/lib/customer-auth";
import { orderCouponStillValid } from "@/lib/coupons";
import { canStartPayment } from "@/lib/order-payable";
import { logError } from "@/lib/logger";

/**
 * POST /api/stripe/create-checkout
 * Body: { orderId: string }
 *
 * Amount is loaded from the DB (never trusted from the client). When OTP is
 * enabled the caller must present a verified checkout token whose contact
 * matches the order, binding the session to its owner. A signed-in
 * customer's session is accepted the same way /api/orders accepts it —
 * otherwise a returning customer's one-tap checkout (no re-OTP) would create
 * the order fine and then 401 right here at the payment step.
 */
export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => null);
    const orderId: string | undefined = body?.orderId;
    if (!orderId || !mongoose.isValidObjectId(orderId)) {
      return NextResponse.json({ error: "Valid orderId required" }, { status: 400 });
    }

    await connectDB();
    const order = await Order.findById(orderId);
    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }
    if (otpEnabled()) {
      const jar = await cookies();
      const address = { email: order.address.email ?? "", phone: order.address.phone ?? "" };
      const checkoutOk = contactMatches(await verifyCheckout(jar.get(CHECKOUT_COOKIE)?.value), address);
      const customer = await verifyCustomer(jar.get(CUSTOMER_COOKIE)?.value);
      const sessionOk = contactMatches(customer ? { phone: customer.phone, email: customer.email } : null, address);
      if (!checkoutOk && !sessionOk) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      }
    }
    if (order.paymentStatus === "paid") {
      return NextResponse.json({ error: "Order already paid" }, { status: 400 });
    }
    // Only an unpaid/failed, still-open order may be paid. A refunded order would
    // be charged but never re-marked paid (the webhooks only accept unpaid/failed),
    // and a cancelled order must not take money.
    if (!canStartPayment(order)) {
      return NextResponse.json({ error: "This order can no longer be paid. Please place a new order." }, { status: 400 });
    }

    const couponCheck = await orderCouponStillValid(order);
    if (!couponCheck.ok) {
      return NextResponse.json({ error: couponCheck.error }, { status: 400 });
    }

    const stripe = getStripe();
    const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
    const itemNames = (order.items || [])
      .map((i) => `${i.name ?? "Item"} × ${i.qty ?? 1}`)
      .join(", ")
      .slice(0, 500);

    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      payment_method_types: ["card"],
      line_items: [
        {
          price_data: {
            currency: "inr",
            product_data: {
              name: "The Taste Makerrs — Order",
              description: itemNames || undefined,
            },
            unit_amount: Math.round(order.total * 100),
          },
          quantity: 1,
        },
      ],
      customer_email: order.address?.email,
      metadata: { orderId },
      success_url: `${baseUrl}/order-success?id=${orderId}&session={CHECKOUT_SESSION_ID}`,
      cancel_url: `${baseUrl}/checkout`,
    });

    await Order.findByIdAndUpdate(orderId, { paymentIntentId: session.id });

    return NextResponse.json({ url: session.url });
  } catch (e: unknown) {
    logError("stripe/create-checkout", e);
    return NextResponse.json({ error: "Checkout session creation failed" }, { status: 500 });
  }
}
