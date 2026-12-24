import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { connectDB } from "@/lib/mongodb";
import { Order } from "@/models/Order";
import { z } from "zod";
import { ItemsSchema, AddressSchema } from "@/lib/order-schema";
import { getAdminFromCookies } from "@/lib/auth-server";
import { otpEnabled } from "@/lib/notify";
import { verifyCheckout, contactMatches, CHECKOUT_COOKIE } from "@/lib/checkout-token";
import { verifyCustomer, CUSTOMER_COOKIE } from "@/lib/customer-auth";
import { authoritativeItem, UnavailableItem } from "@/lib/order-items";
import { computeTotals, type CouponRule } from "@/lib/pricing";
import { evaluateCoupon } from "@/lib/coupons";
import { isValidDeliveryDate, isSlotId, isSlotBookable } from "@/lib/fulfillment";
import { rateLimit, clientIp } from "@/lib/rate-limit";
import { logError } from "@/lib/logger";

export const runtime = "nodejs";

const GiftSchema = z.object({
  isGift: z.boolean().optional().default(false),
  recipientName: z.string().max(80).optional().default(""),
  recipientPhone: z.string().max(20).optional().default(""),
  message: z.string().max(500).optional().default(""),
  hidePrices: z.boolean().optional().default(false),
});

const FulfillmentSchema = z.object({
  date: z.string().max(20).optional().default(""),
  slot: z.string().max(30).optional().default(""),
});

// Client no longer sends prices — server computes them from the catalog.
const Body = z.object({
  items: ItemsSchema,
  address: AddressSchema,
  gift: GiftSchema.optional(),
  fulfillment: FulfillmentSchema.optional(),
  coupon: z.string().max(40).nullable().optional(),
  paymentMethod: z.enum(["razorpay", "stripe"]),
});

/**
 * POST /api/orders  — create a pending order; payment is finalized in /razorpay or /stripe routes.
 * GET  /api/orders  — admin only: list orders (paginated).
 */
