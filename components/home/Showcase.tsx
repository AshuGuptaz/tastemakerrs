import Link from "next/link";
import { getBySlug } from "@/lib/products";
import type { Product } from "@/types/product";
import ProductCard from "@/components/ProductCard";
import Reveal from "@/components/ui/Reveal";
import TextReveal from "@/components/ui/TextReveal";

/** Bestselling cakes whose photo is a fair picture of the 500g cake at that price. */
const PICKS = ["truffle", "red-velvet-royale", "luxury-pistachio", "strawberry-shortcake"];

const MORE = [
  { label: "Muffins", href: "/menu?cat=muffins" },
  { label: "Cookies", href: "/menu?cat=cookies" },
  { label: "Chocolates", href: "/menu?cat=chocolates" },
  { label: "Dessert jars", href: "/menu?cat=jars" },
  { label: "Hampers", href: "/menu?cat=hampers" },
];

export default function Showcase() {
  const items = PICKS.map(getBySlug).filter((p): p is Product => Boolean(p));
  return (
    <section className="py-14 md:py-28">
      <div className="container-x">
        <Reveal className="flex flex-wrap items-end justify-between gap-5">
          <TextReveal as="h2" onView className="font-display text-[clamp(2.6rem,5.6vw,5.5rem)] font-semibold leading-[0.98] text-cocoa" segments={[{ text: "Our" }, { text: "bestsellers", className: "text-gradient" }]} />
          <Link href="/menu" className="btn-line">Full menu</Link>
        </Reveal>

        <div className="no-scrollbar -mx-5 mt-7 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-3 scroll-px-5 md:mx-0 md:mt-12 md:grid md:grid-cols-2 md:gap-x-5 md:gap-y-12 md:overflow-visible md:px-0 md:pb-0 lg:grid-cols-4">
          {items.map((p, i) => (
            <div key={p.id} className="w-[72vw] max-w-[18rem] shrink-0 snap-start md:w-auto md:max-w-none">
              <ProductCard product={p} index={i} showBadge={false} />
            </div>
          ))}
        </div>

        <nav aria-label="More from the menu" className="mt-9 flex flex-wrap gap-x-7 gap-y-1 font-display text-xl font-semibold text-cocoa md:mt-14 md:gap-x-12 md:text-2xl">
          {MORE.map((l) => (
            <Link key={l.href} href={l.href} className="focus-ring rounded py-2 underline decoration-transparent decoration-2 underline-offset-8 transition-colors hover:decoration-butter">{l.label}</Link>
          ))}
        </nav>
      </div>
    </section>
  );
}
