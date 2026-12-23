"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { m, AnimatePresence, useMotionValue, useReducedMotion, useSpring, useTransform } from "framer-motion";
import Image from "next/image";
import { Plus, Check, Heart } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useCartUI } from "@/context/CartUIContext";
import { useWishlist } from "@/context/WishlistContext";
import { fireSugarBurst } from "@/components/ui/SugarBurst";
import { CartToast } from "@/components/ui/CartToast";
import { trackAddToCart } from "@/lib/analytics";
import type { Product } from "@/types/product";
import { formatINR } from "@/lib/format";
import { growPhoto } from "@/lib/photo-transition";
import toast from "react-hot-toast";

export default function ProductCard({ product, index = 0 }: { product: Product; index?: number }) {
  const router = useRouter();
  const { add } = useCart();
  const { flyToCart } = useCartUI();
  const { has, toggle } = useWishlist();
  const cardRef = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const saved = has(product.id);

  const [added, setAdded] = useState(false);
  const addedTimeout = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => () => clearTimeout(addedTimeout.current), []);

  function handleToggleWishlist(e: React.MouseEvent<HTMLButtonElement>) {
    e.preventDefault();
    e.stopPropagation();
    const on = toggle(product.id);
    toast.success(on ? "Saved to your wishlist ♥" : "Removed from wishlist");
  }

  function handleAdd(e: React.MouseEvent<HTMLButtonElement>) {
    const r = e.currentTarget.getBoundingClientRect();
    flyToCart(product.image, r);
    fireSugarBurst(r.left + r.width / 2, r.top + r.height / 2);
    add({ id: product.id, slug: product.slug, name: product.name, price: product.price, image: product.image });
    trackAddToCart({ id: product.id, name: product.name, price: product.price });
    setAdded(true);
    clearTimeout(addedTimeout.current);
    addedTimeout.current = setTimeout(() => setAdded(false), 900);
    toast.custom(
      (t) => <CartToast name={product.name} image={product.image} visible={t.visible} />,
      { duration: 2400, position: "top-right" }
    );
  }

  const mx = useMotionValue(0.5);
  const my = useMotionValue(0.5);

  const rotateX = useSpring(useTransform(my, [0, 1], [4, -4]), { stiffness: 300, damping: 30 });
  const rotateY = useSpring(useTransform(mx, [0, 1], [-4, 4]), { stiffness: 300, damping: 30 });

  function handleMouseMove(e: React.MouseEvent<HTMLDivElement>) {
    if (reduce) return;
    const rect = cardRef.current?.getBoundingClientRect();
    if (!rect) return;
    mx.set((e.clientX - rect.left) / rect.width);
    my.set((e.clientY - rect.top) / rect.height);
  }

  function handleMouseLeave() {
    mx.set(0.5);
    my.set(0.5);
  }

  return (
    <m.div
      ref={cardRef}
      layout="position"
      initial={reduce ? false : { y: 24 }}
      whileInView={{ y: 0 }}
      whileHover={reduce ? undefined : { y: -6 }}
      exit={reduce ? undefined : { opacity: 0, scale: 0.85, transition: { duration: 0.22 } }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1], delay: (index % 3) * 0.08 }}
      style={{ rotateX, rotateY, transformPerspective: "1000px" }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="group flex h-full flex-col overflow-hidden rounded-[1.5rem] border border-line bg-surface shadow-e1 transition-shadow duration-300 ease-out hover:shadow-e3 will-change-transform"
    >
      <div className="relative">
      <Link href={`/product/${product.slug}`} onClick={(e) => growPhoto(e, product.slug, router.push)} className={`relative grid aspect-square place-items-center ${product.bg} overflow-hidden`}>
        {product.image.startsWith("/") || product.image.startsWith("http") ? (
          <m.div
            whileHover={{ scale: 1.03 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="absolute -inset-[3%]"
          >
            <Image
              src={product.image}
              alt={product.name}
              fill
              sizes="(max-width: 768px) 72vw, (max-width: 1024px) 50vw, 25vw"
              className="object-cover"
            />
          </m.div>
        ) : (
          <m.div
            whileHover={{ scale: 1.08 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="text-7xl drop-shadow-lg md:text-8xl"
          >
            {product.image}
          </m.div>
        )}
        <span className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/15 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
        {product.bestseller && (
          <span className="absolute left-2.5 top-2.5 rounded-pill bg-flame px-2.5 py-1 text-[0.65rem] font-bold uppercase tracking-wide text-cream shadow sm:left-3 sm:top-3 sm:text-[0.7rem]">
            Bestseller
          </span>
        )}
      </Link>

      <button
        onClick={handleToggleWishlist}
        aria-pressed={saved}
        aria-label={saved ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
        className={`absolute right-2 top-2 z-10 grid h-10 w-10 place-items-center rounded-pill bg-white/90 shadow focus-ring sm:right-3 sm:top-3 backdrop-blur-sm transition-colors ${saved ? "text-flame" : "text-ink-mut hover:text-flame"}`}
      >
        <Heart className={`h-4 w-4 ${saved ? "fill-flame" : ""}`} />
      </button>
      </div>

      <div className="flex flex-1 flex-col p-3.5 sm:p-5">
        <h3 className="line-clamp-2 font-display text-base leading-tight tracking-tight text-ink sm:text-xl">
          <Link href={`/product/${product.slug}`} className="rounded-md transition-colors hover:text-flame focus-ring">
            {product.name}
          </Link>
        </h3>
        <p className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-ink-mut">
          {product.unit && <span>{product.unit}</span>}
          {product.eggless && (
            <span className="inline-flex items-center gap-1.5">
              {/* the green veg mark Indian shoppers already scan for */}
              <span aria-hidden className="grid h-3 w-3 place-items-center rounded-[3px] border border-[#3F7D3A]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#3F7D3A]" />
              </span>
              Eggless
            </span>
          )}
        </p>
        <p className="mt-2 hidden text-sm leading-relaxed text-ink-soft sm:line-clamp-2">{product.description}</p>

        <div className="mt-auto flex items-center justify-between gap-2 pt-3 sm:pt-4">
          <span className="font-display text-lg font-semibold text-flame-700 sm:text-xl">{formatINR(product.price)}</span>
          <m.button
            onClick={handleAdd}
            whileTap={{ scale: 0.88 }}
            transition={{ type: "spring", stiffness: 400, damping: 17 }}
            className="grid h-11 w-11 shrink-0 place-items-center rounded-pill bg-flame text-cream shadow-soft transition-transform hover:scale-110 focus-ring"
            aria-label={added ? `${product.name} added to cart` : `Add ${product.name} to cart`}
          >
            <AnimatePresence mode="wait" initial={false}>
              {added ? (
                <m.span
                  key="check"
                  initial={{ scale: 0.6, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.6, opacity: 0 }}
                  transition={{ type: "spring", stiffness: 400, damping: 17 }}
                >
                  <Check className="h-5 w-5" />
                </m.span>
              ) : (
                <m.span
                  key="plus"
                  initial={{ scale: 0.6, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.6, opacity: 0 }}
                  transition={{ type: "spring", stiffness: 400, damping: 17 }}
                >
                  <Plus className="h-5 w-5" />
                </m.span>
              )}
            </AnimatePresence>
          </m.button>
        </div>
      </div>
    </m.div>
  );
}
