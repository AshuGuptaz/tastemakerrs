"use client";

import Link from "next/link";
import Image from "next/image";
import { m } from "framer-motion";
import { Minus, Plus, Trash2, ShoppingBag } from "lucide-react";
import { useCart, MAX_QTY } from "@/context/CartContext";
import Underlined from "@/components/Underlined";
import DeliveryCheck from "@/components/DeliveryCheck";
import AddOns from "@/components/AddOns";
import PopularPicks from "@/components/PopularPicks";
import { formatINR } from "@/lib/format";
import { deliveryFee, FREE_DELIVERY_ABOVE } from "@/lib/pricing";

export default function CartPage() {
  const { items, setQty, remove, subtotal, hydrated } = useCart();
  // Don't show a delivery charge on an empty cart display — deliveryFee(0)
  // would return the flat fee since 0 is under the free-delivery threshold.
  const delivery = subtotal === 0 ? 0 : deliveryFee(subtotal);
  const total = subtotal + delivery;

  // Avoid flashing the empty-cart state before localStorage rehydrates.
  if (!hydrated) {
    return (
      <section className="bg-transparent py-10 md:py-14 min-h-[60vh]">
        <div className="container-x">
          <div className="skeleton h-14 w-60 rounded-xl" />
          <div className="mt-8 grid gap-6 lg:gap-8 lg:grid-cols-[1fr_380px]">
            <div className="space-y-4">{[0, 1].map((i) => <div key={i} className="skeleton h-28 rounded-[1.5rem]" />)}</div>
            <div className="skeleton h-72 rounded-[1.5rem]" />
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="bg-transparent py-10 md:py-14 min-h-[60vh]">
      <div className="container-x">
        <h1 className="t-h2 text-[clamp(2.25rem,5vw,3.5rem)]">Your <Underlined>cart</Underlined>.</h1>

        {items.length === 0 ? (
          <>
          <div className="card mt-8 grid place-items-center px-6 py-12 text-center">
            <div className="grid h-20 w-20 place-items-center rounded-full bg-cream text-flame"><ShoppingBag className="h-9 w-9" /></div>
            <p className="mt-4 t-h3">Your cart is empty</p>
            <p className="mt-2 text-ink-mut">Pick something sweet to get started.</p>
            <Link href="/menu" className="btn-accent mt-6">Browse the menu</Link>
          </div>
          <PopularPicks />
          </>
        ) : (
          <div className="mt-8 grid gap-6 lg:gap-8 lg:grid-cols-[1fr_380px]">
            <div className="space-y-4">
              {items.map((it, i) => (
                <m.div
                  key={it.id + (it.variant ?? "")}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.04 }}
                  className="card grid grid-cols-[5.5rem_1fr] items-center gap-x-4 gap-y-3 p-4 md:flex md:flex-nowrap md:gap-4"
                >
                  <div className="relative grid h-[5.5rem] w-[5.5rem] place-items-center overflow-hidden rounded-2xl bg-surface text-4xl md:h-24 md:w-24 md:text-5xl">
                    {it.image && (it.image.startsWith("/") || it.image.startsWith("http")) ? (
                      <Image src={it.image} alt={it.name} fill sizes="96px" className="object-cover" />
                    ) : (
                      it.image || "🎂"
                    )}
                  </div>
                  <div className="min-w-0 md:flex-1">
                    <h3 className="line-clamp-2 text-base font-semibold text-ink md:truncate">{it.name}</h3>
                    {it.variant && <p className="text-xs text-ink-mut">{it.variant}</p>}
                    <p className="mt-1 font-display text-flame-700">{formatINR(it.price)}</p>
                  </div>
                  <div className="col-span-2 flex items-center justify-between gap-3 md:contents">
                    <div className="flex items-center gap-1 rounded-pill border border-line bg-white">
                      <button onClick={() => setQty(it.id, it.variant, it.qty - 1)} disabled={it.qty <= 1} aria-label="Decrease quantity" className="grid h-11 w-11 place-items-center rounded-pill hover:text-flame focus-ring disabled:opacity-40 disabled:hover:text-current"><Minus className="h-4 w-4" /></button>
                      <span className="w-8 text-center font-semibold">{it.qty}</span>
                      <button onClick={() => setQty(it.id, it.variant, it.qty + 1)} disabled={it.qty >= MAX_QTY} aria-label="Increase quantity" className="grid h-11 w-11 place-items-center rounded-pill hover:text-flame focus-ring disabled:opacity-40 disabled:hover:text-current"><Plus className="h-4 w-4" /></button>
                    </div>
                    <p className="font-display text-lg md:w-20 md:text-right">{formatINR(it.qty * it.price)}</p>
                    <button onClick={() => remove(it.id, it.variant)} className="grid h-11 w-11 place-items-center rounded-pill text-ink-mut transition-colors hover:bg-red-50 hover:text-red-600 focus-ring" aria-label={`Remove ${it.name}`}>
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </m.div>
              ))}
              <AddOns />
              <DeliveryCheck />
            </div>

            <aside className="lg:sticky lg:top-24 self-start">
              <div className="card p-6">
                <h3 className="t-h3">Order Summary</h3>
                <ul className="mt-4 space-y-2 text-sm">
                  <li className="flex justify-between"><span className="text-ink-mut">Subtotal</span><span>{formatINR(subtotal)}</span></li>
                  <li className="flex justify-between"><span className="text-ink-mut">Delivery</span><span>{delivery === 0 ? <span className="text-flame-700">FREE</span> : formatINR(delivery)}</span></li>
                </ul>
                {subtotal < FREE_DELIVERY_ABOVE && (
                  <div className="mt-4 rounded-2xl bg-cream-100 px-4 py-3">
                    <p className="text-sm text-ink-soft">
                      Add <b>{formatINR(FREE_DELIVERY_ABOVE - subtotal)}</b> more for free delivery.
                    </p>
                    <div aria-hidden className="mt-2 h-1.5 overflow-hidden rounded-full bg-cocoa/10">
                      <div className="h-full rounded-full bg-flame transition-[width] duration-500" style={{ width: `${(subtotal / FREE_DELIVERY_ABOVE) * 100}%` }} />
                    </div>
                  </div>
                )}
                <div className="mt-5 flex items-baseline justify-between border-t border-line pt-4">
                  <span className="t-h3">Total</span>
                  <span className="font-display text-3xl text-flame-700">{formatINR(total)}</span>
                </div>
                <Link href="/checkout" className="btn-accent mt-5 w-full justify-center">
                  <ShoppingBag className="h-4 w-4" /> Proceed to Checkout
                </Link>
                <Link href="/menu" className="btn-line mt-2 w-full justify-center">Continue shopping</Link>
              </div>
            </aside>
          </div>
        )}
      </div>
    </section>
  );
}
