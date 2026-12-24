"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { useCart } from "@/context/CartContext";
import { PRODUCTS } from "@/lib/products";
import { orderPhoto } from "@/lib/order-photo";
import { priceCustomCake, customCakeName, type CustomCakeSpec } from "@/lib/custom-cake";
import { formatINR } from "@/lib/format";
import { STATUS_META, isCancelledLike } from "@/lib/order-status";
import type { OrderStatus } from "@/models/Order";

type OrderItem = { name: string; qty: number; price: number; variant?: string; productId?: string; custom?: unknown };
type OrderRow = {
  id: string;
  items: OrderItem[];
  subtotal: number;
  delivery: number;
  discount: number;
  total: number;
  status: OrderStatus;
  paymentStatus: string;
  createdAt: string;
};

const CUSTOM_IMG = "https://images.unsplash.com/photo-1517427294546-5aa121f68e8a?auto=format&fit=crop&w=900&q=80";

export default function OrderHistory() {
  const [orders, setOrders] = useState<OrderRow[] | null>(null);
  const [error, setError] = useState(false);
  const { add } = useCart();
  const router = useRouter();

  useEffect(() => {
    fetch("/api/account/orders", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d) => setOrders(d.orders ?? []))
      .catch(() => setError(true));
  }, []);

  const reorder = async (order: OrderRow) => {
    let items = order.items;
    if (items.some((i) => i.custom)) {
      // The list leaves out custom-cake photos; without one the cake would come
      // back cheaper and with no picture to print.
      const full = await fetch(`/api/account/orders/${order.id}`).then((r) => (r.ok ? r.json() : null)).catch(() => null);
      if (!full) {
        toast.error("Couldn't load that order. Please try again.");
        return;
      }
      items = full.items;
    }
    let added = 0;
    let skipped = 0;
    items.forEach((i, idx) => {
      if (i.custom) {
        // Re-derive from the live pricing formula, same as the catalog branch
        // below — otherwise a reordered custom cake carries its historical
        // price all the way to checkout and spuriously trips the "prices have
        // changed" reconciliation at submit even when nothing actually did.
        const c = i.custom as Record<string, unknown>;
        const spec: CustomCakeSpec = {
          base: typeof c.base === "string" ? c.base : null,
          flavor: typeof c.flavor === "string" ? c.flavor : undefined,
          weight: typeof c.weight === "string" ? c.weight : undefined,
          shape: typeof c.shape === "string" ? c.shape : undefined,
          eggless: c.eggless === true,
          hasImage: Boolean(c.image),
        };
        add(
          {
            id: `custom-${order.id}-${idx}`,
            slug: "custom-cake",
            name: customCakeName(spec),
            price: priceCustomCake(spec),
            image: CUSTOM_IMG,
            custom: i.custom as Record<string, unknown>,
          },
          i.qty
        );
        added++;
        return;
      }
      const p = PRODUCTS.find((pp) => pp.id === i.productId || pp.slug === i.productId);
      if (!p) {
        skipped++;
        return;
      }
      // Re-price from the live catalog so the cart shows today's price, not the
      // historical one — the server would reprice it anyway.
      add({ id: p.id, slug: p.slug, name: p.name, price: p.price, image: p.image, variant: i.variant }, i.qty);
      added++;
    });

    if (added === 0) {
      toast.error("Those items are no longer available.");
      return;
    }
    toast.success(skipped ? `Added ${added} item${added > 1 ? "s" : ""}. ${skipped} no longer available` : "Added to your cart!");
    router.push("/cart");
  };

  if (error) {
    return <p className="text-sm text-ink-mut">Couldn&apos;t load your orders right now. Please refresh.</p>;
  }

  if (orders === null) {
    return (
      <div className="space-y-3">
        {[0, 1].map((i) => (
          <div key={i} className="h-28 animate-pulse rounded-2xl bg-cream-100" />
        ))}
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <>
        <p className="t-lead">No orders yet. Your first cake is waiting.</p>
        <Link href="/menu" className="btn-accent mt-6">Browse the menu</Link>
      </>
    );
  }

  return (
    <ul className="border-t border-cocoa/15">
      {orders.map((o) => {
        const photo = orderPhoto(o.items);
        const link = "focus-ring rounded py-2 font-semibold text-cocoa underline decoration-butter decoration-2 underline-offset-4 hover:decoration-cocoa";
        return (
          <li key={o.id} className="flex gap-4 border-b border-cocoa/15 py-6 md:gap-7">
            <div className="relative aspect-[4/5] w-24 shrink-0 self-start overflow-hidden rounded-2xl md:w-32">
              <Image src={photo.src} alt="" fill sizes="128px" className="object-cover" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="font-display text-xl font-semibold leading-tight text-cocoa sm:flex sm:justify-between sm:gap-6 md:text-2xl">
                <h3 className="line-clamp-2">{o.items.map((i) => `${i.name}${i.qty > 1 ? ` × ${i.qty}` : ""}`).join(", ")}</h3>
                <p className="mt-1 sm:mt-0">{formatINR(o.total)}</p>
              </div>
              <p className="mt-2 text-sm text-ink-mut">
                <span className={`font-semibold ${isCancelledLike(o.status) ? "text-red-700" : "text-ink"}`}>{STATUS_META[o.status].label}</span>
                {" · "}
                {new Date(o.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                {" · #"}{o.id.slice(-8).toUpperCase()}
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-1">
                <button onClick={() => reorder(o)} className={link}>Order again</button>
                {!isCancelledLike(o.status) && o.status !== "pending" && <Link href={`/track/${o.id}`} className={link}>Track</Link>}
                {o.paymentStatus === "paid" && <Link href={`/invoice/${o.id}`} className={link}>Invoice</Link>}
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
