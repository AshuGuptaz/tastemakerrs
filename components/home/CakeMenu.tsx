"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import Reveal from "@/components/ui/Reveal";
import { PRODUCTS } from "@/lib/products";
import { formatINR } from "@/lib/format";
import { cn } from "@/lib/utils";

/** Order of the printed menu. Names and prices come from the catalogue, so they always match checkout. */
const MENU_ORDER = [
  "classic-pineapple", "rich-chocolate", "milk-choco-truffle", "truffle", "seasonal-fresh-fruit", "rasmalai-fusion",
  "luxury-pistachio", "blueberry-burst", "crunchy-butterscotch", "strawberry-shortcake", "red-velvet-royale", "pinata-cake",
];
const CAKES = MENU_ORDER.flatMap((slug) => PRODUCTS.find((p) => p.slug === slug) ?? []);

const PUNCHED = "pointer-events-none absolute inset-x-0 h-2.5 bg-repeat-x [background-size:40px_10px]";

/**
 * The bakery's printed menu as a section: punched paper edge, lowercase list,
 * and one large photo that follows the row (after 21st.dev's Index List Gallery).
 */
export default function CakeMenu() {
  const [active, setActive] = useState("rasmalai-fusion");
  const [seen, setSeen] = useState(["rasmalai-fusion"]);
  const [loaded, setLoaded] = useState<string[]>([]);
  const [shown, setShown] = useState("rasmalai-fusion");

  const preview = (slug: string) => {
    setActive(slug);
    setSeen((s) => (s.includes(slug) ? s : [...s, slug]));
    if (loaded.includes(slug)) setShown(slug); // otherwise the old photo stays until this one arrives
  };

  return (
    <section className="on-dark relative bg-cocoa py-16 text-cream md:py-24">
      <div aria-hidden className={cn(PUNCHED, "top-0 bg-[radial-gradient(circle_at_50%_0,#F6E7C9_9px,transparent_9.5px)]")} />
      <div aria-hidden className={cn(PUNCHED, "bottom-0 bg-[radial-gradient(circle_at_50%_100%,#F6E7C9_9px,transparent_9.5px)]")} />

      <div className="container-x grid gap-9 lg:grid-cols-[1fr_1.15fr] lg:gap-20">
        <Reveal className="relative">
          <div className="relative aspect-[4/3] overflow-hidden rounded-[1.25rem] bg-cocoa-deep lg:aspect-auto lg:h-full">
            {seen.map((slug) => {
              const c = CAKES.find((x) => x.slug === slug)!;
              return (
                <Image
                  key={slug}
                  src={c.image}
                  alt={slug === shown ? c.name : ""}
                  fill
                  sizes="(max-width: 1024px) 100vw, 560px"
                  onLoad={() => {
                    setLoaded((l) => (l.includes(slug) ? l : [...l, slug]));
                    setActive((a) => { if (a === slug) setShown(slug); return a; });
                  }}
                  className={cn("object-cover transition-opacity duration-500", slug === shown ? "opacity-100" : "opacity-0")}
                />
              );
            })}
          </div>
          <Image
            src="/brand/v5/stickers/cupcake.png"
            alt=""
            width={382}
            height={472}
            className="absolute -bottom-8 -right-3 w-24 drop-shadow-[0_6px_10px_rgba(42,20,13,0.35)] md:w-32 lg:-right-14 lg:w-36"
          />
        </Reveal>

        <div>
          <div className="flex items-baseline justify-between gap-4">
            <h2 className="font-display text-[clamp(2.75rem,5vw,4.25rem)] font-semibold leading-none">
              <span className="text-gradient">cakes</span>
            </h2>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-butter">Prices per 500 gm</p>
          </div>

          <ul className="mt-6 md:mt-8">
            {CAKES.map((c) => (
              <li key={c.slug}>
                <Link
                  href={`/product/${c.slug}`}
                  onMouseEnter={() => preview(c.slug)}
                  onFocus={() => preview(c.slug)}
                  className={cn(
                    "flex items-baseline justify-between gap-6 rounded py-2 text-xl font-medium lowercase leading-snug transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-butter md:text-[1.6rem]",
                    active === c.slug ? "lg:text-butter" : "hover:text-butter"
                  )}
                >
                  <span>
                    {c.slug === "pinata-cake" ? "piñata " : c.name}
                    {c.slug === "pinata-cake" && <span className="ml-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-blush">with hammer</span>}
                  </span>
                  <span className="tabular-nums">{formatINR(c.price)}</span>
                </Link>
              </li>
            ))}
          </ul>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-x-6 gap-y-4 border-t border-dotted border-cream/50 pt-6">
            <p className="text-sm text-cream/80">Customisation is charged extra.</p>
            <Link href="/menu" className="btn-accent">See the full menu</Link>
          </div>
        </div>
      </div>
    </section>
  );
}
