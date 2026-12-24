"use client";

import { Fragment, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { formatINR } from "@/lib/format";
import { customSummary, scheduleText } from "@/lib/order-details";

type Order = {
  _id: string;
  total: number;
  status: string;
  paymentStatus: string;
  paymentMethod: string;
  createdAt: string;
  address: { name: string; phone: string; email?: string; street?: string; city: string; state?: string; pincode?: string; notes?: string };
  items: { name: string; qty: number; custom?: { image?: string } }[];
  fulfillment?: { date?: string; slot?: string };
  coupon?: string | null;
  gift?: { isGift: boolean; recipientName?: string; recipientPhone?: string; message?: string; hidePrices?: boolean };
};

/** What the kitchen and the driver need. Cake photos are only in the full order, so they load when it's opened. */
function Details({ order }: { order: Order }) {
  const [photos, setPhotos] = useState<string[]>([]);
  useEffect(() => {
    if (!order.items.some((i) => i.custom)) return;
    fetch(`/api/admin/orders/${order._id}`)
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d: { order: Order }) => setPhotos(d.order.items.map((i) => i.custom?.image ?? "").filter((x) => x.startsWith("data:image/"))))
      .catch(() => toast.error("Couldn't load the cake photo."));
  }, [order]);

  const a = order.address;
  const rows: [string, string | undefined][] = [
    ["Deliver to", [a.name, a.street, a.city, a.state, a.pincode].filter(Boolean).join(", ")],
    ["Phone", a.phone],
    ["Email", a.email],
    ["Notes", a.notes],
    ["Gift for", order.gift?.isGift ? [order.gift.recipientName, order.gift.recipientPhone].filter(Boolean).join(", ") : ""],
    ["Gift message", order.gift?.message],
    ["Coupon", order.coupon ?? ""],
  ];
  return (
    <div className="grid gap-6 md:grid-cols-2">
      <div>
        {order.items.map((i, n) => (
          <p key={n} className="mb-2">
            <strong>{i.qty} × {i.name}</strong>
            {i.custom && <><br />{customSummary(i)}</>}
          </p>
        ))}
        {photos.map((src, n) => (
          <a key={n} href={src} download={`cake-${order._id.slice(-8)}-${n + 1}`} className="mt-2 inline-block">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={src} alt="Photo to print on the cake" className="max-h-56 rounded-lg" />
          </a>
        ))}
        {order.paymentStatus === "paid" && (
          <p className="mt-3"><Link href={`/invoice/${order._id}`} className="font-semibold text-flame underline">Invoice</Link></p>
        )}
      </div>
      <dl className="grid content-start gap-x-4 gap-y-1.5" style={{ gridTemplateColumns: "auto 1fr" }}>
        {rows.filter(([, v]) => v).map(([k, v]) => (
          <Fragment key={k}><dt className="text-cocoa/60">{k}</dt><dd className="font-semibold">{v}</dd></Fragment>
        ))}
      </dl>
    </div>
  );
}

const STATUSES = ["pending", "paid", "in_kitchen", "out_for_delivery", "delivered", "cancelled", "refunded"];

