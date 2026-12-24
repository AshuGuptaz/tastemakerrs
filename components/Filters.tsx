"use client";

import type { ReactNode } from "react";
import { useState } from "react";
import { m } from "framer-motion";
import { SlidersHorizontal } from "lucide-react";
import { CATEGORIES, CATEGORY_META, ALL_FLAVORS } from "@/lib/products";
import type { Category } from "@/types/product";
import { formatINR } from "@/lib/format";

/** "No limit" for the price filter; matches the menu page's default. */
export const MAX_PRICE = 2500;
const PRICES = [100, 300, 600, 1000];

/**
 * Set or clear one menu filter in the URL. The filtering is all client-side, so this uses
 * history.replaceState (which useSearchParams follows) instead of a router round trip: instant,
 * and it reads the live URL, so two quick changes can't overwrite each other.
 */
export function setMenuParam(key: string, val: string | null) {
  const next = new URLSearchParams(window.location.search);
  if (val) next.set(key, val);
  else next.delete(key);
  const qs = next.toString();
  window.history.replaceState(null, "", qs ? `/menu?${qs}` : "/menu");
}

type Props = {
  cat: Category | "all";
  flavor: string;
  bestseller: boolean;
  max: number;
  sort: string;
  /** the search box, which leads the second row */
  children: ReactNode;
};

const selectCls =
  "focus-ring h-12 min-w-0 rounded-pill select-line border border-cocoa/25 bg-surface/70 pl-4 pr-9 text-sm font-medium text-ink max-md:w-full";

/** Categories as large tabs, then search, price, flavour and sort on one line. Phones fold the selects away. */
export default function Filters({ cat, flavor, bestseller, max, sort, children }: Props) {
  const [open, setOpen] = useState(false);
  const active = (flavor ? 1 : 0) + (bestseller ? 1 : 0) + (max < MAX_PRICE ? 1 : 0) + (sort !== "featured" ? 1 : 0);
  // a price that came in by link still shows in the list
  const prices = max < MAX_PRICE && !PRICES.includes(max) ? [...PRICES, max].sort((a, b) => a - b) : PRICES;

  return (
    <div className="container-x">
      <div role="group" aria-label="Category" className="no-scrollbar -mx-5 flex gap-6 overflow-x-auto px-5 md:mx-0 md:gap-9 md:px-0">
        {(["all", ...CATEGORIES] as const).map((c) => (
          <button
            key={c}
            onClick={() => setMenuParam("cat", c === "all" ? null : c)}
            aria-pressed={cat === c}
            className={`focus-ring relative shrink-0 rounded pb-2.5 pt-1 font-display text-2xl font-semibold transition-colors md:text-3xl ${cat === c ? "text-cocoa" : "text-cocoa/65 hover:text-cocoa"}`}
          >
            {c === "all" ? "All" : CATEGORY_META[c].label}
            {cat === c && (
              <m.span layoutId="menu-cat-line" className="absolute inset-x-0 bottom-0 h-[3px] rounded-full bg-cocoa" transition={{ type: "spring", stiffness: 500, damping: 38 }} />
            )}
          </button>
        ))}
      </div>

      <div className="mt-5 flex items-center gap-3 md:mt-7">
        <div className="min-w-0 flex-1">{children}</div>
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-controls="menu-more-filters"
          aria-label={`Filters${active ? `, ${active} active` : ""}`}
          className={`focus-ring relative grid h-12 w-12 shrink-0 place-items-center rounded-pill border md:hidden ${open ? "border-cocoa bg-cocoa text-cream" : "border-cocoa/25 bg-surface/70 text-cocoa"}`}
        >
          <SlidersHorizontal className="h-5 w-5" />
          {active > 0 && <span aria-hidden className="absolute -right-1 -top-1 grid h-5 w-5 place-items-center rounded-full bg-butter text-xs font-bold text-cocoa">{active}</span>}
        </button>
        <div id="menu-more-filters" className="hidden items-center gap-3 md:flex">{selects()}</div>
      </div>
      {open && <div className="mt-3 grid grid-cols-2 gap-3 md:hidden">{selects()}</div>}
    </div>
  );

  function selects() {
    return (
      <>
        <select aria-label="Price" value={max < MAX_PRICE ? max : ""} onChange={(e) => setMenuParam("max", e.target.value || null)} className={selectCls}>
          <option value="">Any price</option>
          {prices.map((n) => <option key={n} value={n}>Up to {formatINR(n)}</option>)}
        </select>
        <select aria-label="Flavour" value={flavor} onChange={(e) => setMenuParam("flavor", e.target.value || null)} className={`${selectCls} capitalize`}>
          <option value="">All flavours</option>
          {ALL_FLAVORS.map((f) => <option key={f} value={f}>{f}</option>)}
        </select>
        <select aria-label="Sort" value={sort} onChange={(e) => setMenuParam("sort", e.target.value === "featured" ? null : e.target.value)} className={selectCls}>
          <option value="featured">Featured</option>
          <option value="price-asc">Price: low to high</option>
          <option value="price-desc">Price: high to low</option>
          <option value="name">Name A to Z</option>
        </select>
        <button
          type="button"
          onClick={() => setMenuParam("bs", bestseller ? null : "1")}
          aria-pressed={bestseller}
          className={`focus-ring h-12 rounded-pill border px-4 text-sm font-medium transition-colors ${bestseller ? "border-cocoa bg-cocoa text-cream" : "border-cocoa/25 bg-surface/70 text-ink hover:border-cocoa/60"}`}
        >
          Bestsellers
        </button>
      </>
    );
  }
}
