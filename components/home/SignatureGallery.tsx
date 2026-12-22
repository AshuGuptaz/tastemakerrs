"use client";

import { useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, ArrowLeft } from "lucide-react";
import Reveal from "@/components/ui/Reveal";

const CAKES = [
  { img: "/images/gallery/lily-cake.jpg",          name: "Minimalist Lily",    note: "Elegant, single-tier, pearl finish" },
  { img: "/images/gallery/blueberry-cake.jpg",     name: "Blueberry Gourmet",  note: "Fresh blueberries, gold accent" },
  { img: "/images/gallery/floral-birthday.jpg",    name: "Birthday Florals",   note: "Real flowers, custom topper" },
  { img: "/images/gallery/heart-anniversary.jpg",  name: "Heart of Love",      note: "Pink heart, floral arrangement" },
  { img: "/images/gallery/butterfly-birthday.jpg", name: "Butterfly Dream",    note: "1st birthday, fairy lights, fondant" },
  { img: "/images/gallery/silver-jubilee.jpg",     name: "Silver Jubilee",     note: "3-tier, purple ombré, gold foil" },
  { img: "/images/gallery/candle-cake.jpg",        name: "Artisan Candle",     note: "Hand-sculpted, white glaze, pearls" },
  { img: "/images/gallery/tier-cake.jpg",          name: "Grand Tier",         note: "3-tier, chrysanthemums, fairy lights" },
];

export default function SignatureGallery() {
  const railRef = useRef<HTMLDivElement>(null);

  // Native smooth scroll — buttery, works with trackpad/touch/arrows, never janks.
  const nudge = (dir: 1 | -1) => {
    const el = railRef.current;
    if (el) el.scrollBy({ left: dir * Math.min(el.clientWidth * 0.8, 560), behavior: "smooth" });
  };

  return (
    <section className="section overflow-hidden">
      <div className="container-x flex flex-wrap items-end justify-between gap-4">
        <Reveal className="max-w-2xl">
          <h2 className="t-h2">Fresh from our <span className="text-gradient">kitchen</span></h2>
          <p className="t-lead mt-4 max-w-xl">A few of the cakes we have made for birthdays, weddings and anniversaries around Lucknow.</p>
        </Reveal>
        <div className="hidden gap-2 md:flex">
          <button onClick={() => nudge(-1)} aria-label="Previous cakes" className="grid h-11 w-11 place-items-center rounded-pill border border-line bg-surface text-ink transition-colors hover:border-cocoa/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-flame/40">
            <ArrowLeft className="h-4 w-4" />
          </button>
          <button onClick={() => nudge(1)} aria-label="More cakes" className="grid h-11 w-11 place-items-center rounded-pill border border-line bg-surface text-ink transition-colors hover:border-cocoa/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-flame/40">
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="relative mt-6 md:mt-10">
        {/* edge fades */}
        <div aria-hidden className="pointer-events-none absolute inset-y-0 left-0 z-10 w-8 bg-gradient-to-r from-canvas to-transparent md:w-12" />
        <div aria-hidden className="pointer-events-none absolute inset-y-0 right-0 z-10 w-8 bg-gradient-to-l from-canvas to-transparent md:w-12" />

        <div
          ref={railRef}
          className="no-scrollbar flex snap-x snap-mandatory gap-5 overflow-x-auto overflow-y-hidden scroll-smooth px-5 pb-3 scroll-px-5 md:px-8 md:scroll-px-8 min-[1280px]:px-[calc((100%-80rem)/2+2rem)] min-[1280px]:scroll-px-[calc((100%-80rem)/2+2rem)]"
        >
          {CAKES.map((c, i) => (
            <Reveal as="figure" key={c.name} delay={Math.min(i, 5) * 0.08} y={36} className="w-[14.5rem] shrink-0 snap-start sm:w-[17rem]">
              <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-cream-100">
                <Image src={c.img} alt={c.name} fill sizes="(max-width: 640px) 58vw, 17rem" className="object-cover" />
              </div>
              <figcaption className="mt-3">
                <span className="block font-display text-lg font-semibold text-cocoa">{c.name}</span>
                <span className="block text-sm text-ink-mut">{c.note}</span>
              </figcaption>
            </Reveal>
          ))}

          {/* tail CTA card */}
          <Link
            href="/menu"
            className="focus-ring flex aspect-[4/5] w-[14.5rem] shrink-0 snap-start flex-col justify-end self-start rounded-2xl bg-cocoa p-5 text-cream transition-colors hover:bg-cocoa-deep sm:w-[17rem]"
          >
            <span className="font-display text-2xl font-semibold">See the full menu</span>
            <span className="mt-1 text-sm text-cream/80">30+ cakes, bakes and hampers</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