export async function POST(req: Request) {
  try {
    // Cross-instance rate limit (shared MongoDB store) — caps order-creation
    // spam per IP even when OTP is disabled. Fails open if the limiter errors.
    const rl = await rateLimit(`order:${clientIp(req)}`, { limit: 20, windowMs: 60_000 });
    if (!rl.allowed) {
      return NextResponse.json(
        { error: "Too many requests. Please slow down." },
        { status: 429, headers: { "Retry-After": String(rl.retryAfter) } }
      );
    }

    const body = Body.parse(await req.json().catch(() => null));

    // A signed-in customer's session doubles as checkout proof (they proved the
    // channel via OTP at sign-in), so a returning customer checks out in one tap
    // with no re-OTP. Fall back to the short-lived checkout token otherwise.
    const jar = await cookies();
    const customer = await verifyCustomer(jar.get(CUSTOMER_COOKIE)?.value);

    if (otpEnabled()) {
      const checkoutOk = contactMatches(
        await verifyCheckout(jar.get(CHECKOUT_COOKIE)?.value),
        body.address
      );
      const sessionOk = contactMatches(
        customer ? { phone: customer.phone, email: customer.email } : null,
        body.address
      );
      if (!checkoutOk && !sessionOk) {
        return NextResponse.json({ error: "Please verify your contact with the OTP before ordering." }, { status: 401 });
      }
    }

    // Server-side price authority: client names and prices are ignored (lib/order-items).
    const pricedItems = body.items.map(authoritativeItem);

    const subtotal = pricedItems.reduce((s, i) => s + i.price * i.qty, 0);
    // Delivery + coupon come from the shared pricing authority (lib/pricing) —
    // identical to the checkout UI, so the client can neither invent a discount
    // nor see a total different from what we charge.
    // The coupon is evaluated against the DB (active, dates, usage limit, minimum,
    // first-order-only / once-per-contact — matched on phone OR email so a new email
    // can't reset it; only PAID orders count, so an abandoned checkout doesn't burn
    // a code). A code that doesn't apply is a clear 400, not a silent ₹0 that would
    // surface as a confusing "prices changed" at the client's total reconciliation.
    const rawCoupon = (body.coupon || "").trim();
    let rules: CouponRule[] = [];
    if (rawCoupon) {
      const verdict = await evaluateCoupon(rawCoupon, subtotal, { phone: body.address.phone, email: body.address.email });
      if (!verdict.ok) {
        return NextResponse.json({ error: `${verdict.error} Remove the code to continue.` }, { status: 400 });
      }
      rules = [verdict.rule];
    }
    const { delivery, discount, total, coupon } = computeTotals(subtotal, rawCoupon, rules);

    // Optional delivery schedule — validated against the shared authority so a
    // forged slot / out-of-range date can't be stored. A partial/invalid
    // schedule is a clean 400 (the UI only ever sends complete, valid values).
    let fulfillment: { date: string; slot: string } | undefined;
    if (body.fulfillment?.date || body.fulfillment?.slot) {
      const { date, slot } = body.fulfillment;
      if (!isValidDeliveryDate(date) || !isSlotId(slot)) {
        return NextResponse.json({ error: "Please choose a valid delivery date and time slot." }, { status: 400 });
      }
      // Same-day rule (before noon IST, slot ≥2h away; no past dates). 15 min of
      // grace so a customer who picked a valid slot and then took a while to
      // pay isn't rejected at the very last step.
      if (!isSlotBookable(date, slot, new Date(), 15)) {
        return NextResponse.json(
          { error: "That delivery slot is no longer available — please choose another time or date." },
          { status: 400 }
        );
      }
      fulfillment = { date, slot };
    }

    // Gift metadata — persisted only when it's actually a gift; the fields are
    // display-only (they don't affect price) so we just trim + cap them.
    const gift =
      body.gift?.isGift
        ? {
            isGift: true,
            recipientName: (body.gift.recipientName || "").slice(0, 80),
            recipientPhone: (body.gift.recipientPhone || "").replace(/\D/g, "").slice(0, 15),
            message: (body.gift.message || "").slice(0, 500),
            hidePrices: !!body.gift.hidePrices,
          }
        : undefined;

    await connectDB();
    const order = await Order.create({
      customerId: customer?.cid ?? null,
      items: pricedItems,
      address: body.address,
      gift,
      fulfillment,
      coupon,
      paymentMethod: body.paymentMethod,
      subtotal,
      delivery,
      discount,
      total,
      status: "pending",
      paymentStatus: "unpaid",
    });
    // Return the authoritative totals so the client can reconcile them against
    // what it displayed (catches stale cart prices before opening the payment
    // modal) — see checkout/page.tsx.
    return NextResponse.json({ id: order._id.toString(), ok: true, subtotal, delivery, discount, total });
  } catch (e: unknown) {
    if (e instanceof Error && e.name === "ZodError") {
      return NextResponse.json({ error: "Invalid request data" }, { status: 400 });
    }
    // Client-caused rejections (bad/unknown item) are 400; anything else is an
    // infra failure (DB down, etc.) and must be 503 so a transient outage isn't
    // reported to the customer as a bad request.
    if (e instanceof UnavailableItem) {
      return NextResponse.json({ error: "One or more items are no longer available." }, { status: 400 });
    }
    logError("orders/POST", e);
    return NextResponse.json({ error: "Could not create order. Please try again." }, { status: 503 });
  }
}

// parseInt("abc") is NaN, and Math.max/min propagate NaN rather than
// ignoring it — so a non-numeric ?page=/?limit= used to reach Mongo's
// skip()/limit() as NaN instead of falling back to the default.
function intParam(raw: string | null, fallback: number): number {
  const n = raw ? parseInt(raw, 10) : NaN;
  return Number.isFinite(n) ? n : fallback;
}

export async function GET(req: Request) {
  const admin = await getAdminFromCookies();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const { searchParams } = new URL(req.url);
    const page = Math.max(1, intParam(searchParams.get("page"), 1));
    const limit = Math.min(50, Math.max(1, intParam(searchParams.get("limit"), 50)));
    const skip = (page - 1) * limit;
    // ?view=paid hides checkouts that were started but never paid for
    const filter = searchParams.get("view") === "paid" ? { paymentStatus: { $in: ["paid", "refunded"] } } : {};

    await connectDB();
    const [orders, total] = await Promise.all([
      // Custom-cake photos (up to 2MB each) would push this past Vercel's 4.5MB
      // response limit; the full order is at /api/admin/orders/:id.
      Order.find(filter, { "items.custom.image": 0 }).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      Order.countDocuments(filter),
    ]);
    return NextResponse.json({ orders, total, page, pages: Math.ceil(total / limit) });
  } catch (e) {
    logError("orders/GET", e);
    return NextResponse.json({ error: "Could not load orders." }, { status: 500 });
  }
}
