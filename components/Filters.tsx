"use client";

import { CATEGORIES, CATEGORY_META, ALL_FLAVORS } from "@/lib/products";
import type { Category } from "@/types/product";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { m } from "framer-motion";
import { ChevronDown, SlidersHorizontal } from "lucide-react";
import { formatINR } from "@/lib/format";

type Props = {
  cat: Category | "all";
  flavor: string;
  bestseller: boolean;
  max: number;
};

export default function Filters({ cat, flavor, bestseller, max }: Props) {
  const router = useRouter();
  const sp = useSearchParams();

  const update = (key: string, val: string | null) => {
    const next = new URLSearchParams(sp.toString());
    if (val === null || val === "") next.delete(key);
    else next.set(key, val);
    router.replace(`/menu?${next.toString()}`, { scroll: false });
  };

  // Local state keeps the range thumb instant-responsive while the URL commit is debounced.
  const [localMax, setLocalMax] = useState(max);
  const maxTimeout = useRef<ReturnType<typeof setTimeout>>();

  // Keep in sync when the URL-sourced prop changes (e.g. Reset, back/forward).
  useEffect(() => setLocalMax(max), [max]);
  useEffect(() => () => clearTimeout(maxTimeout.current), []);

  const onMaxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setLocalMax(Number(val));
    clearTimeout(maxTimeout.current);
    maxTimeout.current = setTimeout(() => update("max", val), 150);
  };

  // Phones: categories stay visible as a swipeable row; the rest folds away so
  // products start on the first screen. Desktop always shows the full sidebar.
  const [open, setOpen] = useState(false);
  const activeCount = (flavor ? 1 : 0) + (bestseller ? 1 : 0) + (max < 2500 ? 1 : 0);

  return (
    <div className="min-w-0 md:sticky md:top-24 md:rounded-[1.5rem] md:border md:border-line md:bg-surface md:p-5 md:shadow-e1">
      <h2 className="t-h3 hidden md:block">Filters</h2>

      <div className="md:mt-4">
        <p id="filter-cat-label" className="label max-md:sr-only">Category</p>
        <div role="group" aria-labelledby="filter-cat-label" className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 py-1 md:mx-0 md:flex-wrap md:overflow-visible md:p-0">
          {([{ key: "all", label: "All", value: null as Category | null }, ...CATEGORIES.map((c) => ({ key: c, label: CATEGORY_META[c].label, value: c }))]).map((opt) => {
            const active = opt.value === null ? cat === "all" : cat === opt.value;
            return (
              <button
                key={opt.key}
                onClick={() => update("cat", opt.value)}
                aria-pressed={active}
                className={`relative shrink-0 rounded-pill px-4 py-2.5 text-sm font-semibold transition focus-ring md:px-3 md:py-1.5 ${active ? "text-white" : "border border-line bg-surface hover:border-ink/20"}`}
              >
                {active && (
                  <m.span
                    layoutId="menu-cat-pill"
                    className="absolute inset-0 rounded-pill bg-flame"
                    transition={{ type: "spring", stiffness: 500, damping: 35 }}
                  />
                )}
                <span className="relative z-10">{opt.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls="menu-more-filters"
        className="mt-3 flex min-h-11 w-full items-center gap-2.5 rounded-pill border border-line bg-surface px-4 text-sm font-semibold text-ink shadow-e1 focus-ring md:hidden"
      >
        <SlidersHorizontal className="h-4 w-4 text-flame" />
        Price, flavour &amp; more
        {activeCount > 0 && (
          <span className="grid h-5 min-w-5 place-items-center rounded-pill bg-flame px-1.5 text-xs text-cream">
            {activeCount}<span className="sr-only"> active</span>
          </span>
        )}
        <ChevronDown className={`ml-auto h-4 w-4 text-ink-mut transition-transform duration-300 ${open ? "rotate-180" : ""}`} />
      </button>

      <div
        id="menu-more-filters"
        className={`${open ? "block" : "hidden"} max-md:mt-3 max-md:rounded-[1.5rem] max-md:border max-md:border-line max-md:bg-surface max-md:p-5 max-md:shadow-e1 md:block`}
      >
      <div className="md:mt-5">
        <label htmlFor="filter-max" className="label">Max price · {formatINR(localMax)}</label>
        <input
          id="filter-max" type="range" min={50} max={2500} step={50} value={localMax}
          onChange={onMaxChange}
          aria-label={`Maximum price, ${formatINR(localMax)}`}
          className="w-full accent-flame"
        />
      </div>

      <div className="mt-5">
        <label htmlFor="filter-flavor" className="label">Flavour</label>
        <select
          id="filter-flavor"
          value={flavor}
          onChange={(e) => update("flavor", e.target.value || null)}
          className="input"
        >
          <option value="">All flavours</option>
          {ALL_FLAVORS.map((f) => (
            <option key={f} value={f}>{f}</option>
          ))}
        </select>
      </div>

      <div className="mt-5 flex items-center gap-3">
        <input
          id="bs" type="checkbox" checked={bestseller}
          onChange={(e) => update("bs", e.target.checked ? "1" : null)}
          className="h-5 w-5 accent-flame"
        />
        <label htmlFor="bs" className="text-sm font-semibold">Bestsellers only</label>
      </div>

      <button onClick={() => router.replace("/menu")} className="btn-line mt-6 w-full justify-center">
        Reset filters
      </button>
      </div>
    </div>
  );
}
