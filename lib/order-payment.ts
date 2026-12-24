import type { FilterQuery } from "mongoose";
import { Order, type IOrder } from "@/models/Order";
import { sendOrderConfirmation, notifyStaffOfOrder } from "@/lib/order-confirmation";
import { notifyStatus } from "@/lib/order-status-update";
import { logError } from "@/lib/logger";

/**
 * The ONLY code that moves money state on an order, shared by /razorpay/verify,
 * /razorpay/create-order (reconcile) and both webhooks, so the rules can't drift:
 *   - only an unpaid/failed order can become paid, so a replayed proof can never
 *     undo a refund;
 *   - every transition is written to statusHistory (the tracking page's times);
 *   - a late payment on an order the shop already cancelled is recorded, but the
 *     order stays cancelled and we are alerted to refund it.
 */

type PaymentRef = { razorpayPaymentId: string } | { paymentIntentId: string };

/** "paid": the money is on record (now or before). "refunded": already refunded. "none": no such order. */
export type PaymentResult = "paid" | "refunded" | "none";

export async function recordPayment(match: FilterQuery<IOrder>, ref: PaymentRef): Promise<PaymentResult> {
  const open = { ...match, paymentStatus: { $in: ["unpaid", "failed"] } };

  const paid = await Order.findOneAndUpdate(
    { ...open, status: { $ne: "cancelled" } },
    { $set: { paymentStatus: "paid", status: "paid", ...ref }, $push: { statusHistory: { status: "paid", at: new Date() } } },
    { new: true }
  );
  if (paid) {
    await Promise.all([sendOrderConfirmation(paid._id.toString()), notifyStaffOfOrder(paid)]);
    return "paid";
  }

  const cancelled = await Order.findOneAndUpdate(open, { $set: { paymentStatus: "paid", ...ref } }, { new: true });
  if (cancelled) {
    logError("order-payment", new Error("payment received for a CANCELLED order: refund it"), { orderId: cancelled._id.toString(), ...ref });
    return "paid";
  }

  const existing = await Order.findOne(match).select("paymentStatus razorpayPaymentId paymentIntentId").lean();
  if (!existing) return "none";
  if (existing.paymentStatus !== "paid") return "refunded";

  const [field, id] = Object.entries(ref)[0] as [keyof typeof existing & ("razorpayPaymentId" | "paymentIntentId"), string];
  if (existing[field] && existing[field] !== id) {
    logError("order-payment", new Error("order was paid TWICE: refund the second payment"), { orderId: existing._id.toString(), second: id });
  } else {
    // Same payment reported again (browser + webhook). If the first confirmation
    // couldn't be delivered this is the retry; otherwise it's a no-op.
    await sendOrderConfirmation(existing._id.toString());
  }
  return "paid";
}

/** Mark a FULLY refunded order and tell the customer. Safe to call repeatedly. */
export async function recordRefund(match: FilterQuery<IOrder>): Promise<void> {
  const order = await Order.findOneAndUpdate(
    { ...match, paymentStatus: { $ne: "refunded" } },
    { $set: { paymentStatus: "refunded", status: "refunded" }, $push: { statusHistory: { status: "refunded", at: new Date() } } },
    { new: true }
  );
  if (order) await notifyStatus(order, "refunded");
}
