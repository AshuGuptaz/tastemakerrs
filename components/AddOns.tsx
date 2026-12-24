"use client";

import Image from "next/image";
import { Plus } from "lucide-react";
import toast from "react-hot-toast";
import { useCart } from "@/context/CartContext";
import { CartToast } from "@/components/ui/CartToast";
import { suggestAddOns } from "@/lib/upsell";
import { FREE_DELIVERY_ABOVE } from "@/lib/pricing";
import { formatINR } from "@/lib/format";
import { trackAddToCart } from "@/lib/analytics";

/**
 * Add-on strip for the cart, led by how far the order is from free delivery. Suggestions are real catalog items
 * (server reprices them), nudged toward free delivery when the cart is close.
 */
export default function AddOns() {
  const { items, subtotal, add } = useCart();
  const picks = suggestAddOns(items.map((i) => i.id), subtotal, 3);
  if (picks.length === 0) return null;

  const gap = FREE_DELIVERY_ABOVE - subtotal;

  return (
    <section aria-labelledby="addons-h">
      <h2 id="addons-h" className="font-display text-2xl font-semibold text-cocoa md:text-3xl">
        {gap > 0 ? `${formatINR(gap)} away from free delivery` : "Something small to go with it?"}
      </h2>
      {gap > 0 && (
        <div aria-hidden className="mt-4 h-1.5 overflow-hidden rounded-full bg-cocoa/10">
          <div className="h-full rounded-full bg-cocoa transition-[width] duration-500" style={{ width: `${(subtotal / FREE_DELIVERY_ABOVE) * 100}%` }} />
        </div>
      )}
      <ul className="mt-6 grid grid-cols-3 gap-3 sm:gap-5">
        {picks.map((p) => (
          <li key={p.id}>
            <div className="relative aspect-[4/5] overflow-hidden rounded-2xl">
              <Image src={p.image} alt="" fill sizes="(min-width:1024px) 260px, 33vw" className="object-cover" />
              <button
                type="button"
                aria-label={`Add ${p.name} to cart`}
                onClick={() => {
                  add({ id: p.id, slug: p.slug, name: p.name, price: p.price, image: p.image });
                  trackAddToCart({ id: p.id, name: p.name, price: p.price });
                  toast.custom(
                    (t) => <CartToast name={p.name} image={p.image} visible={t.visible} />,
                    { duration: 2400, position: "top-right" }
                  );
                }}
                className="focus-ring absolute bottom-2 right-2 grid h-11 w-11 place-items-center rounded-pill bg-flame text-cream transition-transform hover:scale-110"
              >
                <Plus className="h-5 w-5" />
              </button>
            </div>
            <p className="mt-2.5 text-pretty text-sm font-semibold leading-snug text-ink sm:text-base">{p.name}</p>
            <p className="font-display font-semibold text-cocoa">{formatINR(p.price)}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
