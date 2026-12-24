import { connectDB } from "@/lib/mongodb";
import { Order, type IOrder, type OrderStatus } from "@/models/Order";
import type { Types } from "mongoose";
import { STATUS_META } from "@/lib/order-status";
import {
  emailConfigured,
  smsConfigured,
  sendEmail,
  sendSMS,
  orderStatusEmailTemplate,
  orderStatusSmsTemplate,
} from "@/lib/notify";
import { logError } from "@/lib/logger";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://www.thetastemakerrs.com";

// Customer-facing transitions worth a notification. "paid" is already covered
// by the order confirmation, and "pending" isn't meaningful to notify about.
const FULFILMENT: OrderStatus[] = ["in_kitchen", "out_for_delivery", "delivered"];
const NOTIFY_ON: OrderStatus[] = ["in_kitchen", "out_for_delivery", "delivered", "cancelled", "refunded"];

/** Email/SMS the customer about a status, with a tracking link. Best-effort: never throws. */
export async function notifyStatus(order: Pick<IOrder, "address"> & { _id: Types.ObjectId }, status: OrderStatus) {
  if (!NOTIFY_ON.includes(status)) return;
  const orderId = order._id.toString();
  try {
    const meta = STATUS_META[status];
    const a = order.address || {};
    const trackUrl = `${SITE_URL}/track/${orderId}`;
    await Promise.all([
      emailConfigured() && a.email
        ? sendEmail({
            to: a.email,
            subject: `${meta.emoji} ${meta.label} — order #${orderId.slice(-8).toUpperCase()}`,
            html: orderStatusEmailTemplate({ id: orderId, name: a.name || "there", label: meta.label, blurb: meta.blurb, emoji: meta.emoji, trackUrl }),
          })
        : Promise.resolve(null),
      smsConfigured() && a.phone
        ? sendSMS({ to: a.phone, body: orderStatusSmsTemplate({ id: orderId, emoji: meta.emoji, label: meta.label, trackUrl }) })
        : Promise.resolve(null),
    ]);
  } catch (e) {
    logError("order-status-update:notify", e, { orderId, status });
  }
}

/**
 * Move an order to a new status: records the transition on statusHistory and,
 * for customer-facing transitions, sends an email/SMS with a tracking link.
 * Notifications are best-effort and never fail the status change.
 */
export async function updateOrderStatus(
  orderId: string,
  status: OrderStatus
): Promise<{ ok: boolean; error?: string }> {
  await connectDB();

  // Fulfilment can only advance on an order that was actually paid. "paid" and
  // "refunded" are set solely by lib/order-payment, never by hand — otherwise
  // status and paymentStatus drift apart (and /track 404s on unpaid). For the same
  // reason a paid order can't go back to "awaiting payment".
  const paymentStatus = FULFILMENT.includes(status) ? "paid" : status === "pending" ? { $in: ["unpaid", "failed"] } : { $ne: "refunded" };

  // One conditional write: a double click, or a refund landing at the same moment,
  // can't notify twice or overwrite the other change.
  const order = await Order.findOneAndUpdate(
    { _id: orderId, status: { $ne: status }, paymentStatus },
    { $set: { status }, $push: { statusHistory: { status, at: new Date() } } },
    { new: true }
  );
  if (!order) {
    const now = await Order.findById(orderId).select("status paymentStatus").lean();
    if (!now) return { ok: false, error: "Order not found" };
    if (now.status === status) return { ok: true }; // idempotent no-op
    if (now.paymentStatus === "refunded") return { ok: false, error: "This order was refunded, so its status is final." };
    return { ok: false, error: status === "pending" ? "This order is already paid." : "This order hasn't been paid yet." };
  }

  await notifyStatus(order, status);
  return { ok: true };
}
