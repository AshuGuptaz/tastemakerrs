"use client";

import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence } from "framer-motion";
import { Search, X, MessageCircle } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { CATEGORIES, PRODUCTS, CATEGORY_META } from "@/lib/products";
import type { Category } from "@/types/product";
import ProductCard from "@/components/ProductCard";
import ProductCardSkeleton from "@/components/ProductCardSkeleton";
import Filters, { MAX_PRICE, setMenuParam } from "@/components/Filters";
import PageHeader from "@/components/ui/PageHeader";
import TextReveal from "@/components/ui/TextReveal";
import { matchesQuery } from "@/lib/menu-search";
import { whatsappLink } from "@/lib/site";

const GRID = "grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 md:grid-cols-3 md:gap-y-12 lg:grid-cols-4";

function MenuContent() {
  const sp = useSearchParams();
  // Guard against malformed URL params: an unknown ?cat= must not index into
  // CATEGORY_META (would throw & white-screen), and a non-numeric ?max= must not
  // become NaN (would filter out every product with no explanation).
  const rawCat = sp.get("cat") || "all";
  const cat = (rawCat === "all" || rawCat in CATEGORY_META ? rawCat : "all") as Category | "all";
  const flavor = sp.get("flavor") || "";
  const bestseller = sp.get("bs") === "1";
  const parsedMax = Number(sp.get("max"));
  const max = Number.isFinite(parsedMax) && parsedMax > 0 ? parsedMax : MAX_PRICE;
  const sort = sp.get("sort") || "featured";
  const q = (sp.get("q") || "").slice(0, 60);

  // Typing stays instant (local state); the URL commit is debounced.
  const [qInput, setQInput] = useState(q);
  const qTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => setQInput(q), [q]); // back/forward, Reset
  useEffect(() => () => clearTimeout(qTimer.current), []);
  const onSearch = (v: string) => {
    setQInput(v);
    clearTimeout(qTimer.current);
    qTimer.current = setTimeout(() => {
      if (window.location.pathname === "/menu") setMenuParam("q", v.trim() || null); // not if they have since left
    }, 200);
  };

  const filtered = useMemo(() => {
    return PRODUCTS.filter((p) => {
      if (cat !== "all" && p.category !== cat) return false;
      if (flavor && !p.flavors.includes(flavor)) return false;
      if (bestseller && !p.bestseller) return false;
      if (p.price > max) return false;
      if (!matchesQuery(p, q)) return false;
      return true;
    });
  }, [cat, flavor, bestseller, max, q]);

  const sorted = useMemo(() => {
    const list = [...filtered];
    if (sort === "price-asc") list.sort((a, b) => a.price - b.price);
    else if (sort === "price-desc") list.sort((a, b) => b.price - a.price);
    else if (sort === "name") list.sort((a, b) => a.name.localeCompare(b.name));
    return list;
  }, [filtered, sort]);

  // Untouched menu reads like a menu, one course after another; any filter gives a single grid.
  const browsing = cat === "all" && !flavor && !bestseller && max >= MAX_PRICE && sort === "featured" && !q;
  const groups = browsing
    ? CATEGORIES.map((c) => ({ key: c as string, title: CATEGORY_META[c].label, items: sorted.filter((p) => p.category === c) }))
    : [{ key: "results", title: null, items: sorted }];

  return (
    <>
      {/* Header */}
      <PageHeader
        titleSegments={[
          { text: "Cakes & treats for" },
          { text: "every craving.", className: "text-gradient" },
        ]}
        photo="menu"
        subtitle="Baked to order in Lucknow. Every cake can be made eggless."
      />
      <section className="section">
        <Filters cat={cat} flavor={flavor} bestseller={bestseller} max={max} sort={sort}>
          <div className="relative">
            <label htmlFor="menu-search" className="sr-only">Search the menu</label>
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-mut/70" />
            <input
              id="menu-search"
              type="search"
              inputMode="search"
              enterKeyHint="search"
              autoComplete="off"
              value={qInput}
              onChange={(e) => onSearch(e.target.value)}
              placeholder="Search the menu"
              className="input h-12 !rounded-pill !border-cocoa/25 !bg-surface/70 !pl-11 !pr-11 [&::-webkit-search-cancel-button]:hidden"
            />
            {qInput && (
              <button
                type="button"
                onClick={() => onSearch("")}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-pill text-ink-mut hover:bg-ink/[0.05] hover:text-ink focus-ring"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </Filters>

        <div className="container-x mt-8 md:mt-12">
          {!browsing && sorted.length > 0 && (
            <p className="mb-6 text-ink-mut" aria-live="polite">
              <b className="text-ink">{sorted.length}</b> {sorted.length === 1 ? "treat" : "treats"}
              <Link href="/menu" scroll={false} className="focus-ring ml-4 rounded font-semibold text-cocoa underline decoration-butter decoration-2 underline-offset-4 hover:decoration-cocoa">Show everything</Link>
            </p>
          )}
          {sorted.length === 0 ? (
            <div className="max-w-xl py-6 md:py-12" aria-live="polite">
              <h2 className="t-h2">{q ? <>No “{q}” yet.</> : "Nothing matches that."}</h2>
              <p className="t-lead mt-4">Ask us. If it can be baked, we&apos;ll probably say yes.</p>
              <div className="mt-7 flex flex-wrap items-center gap-x-7 gap-y-4">
                <a
                  href={whatsappLink(q ? `Hi, do you make “${q}”? I couldn't find it on the menu.` : "Hi, I couldn't find what I'm looking for on the menu.")}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-accent"
                >
                  <MessageCircle className="h-4 w-4" /> Ask on WhatsApp
                </a>
                <Link href="/menu" scroll={false} className="focus-ring rounded font-semibold text-cocoa underline decoration-butter decoration-2 underline-offset-4">Show everything</Link>
              </div>
            </div>
          ) : (
            <div className="space-y-14 md:space-y-24">
              {groups.map((g) => (
                <section key={g.key} aria-label={g.title ?? "Results"}>
                  {g.title && g.key !== CATEGORIES[0] && (
                    <TextReveal as="h2" onView className="mb-6 font-display text-[clamp(2.6rem,6vw,5.25rem)] font-semibold leading-none text-cocoa md:mb-9" segments={[{ text: g.title }]} />
                  )}
                  <div className={GRID}>
                    <AnimatePresence mode="popLayout">
                      {g.items.map((p, i) => (
                        <ProductCard key={p.id} product={p} index={i} />
                      ))}
                    </AnimatePresence>
                  </div>
                </section>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}

export default function MenuPage() {
  return (
    <Suspense
      fallback={
        <>
          <div className="skeleton -mt-[72px] h-[27rem] md:-mt-[76px] md:h-[min(68vh,40rem)]" />
          <section className="section">
            <div className={`container-x ${GRID}`}>
              {Array.from({ length: 8 }).map((_, i) => <ProductCardSkeleton key={i} />)}
            </div>
          </section>
        </>
      }
    >
      <MenuContent />
    </Suspense>
  );
}
