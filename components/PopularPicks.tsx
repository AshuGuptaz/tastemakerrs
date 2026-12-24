import { getBestsellers } from "@/lib/products";
import ProductCard from "@/components/ProductCard";

/** Four bestsellers — gives empty states (cart, wishlist) somewhere to go. */
export default function PopularPicks() {
  return (
    <section aria-labelledby="popular-h" className="mt-14 md:mt-20">
      <h2 id="popular-h" className="t-h2">Most loved right now</h2>
      <div className="mt-7 grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 lg:grid-cols-4">
        {getBestsellers(4).map((p, i) => (
          <ProductCard key={p.id} product={p} index={i} />
        ))}
      </div>
    </section>
  );
}