export default function AdminOrders() {
  const router = useRouter();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState<string | null>(null);
  const [open, setOpen] = useState<string | null>(null);
  const [showUnpaid, setShowUnpaid] = useState(false);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);

  const updateStatus = async (id: string, status: string) => {
    const before = orders.find((o) => o._id === id)?.status;
    setSaving(id);
    setOrders((os) => os.map((o) => (o._id === id ? { ...o, status } : o))); // optimistic
    try {
      const r = await fetch(`/api/admin/orders/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (!r.ok) throw new Error((await r.json().catch(() => null))?.error);
    } catch (e) {
      setOrders((os) => os.map((o) => (o._id === id && before ? { ...o, status: before } : o))); // rollback just this one
      toast.error((e instanceof Error && e.message) || "Couldn't update the order.");
    } finally {
      setSaving(null);
    }
  };

  const load = useCallback(() => {
    setLoading(true);
    fetch(`/api/orders?page=${page}${showUnpaid ? "" : "&view=paid"}`)
      .then(async (r) => {
        if (r.status === 401) {
          router.push("/admin/login");
          return null;
        }
        if (!r.ok) throw new Error();
        return r.json();
      })
      .then((d) => { setOrders(d?.orders ?? []); setPages(d?.pages || 1); })
      // An outage must not look like "no orders".
      .catch(() => toast.error("Couldn't load orders. Please refresh."))
      .finally(() => setLoading(false));
  }, [router, page, showUnpaid]);

  useEffect(load, [load]);

  return (
    <section className="bg-cream-50 py-12">
      <div className="container-x">
        <Link href="/admin" className="text-sm text-cocoa/60 hover:text-flame">← Back</Link>
        <h1 className="display text-[clamp(2rem,5vw,3.5rem)]">ORDERS</h1>
        <label className="mt-4 inline-flex items-center gap-2 text-sm">
          <input type="checkbox" checked={showUnpaid} onChange={(e) => { setShowUnpaid(e.target.checked); setPage(1); }} className="accent-flame" />
          Also show checkouts that were never paid for
        </label>

        {loading ? (
          <p className="mt-8 text-cocoa/60">Loading...</p>
        ) : orders.length === 0 ? (
          <p className="mt-8 text-cocoa/60">No orders yet.</p>
        ) : (
          <div className="card mt-8 overflow-x-auto">
            <table className="w-full min-w-[860px] text-sm">
              <thead className="bg-cream-100 text-left text-xs uppercase">
                <tr>
                  <th className="p-3">Order</th>
                  <th className="p-3">Customer</th>
                  <th className="p-3">Deliver</th>
                  <th className="p-3">Items</th>
                  <th className="p-3">Total</th>
                  <th className="p-3">Payment</th>
                  <th className="p-3">Status</th>
                  <th className="p-3">Ordered</th>
                  <th className="p-3"></th>
                </tr>
              </thead>
              <tbody>
                {orders.map((o, i) => (
                  <Fragment key={o._id}>
                  <tr className={i % 2 ? "bg-cream-50" : ""}>
                    <td className="p-3 font-mono text-xs">{o._id.slice(-8)}</td>
                    <td className="p-3">
                      <div className="font-semibold">{o.address.name}</div>
                      <div className="text-xs text-cocoa/60">{o.address.phone} · {o.address.city}</div>
                      {o.gift?.isGift && (
                        <div className="mt-1 text-xs font-semibold text-flame">
                          🎁 Gift{o.gift.recipientName ? ` for ${o.gift.recipientName}` : ""}
                          {o.gift.hidePrices && <span className="ml-1 rounded-pill bg-flame/10 px-1.5 py-0.5">hide price on slip</span>}
                        </div>
                      )}
                    </td>
                    <td className="p-3 text-xs font-semibold">{scheduleText(o.fulfillment) || "Not chosen"}</td>
                    <td className="p-3 text-xs">{o.items.map((it) => `${it.name} ×${it.qty}`).join(", ")}</td>
                    <td className="p-3 font-display text-lg">{formatINR(o.total)}</td>
                    <td className="p-3"><span className={`rounded-pill px-2 py-0.5 text-xs ${o.paymentStatus === "paid" ? "bg-flame/10 text-flame" : "bg-cocoa-50 text-cocoa/60"}`}>{o.paymentStatus} · {o.paymentMethod}</span></td>
                    <td className="p-3">
                      <select
                        value={o.status}
                        disabled={saving === o._id}
                        onChange={(e) => updateStatus(o._id, e.target.value)}
                        aria-label="Order status"
                        className="rounded-lg border border-line bg-white px-2 py-1 text-xs capitalize focus:border-flame focus:outline-none disabled:opacity-50"
                      >
                        {STATUSES.map((s) => (
                          <option key={s} value={s} disabled={(s === "paid" || s === "refunded") && o.status !== s}>{s.replaceAll("_", " ")}</option>
                        ))}
                      </select>
                    </td>
                    <td className="p-3 text-xs text-cocoa/60">{new Date(o.createdAt).toLocaleString("en-IN")}</td>
                    <td className="p-3">
                      <button onClick={() => setOpen(open === o._id ? null : o._id)} aria-expanded={open === o._id} className="font-semibold text-flame hover:underline">
                        {open === o._id ? "Close" : "Details"}
                      </button>
                    </td>
                  </tr>
                  {open === o._id && <tr><td colSpan={9} className="border-y border-line bg-white p-5"><Details order={o} /></td></tr>}
                  </Fragment>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {pages > 1 && (
          <div className="mt-5 flex items-center gap-4 text-sm">
            <button className="btn-line" disabled={page === 1 || loading} onClick={() => setPage(page - 1)}>Newer</button>
            <span>Page {page} of {pages}</span>
            <button className="btn-line" disabled={page >= pages || loading} onClick={() => setPage(page + 1)}>Older</button>
          </div>
        )}
      </div>
    </section>
  );
}
