import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/mongodb";
import { Order } from "@/models/Order";
import { getCustomerFromCookies } from "@/lib/customer-server";
import { ownOrders } from "@/lib/customer";
import { logError } from "@/lib/logger";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** GET /api/account/orders/:id — one of the customer's own orders WITH custom-cake photos, for "order again". */
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const claim = await getCustomerFromCookies();
  if (!claim) return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  if (!mongoose.isValidObjectId(id)) return NextResponse.json({ error: "Order not found" }, { status: 404 });
  try {
    await connectDB();
    const o = await Order.findOne({ _id: id, ...ownOrders(claim) }).collation({ locale: "en", strength: 2 }).select("items").lean();
    if (!o) return NextResponse.json({ error: "Order not found" }, { status: 404 });
    return NextResponse.json({ items: o.items });
  } catch (e) {
    logError("account/orders/[id]", e);
    return NextResponse.json({ error: "Could not load your order." }, { status: 500 });
  }
}
