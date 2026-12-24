import { NextResponse } from "next/server";
import { z } from "zod";
import mongoose from "mongoose";
import { connectDB } from "@/lib/mongodb";
import { Order } from "@/models/Order";
import { getAdminFromCookies } from "@/lib/auth-server";
import { updateOrderStatus } from "@/lib/order-status-update";
import { logError } from "@/lib/logger";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const Body = z.object({
  status: z.enum(["pending", "in_kitchen", "out_for_delivery", "delivered", "cancelled"]),
});

/** GET /api/admin/orders/:id — admin: everything needed to make and deliver one order, photos included. */
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const admin = await getAdminFromCookies();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!mongoose.isValidObjectId(id)) return NextResponse.json({ error: "Invalid order id" }, { status: 400 });
  try {
    await connectDB();
    const order = await Order.findById(id).lean();
    if (!order) return NextResponse.json({ error: "Order not found" }, { status: 404 });
    return NextResponse.json({ order });
  } catch (e) {
    logError("admin/orders/[id]/GET", e);
    return NextResponse.json({ error: "Could not load the order." }, { status: 500 });
  }
}

/** PATCH /api/admin/orders/:id — admin: advance an order's status (notifies the customer). */
export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const admin = await getAdminFromCookies();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    if (!mongoose.isValidObjectId(id)) {
      return NextResponse.json({ error: "Invalid order id" }, { status: 400 });
    }
    const { status } = Body.parse(await req.json().catch(() => null));
    const res = await updateOrderStatus(id, status);
    if (!res.ok) return NextResponse.json({ error: res.error || "Update failed" }, { status: res.error === "Order not found" ? 404 : 409 });
    return NextResponse.json({ ok: true, status });
  } catch (e: unknown) {
    if (e instanceof Error && e.name === "ZodError") {
      return NextResponse.json({ error: "Invalid status" }, { status: 400 });
    }
    logError("admin/orders/[id]/PATCH", e);
    return NextResponse.json({ error: "Could not update the order." }, { status: 500 });
  }
}
