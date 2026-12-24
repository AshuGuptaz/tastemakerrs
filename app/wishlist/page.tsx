"use client";

import Link from "next/link";
import { useWishlist } from "@/context/WishlistContext";
import { getBySlug } from "@/lib/products";
import ProductCard from "@/components/ProductCard";
import ProductCardSkeleton from "@/components/ProductCardSkeleton";
import PopularPicks from "@/components/PopularPicks";
import PageHeader from "@/components/ui/PageHeader";

export default function WishlistPage() {
  const { ids, hydrated } = useWishlist();
  // Ids survive even if a product is later pulled from the catalog — drop
  // anything that no longer resolves instead of rendering a broken card.
  const items = ids.map((id) => getBySlug(id)).filter((p): p is NonNullable<typeof p> => Boolean(p));

  return (
    <section>
      <PageHeader
        title="Your wishlist."
        photo="lily"
        subtitle="Everything you've saved, in one place."
      />

      <div className="container-x py-8 md:py-10">
        {!hydrated ? (
          <div className="grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 md:grid-cols-3 md:gap-y-12 lg:grid-cols-4">
            {[0, 1, 2, 3].map((i) => <ProductCardSkeleton key={i} />)}
          </div>
        ) : items.length === 0 ? (
          <>
            <div className="flex flex-wrap items-center justify-between gap-x-10 gap-y-5">
              <p className="t-lead max-w-md">Nothing here yet. Tap the heart on any cake and it will be waiting for you.</p>
              <Link href="/menu" className="btn-accent">Browse the menu</Link>
            </div>
          <PopularPicks />
          </>
        ) : (
          <div className="grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 md:grid-cols-3 md:gap-y-12 lg:grid-cols-4">
            {items.map((p, i) => (
              <ProductCard key={p.id} product={p} index={i} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
