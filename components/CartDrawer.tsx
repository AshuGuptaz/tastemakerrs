"use client";

import Link from "next/link";
import Image from "next/image";
import { m, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";
import QtyStepper from "@/components/ui/QtyStepper";
import { useCart } from "@/context/CartContext";
import { useCartUI } from "@/context/CartUIContext";
import { formatINR } from "@/lib/format";

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export default function CartDrawer() {
  const { items, subtotal, count, setQty, remove } = useCart();
  const { drawerOpen, closeDrawer } = useCartUI();

  return (
    <AnimatePresence>
      {drawerOpen && (
        <m.div
          className="fixed inset-0 z-[9995]"
          initial="hidden"
          animate="visible"
          exit="hidden"
        >
          {/* Backdrop */}
          <m.div
            variants={{ hidden: { opacity: 0 }, visible: { opacity: 1 } }}
            transition={{ duration: 0.35, ease: EASE }}
            onClick={closeDrawer}
            className="absolute inset-0 bg-wine/40 backdrop-blur-sm"
          />

          {/* Panel */}
          <m.aside
            role="dialog"
            aria-label="Shopping cart"
            variants={{ hidden: { x: "100%" }, visible: { x: 0 } }}
            transition={{ duration: 0.35, ease: EASE }}
            className="absolute right-0 top-0 flex h-full w-full max-w-md flex-col bg-canvas shadow-soft"
          >
            <header className="flex items-center justify-between px-6 pb-4 pt-6">
              <h2 className="font-display text-3xl font-semibold text-cocoa">Your cart{count > 0 && <span className="text-cocoa/60"> ({count})</span>}</h2>
              <button onClick={closeDrawer} aria-label="Close cart" className="focus-ring -mr-2 grid h-11 w-11 place-items-center rounded-pill text-cocoa transition-colors hover:bg-cocoa/10">
                <X className="h-6 w-6" />
              </button>
            </header>

            {items.length === 0 ? (
              <div className="px-6 pt-4">
                <p className="t-lead">Nothing in here yet.</p>
                <Link href="/menu" onClick={closeDrawer} className="btn-accent mt-6">Browse the menu</Link>
              </div>
            ) : (
              <>
                <div data-lenis-prevent className="no-scrollbar min-h-0 flex-1 overflow-y-auto px-6 py-4">
                  <AnimatePresence initial={false}>
                    {items.map((it) => (
                      <m.div
                        key={it.id + (it.variant ?? "")}
                        layout
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, x: 40 }}
                        transition={{ duration: 0.35, ease: EASE }}
                        className="flex gap-4 border-b border-cocoa/15 py-5"
                      >
                        <div className="relative aspect-[4/5] w-24 shrink-0 self-start overflow-hidden rounded-2xl">
                          {it.image && (it.image.startsWith("/") || it.image.startsWith("http")) ? (
                            <Image src={it.image} alt={it.name} fill sizes="96px" className="object-cover" />
                          ) : (
                            <span className="grid h-full w-full place-items-center text-3xl">{it.image ?? "🎂"}</span>
                          )}
                        </div>
                        <div className="flex flex-1 flex-col">
                          <div className="flex items-start justify-between gap-3 font-display text-lg font-semibold leading-tight text-cocoa">
                            <h3>{it.name}</h3>
                            <span>{formatINR(it.price * it.qty)}</span>
                          </div>
                          {it.variant && <p className="text-xs text-ink-mut">{it.variant}</p>}
                          <div className="mt-auto flex items-center justify-between pt-3">
                            <QtyStepper qty={it.qty} onChange={(q) => setQty(it.id, it.variant, q)} />
                            <button onClick={() => remove(it.id, it.variant)} aria-label={`Remove ${it.name}`} className="focus-ring rounded py-2 text-sm font-semibold text-ink-mut underline decoration-cocoa/25 underline-offset-4 hover:text-cocoa">Remove</button>
                          </div>
                        </div>
                      </m.div>
                    ))}
                  </AnimatePresence>
                </div>

                <footer className="px-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-5">
                  <div className="mb-4 flex items-baseline justify-between font-display font-semibold text-cocoa">
                    <span className="text-xl">Subtotal</span>
                    <span className="text-3xl">{formatINR(subtotal)}</span>
                  </div>
                  <Link href="/checkout" onClick={closeDrawer} className="btn-accent w-full !py-4 text-base">Checkout</Link>
                  <Link href="/cart" onClick={closeDrawer} className="focus-ring mt-2 block rounded py-2 text-center text-sm font-semibold text-cocoa underline decoration-butter decoration-2 underline-offset-4">View cart</Link>
                </footer>
              </>
            )}
          </m.aside>
        </m.div>
      )}
    </AnimatePresence>
  );
}
