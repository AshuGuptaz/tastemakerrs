import { getBestsellers } from "@/lib/products";
import ProductCard from "@/components/ProductCard";

/** Four bestsellers — gives empty states (cart, wishlist) somewhere to go. */
export default function PopularPicks() {
  return (
    <section aria-labelledby="popular-h" className="mt-10 md:mt-14">
      <h2 id="popular-h" className="font-display text-2xl font-semibold text-cocoa md:text-3xl">Most loved right now</h2>
      <div className="mt-5 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
        {getBestsellers(4).map((p, i) => (
          <ProductCard key={p.id} product={p} index={i} />
        ))}
      </div>
    </section>
  );
}
