"use client";

import Link from "next/link";
import Image from "next/image";
import { useCart } from "@/context/CartContext";
import DeliveryCheck from "@/components/DeliveryCheck";
import AddOns from "@/components/AddOns";
import QtyStepper from "@/components/ui/QtyStepper";
import PopularPicks from "@/components/PopularPicks";
import { formatINR } from "@/lib/format";
import { deliveryFee } from "@/lib/pricing";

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
    <section className={`min-h-[60vh] pt-10 md:pt-14 ${items.length ? "lg:pb-14" : "pb-10 md:pb-14"}`}>
      <div className="container-x">
        <h1 className="font-display text-[clamp(2.6rem,6vw,5.25rem)] font-semibold leading-none text-cocoa">{items.length ? "Your cart" : "Your cart is empty."}</h1>

        {items.length === 0 ? (
          <>
            <div className="mt-5 flex flex-wrap items-center justify-between gap-x-10 gap-y-5">
              <p className="t-lead">Pick something sweet and it will show up here.</p>
              <Link href="/menu" className="btn-accent">Browse the menu</Link>
            </div>
          <PopularPicks />
          </>
        ) : (
          <div className="mt-8 grid gap-12 md:mt-12 lg:grid-cols-[1fr_360px] lg:gap-16">
            <div>
              <ul className="border-t border-cocoa/15">
                {items.map((it) => {
                  const photo = it.image && (it.image.startsWith("/") || it.image.startsWith("http")) ? (
                    <Image src={it.image} alt={it.name} fill sizes="(min-width:768px) 144px, 104px" className="object-cover" />
                  ) : (
                    <span className="grid h-full place-items-center text-4xl">{it.image || "🎂"}</span>
                  );
                  const frame = "relative block aspect-[4/5] w-[6.5rem] shrink-0 overflow-hidden rounded-2xl md:w-36";
                  return (
                    <li key={it.id + (it.variant ?? "")} className="flex gap-4 border-b border-cocoa/15 py-5 md:gap-7 md:py-7">
                      {it.custom ? <div className={frame}>{photo}</div> : <Link href={`/product/${it.slug}`} className={`focus-ring ${frame}`}>{photo}</Link>}
                      <div className="flex min-w-0 flex-1 flex-col justify-between gap-4">
                        <div className="font-display font-semibold text-cocoa sm:flex sm:justify-between sm:gap-6">
                          <div className="min-w-0">
                            <h2 className="line-clamp-2 text-xl leading-tight md:text-2xl">{it.name}</h2>
                            {it.variant && <p className="mt-1 font-sans text-sm font-normal text-ink-mut">{it.variant}</p>}
                            {it.qty > 1 && <p className="mt-1 font-sans text-sm font-normal text-ink-mut">{formatINR(it.price)} each</p>}
                          </div>
                          <p className="mt-1 text-xl sm:mt-0 md:text-2xl">{formatINR(it.qty * it.price)}</p>
                        </div>
                        <div className="flex items-center justify-between gap-3">
                          <QtyStepper qty={it.qty} onChange={(q) => setQty(it.id, it.variant, q)} />
                          <button onClick={() => remove(it.id, it.variant)} aria-label={`Remove ${it.name}`} className="focus-ring rounded py-2.5 text-sm font-semibold text-ink-mut underline decoration-cocoa/25 underline-offset-4 transition-colors hover:text-cocoa hover:decoration-cocoa">
                            Remove
                          </button>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
              <div className="mt-12"><AddOns /></div>
            </div>

            <aside className="self-start lg:sticky lg:top-28">
              <dl className="space-y-2.5">
                <div className="flex justify-between"><dt className="text-ink-mut">Subtotal</dt><dd>{formatINR(subtotal)}</dd></div>
                <div className="flex justify-between"><dt className="text-ink-mut">Delivery</dt><dd>{delivery === 0 ? "Free" : formatINR(delivery)}</dd></div>
                <div className="flex items-baseline justify-between border-t border-cocoa/15 pt-4 font-display font-semibold text-cocoa">
                  <dt className="text-2xl">Total</dt><dd className="text-4xl">{formatINR(total)}</dd>
                </div>
              </dl>
              <Link href="/checkout" className="btn-accent mt-6 w-full !py-4 text-base max-lg:hidden">Checkout</Link>
              <DeliveryCheck plain />
            </aside>
          </div>
        )}
      </div>
      {/* phones: total and Checkout stay in reach, and settle above the footer */}
      {items.length > 0 && (
        <div className="sticky bottom-0 z-30 mt-10 border-t border-cocoa/15 bg-canvas/95 pb-[calc(env(safe-area-inset-bottom)+0.7rem)] pt-3 backdrop-blur lg:hidden">
          <div className="container-x flex items-center justify-between gap-5">
            <p className="font-display text-2xl font-semibold text-cocoa">{formatINR(total)}</p>
            <Link href="/checkout" className="btn-accent flex-1 !py-3.5 text-base">Checkout</Link>
          </div>
        </div>
      )}
    </section>
  );
}
