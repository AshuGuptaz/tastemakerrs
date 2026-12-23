"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { m } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { Minus, Plus, Heart, Check } from "lucide-react";
import toast from "react-hot-toast";
import { CartToast } from "@/components/ui/CartToast";
import { trackAddToCart, trackViewItem } from "@/lib/analytics";
import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";
import RecentlyViewed from "@/components/RecentlyViewed";
import DeliveryCheck from "@/components/DeliveryCheck";
import TextReveal from "@/components/ui/TextReveal";
import TiltPhoto from "@/components/ui/TiltPhoto";
import type { Product } from "@/types/product";
import { formatINR } from "@/lib/format";
import { growPhoto } from "@/lib/photo-transition";
import { recordView } from "@/lib/recently-viewed";

export default function ProductDetail({
  product,
  related,
  categoryLabel,
}: {
  product: Product;
  related: Product[];
  categoryLabel: string;
}) {
  const router = useRouter();
  const { add } = useCart();
  const { has, toggle } = useWishlist();
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const saved = has(product.id);
  const buyRef = useRef<HTMLButtonElement>(null);
  const [bar, setBar] = useState(false);

  // the phone bar steps aside for the main button and for the footer
  useEffect(() => {
    const seen = new Map<Element, boolean>();
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => seen.set(e.target, e.isIntersecting));
      setBar(![...seen.values()].some(Boolean));
    });
    [buyRef.current, document.querySelector("footer")].forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    recordView(product.id);
    trackViewItem({ id: product.id, name: product.name, price: product.price });
  }, [product.id, product.name, product.price]);

  function handleAdd() {
    add({ id: product.id, slug: product.slug, name: product.name, price: product.price, image: product.image }, qty);
    trackAddToCart({ id: product.id, name: product.name, price: product.price, qty });
    setAdded(true);
    setTimeout(() => setAdded(false), 1100);
    toast.custom(
      (t) => <CartToast name={product.name} image={product.image} visible={t.visible} />,
      { duration: 2400, position: "top-right" }
    );
  }

  const addLabel = added ? <><Check className="h-4 w-4" /> Added to cart</> : `Add to cart, ${formatINR(product.price * qty)}`;

  function toggleWishlist() {
    const on = toggle(product.id);
    toast.success(on ? "Saved to your wishlist ♥" : "Removed from wishlist");
  }

  return (
    <>
      {/* negative margin cancels the navbar offset, so the photo starts at the top of the screen */}
      <section className="-mt-[72px] grid md:-mt-[76px] md:grid-cols-[1.1fr_1fr]">
        <div>
          <div data-product-photo={product.slug} className={`relative h-[52svh] overflow-hidden bg-cover bg-center md:sticky md:top-0 md:h-screen ${product.bg}`}>
            <TiltPhoto flat priority src={product.image} alt={product.name} sizes="(max-width: 768px) 100vw, 53vw" className="h-full" />
            <button
              onClick={toggleWishlist}
              aria-pressed={saved}
              aria-label={saved ? "Remove from wishlist" : "Save to wishlist"}
              className={`focus-ring absolute bottom-5 right-5 z-10 grid h-12 w-12 place-items-center rounded-pill bg-white/90 shadow-e2 transition-colors ${saved ? "text-flame" : "text-ink-mut hover:text-flame"}`}
            >
              <Heart className={`h-5 w-5 ${saved ? "fill-flame" : ""}`} />
            </button>
          </div>
        </div>

        <div className="flex flex-col justify-center px-5 pb-10 pt-7 md:min-h-screen md:px-10 md:pb-14 md:pt-28 lg:px-16 xl:pr-24">
          <div className="w-full max-w-xl">
            <nav aria-label="Breadcrumb" className="text-sm text-ink-mut">
              <Link href="/menu" className="hover:text-flame">Menu</Link>
              <span className="mx-2" aria-hidden>/</span>
              <Link href={`/menu?cat=${product.category}`} className="hover:text-flame">{categoryLabel}</Link>
            </nav>

            <h1 className="mt-3 text-balance font-display text-[clamp(2.75rem,5vw,4.75rem)] font-semibold leading-[0.98] text-cocoa">{product.name}</h1>
            <p className="mt-4 text-pretty text-lg leading-relaxed text-ink-soft">{product.description}</p>

            <p className="mt-6 flex flex-wrap items-baseline gap-x-3">
              <span className="font-display text-4xl font-semibold text-cocoa">{formatINR(product.price)}</span>
              <span className="text-ink-mut">
                {product.unit}{product.unit && product.eggless && ", "}{product.eggless && "eggless on request"}
              </span>
            </p>

            <div className="mt-6 flex items-center gap-3">
              <div className="flex shrink-0 items-center rounded-pill border border-cocoa/25">
                <button
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  disabled={qty <= 1}
                  aria-label="Decrease quantity"
                  className="focus-ring grid h-14 w-12 place-items-center rounded-pill hover:text-flame disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="w-6 text-center font-semibold" aria-live="polite">{qty}</span>
                <button
                  onClick={() => setQty((q) => Math.min(50, q + 1))}
                  disabled={qty >= 50}
                  aria-label="Increase quantity"
                  className="focus-ring grid h-14 w-12 place-items-center rounded-pill hover:text-flame disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
              <m.button ref={buyRef} onClick={handleAdd} whileTap={{ scale: 0.97 }} className="btn-accent h-14 flex-1 justify-center text-base">
                {addLabel}
              </m.button>
            </div>

            {product.customizable && (
              <p className="mt-4 text-ink-mut">
                Want it bigger, or with a message?{" "}
                <Link href={`/custom-cake?base=${product.slug}`} className="focus-ring rounded font-semibold text-cocoa underline decoration-butter decoration-2 underline-offset-4 hover:decoration-cocoa">
                  Customize this cake
                </Link>
              </p>
            )}

            <DeliveryCheck productName={product.name} plain />
            <p className="mt-5 text-sm text-ink-mut">Baked fresh in our FSSAI-certified kitchen, never frozen.</p>
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section className="section">
          <div className="container-x">
            <TextReveal as="h2" onView className="t-h2" segments={[{ text: "You may also" }, { text: "love", className: "text-gradient" }]} />
            <ul className="no-scrollbar -mx-5 mt-6 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-3 pt-3 scroll-px-5 md:mx-0 md:mt-7 md:grid md:grid-cols-3 md:gap-6 md:overflow-visible md:px-0">
              {related.map((p) => (
                <li key={p.id} className="w-[72vw] max-w-[20rem] shrink-0 snap-start md:w-auto md:max-w-none">
                  <Link href={`/product/${p.slug}`} onClick={(e) => growPhoto(e, p.slug, router.push)} className="focus-ring group block rounded-2xl">
                    <TiltPhoto src={p.image} alt="" sizes="(max-width: 768px) 72vw, 33vw" className="aspect-[4/5]" />
                    <span className="mt-4 flex items-baseline justify-between gap-4 font-display text-xl font-semibold text-cocoa">
                      <span className="underline-offset-4 group-hover:underline">{p.name}</span>
                      <span>{formatINR(p.price)}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <RecentlyViewed excludeId={product.id} />

      {/* Phones: price and button stay in reach whenever the main button is off screen */}
      <div
        aria-hidden={!bar}
        className={`fixed inset-x-0 bottom-0 z-[45] border-t border-line bg-surface px-5 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 transition-transform duration-300 md:hidden ${bar ? "" : "invisible translate-y-full"}`}
      >
        <div className="flex items-center justify-between gap-4">
          <span className="min-w-0">
            <span className="block truncate text-sm text-ink-mut">{product.name}</span>
            <span className="block font-display text-xl font-semibold leading-tight text-cocoa">{formatINR(product.price * qty)}</span>
          </span>
          <button onClick={handleAdd} tabIndex={bar ? 0 : -1} className="btn-accent h-12 shrink-0 justify-center">
            {added ? <><Check className="h-4 w-4" /> Added</> : "Add to cart"}
          </button>
        </div>
      </div>
    </>
  );
}
