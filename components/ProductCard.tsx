"use client";

import { forwardRef, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { m, AnimatePresence, useReducedMotion } from "framer-motion";
import { Plus, Check, Heart } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useCartUI } from "@/context/CartUIContext";
import { useWishlist } from "@/context/WishlistContext";
import { fireSugarBurst } from "@/components/ui/SugarBurst";
import TiltPhoto from "@/components/ui/TiltPhoto";
import { CartToast } from "@/components/ui/CartToast";
import { trackAddToCart } from "@/lib/analytics";
import type { Product } from "@/types/product";
import { formatINR } from "@/lib/format";
import { growPhoto } from "@/lib/photo-transition";
import toast from "react-hot-toast";

/** Photo first, no box: the cake, its name and its price. The ref lets AnimatePresence popLayout measure it. */
const ProductCard = forwardRef<HTMLDivElement, { product: Product; index?: number; showBadge?: boolean }>(function ProductCard({ product, index = 0, showBadge = true }, ref) {
  const router = useRouter();
  const { add } = useCart();
  const { flyToCart } = useCartUI();
  const { has, toggle } = useWishlist();
  const reduce = useReducedMotion();
  const saved = has(product.id);

  const [added, setAdded] = useState(false);
  const addedTimeout = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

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

  const href = `/product/${product.slug}`;

  return (
    <m.div
      ref={ref}
      layout="position"
      initial={reduce ? false : { y: 24 }}
      whileInView={{ y: 0 }}
      exit={reduce ? undefined : { opacity: 0, scale: 0.9, transition: { duration: 0.22 } }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1], delay: (index % 4) * 0.06 }}
      className="group"
    >
      <div className="relative">
        <Link href={href} onClick={(e) => growPhoto(e, product.slug, router.push)} className="focus-ring block rounded-2xl">
          <TiltPhoto src={product.image} alt={product.name} sizes="(max-width: 768px) 72vw, (max-width: 1024px) 50vw, 25vw" className="aspect-[4/5]" />
        </Link>
        <button
          onClick={handleToggleWishlist}
          aria-pressed={saved}
          aria-label={saved ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
          className={`focus-ring absolute right-2.5 top-2.5 z-10 grid h-10 w-10 place-items-center rounded-pill bg-white/90 transition-colors ${saved ? "text-flame" : "text-ink-mut hover:text-flame"}`}
        >
          <Heart className={`h-4 w-4 ${saved ? "fill-flame" : ""}`} />
        </button>
        <m.button
          onClick={handleAdd}
          whileTap={{ scale: 0.88 }}
          transition={{ type: "spring", stiffness: 400, damping: 17 }}
          className="focus-ring absolute bottom-2.5 right-2.5 z-10 grid h-12 w-12 place-items-center rounded-pill bg-flame text-cream transition-transform hover:scale-110"
          aria-label={added ? `${product.name} added to cart` : `Add ${product.name} to cart`}
        >
          <AnimatePresence mode="wait" initial={false}>
            <m.span
              key={added ? "check" : "plus"}
              initial={{ scale: 0.6, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.6, opacity: 0 }}
              transition={{ type: "spring", stiffness: 400, damping: 17 }}
            >
              {added ? <Check className="h-5 w-5" /> : <Plus className="h-5 w-5" />}
            </m.span>
          </AnimatePresence>
        </m.button>
      </div>

      <div className="mt-3.5 font-display font-semibold text-cocoa sm:flex sm:items-baseline sm:justify-between sm:gap-4">
        <h3 className="text-pretty text-lg leading-tight sm:text-xl">
          <Link href={href} className="focus-ring rounded underline-offset-4 group-hover:underline">{product.name}</Link>
        </h3>
        <p className="mt-0.5 text-lg sm:mt-0 sm:text-xl">{formatINR(product.price)}</p>
      </div>
      <p className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm text-ink-mut">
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
        {showBadge && product.bestseller && <span className="font-semibold text-cocoa">Bestseller</span>}
      </p>
    </m.div>
  );
});

export default ProductCard;
