import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { Order } from "@/models/Order";
import { getCustomerFromCookies } from "@/lib/customer-server";
import { ownOrders } from "@/lib/customer";
import { logError } from "@/lib/logger";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * GET /api/account/orders — this customer's order history.
 * See `ownOrders` for which orders those are.
 */
export async function GET() {
  const claim = await getCustomerFromCookies();
  if (!claim) return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  try {
    await connectDB();
    // Custom-cake photos are megabytes each: left out here, fetched per order by
    // /api/account/orders/:id when it's reordered.
    const orders = await Order.find({ ...ownOrders(claim), paymentStatus: { $ne: "unpaid" } }, { "items.custom.image": 0 })
      .sort({ createdAt: -1 })
      .limit(50)
      // Case-insensitive: orders placed before emails were normalised may be mixed-case.
      .collation({ locale: "en", strength: 2 })
      .lean();

    return NextResponse.json({
      orders: orders.map((o) => ({
        id: o._id.toString(),
        items: (o.items ?? []).map((i) => ({ name: i.name, qty: i.qty, price: i.price, variant: i.variant, productId: i.productId, custom: i.custom })),
        subtotal: o.subtotal,
        delivery: o.delivery,
        discount: o.discount,
        total: o.total,
        status: o.status,
        paymentStatus: o.paymentStatus,
        createdAt: o.createdAt,
      })),
    });
  } catch (e) {
    logError("account/orders", e);
    return NextResponse.json({ error: "Could not load your orders." }, { status: 500 });
  }
}
