"use client";

import { useRef, type FocusEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { m, useScroll, useTransform } from "framer-motion";
import TextReveal from "@/components/ui/TextReveal";

const PANELS = [
  { title: "Birthdays", img: "/images/gallery/blueberry-cake.jpg", alt: "Blueberry birthday cake with a gold topper", pos: "50% 60%", href: "/menu?cat=cakes" },
  { title: "Weddings", img: "/images/gallery/engagement-cake.jpg", alt: "Tiered white cake covered in fresh daisies", pos: "50% 55%", href: "/custom-cake" },
  { title: "First birthdays", img: "/images/gallery/butterfly-birthday.jpg", alt: "Two-tier first birthday cake with pink butterflies", pos: "50% 60%", href: "/custom-cake" },
  { title: "Mother's Day", img: "/images/gallery/rectangle-cake.jpg", alt: "Cream cake piped with ruffles and fresh roses", pos: "50% 55%", href: "/custom-cake" },
  { title: "Gifting", img: "/images/gallery/cookie-bouquet.jpg", alt: "Bouquet of decorated cookies tied with a blue ribbon", pos: "50% 45%", href: "/menu?cat=hampers" },
];

// Track width in vw on larger screens: headline panel + photo panels. The track travels
// whatever does not fit, and the section is tall enough to scroll 1:1 with it.
const INTRO = 42;
const PANEL = 36;
const TRAVEL = INTRO + PANELS.length * PANEL - 100;

/**
 * Full-height photographs, edge to edge. Larger screens: the section pins and scrolling
 * down moves the photos sideways. Phones and reduced motion: an ordinary swipe row.
 */
export default function Celebrations() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const x = useTransform(scrollYProgress, [0, 1], ["0vw", `-${TRAVEL}vw`]);

  // Tabbing to a photo that is off to the side scrolls the page to where it is on screen.
  const follow = (i: number) => (e: FocusEvent<HTMLAnchorElement>) => {
    const el = ref.current;
    if (!el || !e.currentTarget.matches(":focus-visible") || !window.matchMedia("(min-width: 768px) and (prefers-reduced-motion: no-preference)").matches) return;
    const vw = window.innerWidth / 100;
    const shift = Math.min(TRAVEL, Math.max(0, INTRO + i * PANEL - (100 - PANEL) / 2));
    window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY + shift * vw });
  };

  return (
    <section ref={ref} style={{ "--travel": `${TRAVEL}vw` } as React.CSSProperties} className="relative md:motion-safe:h-[calc(100svh+var(--travel))]">
      <div className="no-scrollbar snap-x snap-mandatory overflow-x-auto overflow-y-hidden md:snap-none md:motion-safe:sticky md:motion-safe:top-0 md:motion-safe:h-[100svh] md:motion-safe:overflow-clip">
        <m.div style={{ x }} className="flex w-max flex-wrap max-md:!transform-none motion-reduce:!transform-none md:h-[100svh] md:min-h-[36rem] md:flex-nowrap">
          <div className="sticky left-0 flex w-screen flex-col justify-end px-5 pb-7 pt-12 md:static md:w-[42vw] md:justify-center md:py-0 md:pl-[max(2rem,calc((100vw-80rem)/2+2rem))] md:pr-8">
            <TextReveal as="h2" onView className="font-display text-[clamp(2.6rem,5.6vw,5.5rem)] font-semibold leading-[0.98] text-cocoa" segments={[{ text: "What are you" }, { text: "celebrating?", className: "text-gradient" }]} />
            <Link href="/custom-cake" className="focus-ring mt-5 self-start rounded font-semibold text-cocoa underline decoration-butter decoration-2 underline-offset-4 hover:decoration-cocoa md:mt-8 md:text-lg">
              Design a cake for it
            </Link>
          </div>
          <ul className="flex basis-full md:basis-auto">
            {PANELS.map((p, i) => (
              <li key={p.title} className="h-[70svh] max-h-[36rem] w-[82vw] shrink-0 snap-center md:h-full md:max-h-none md:w-[36vw]">
                <Link href={p.href} onFocus={follow(i)} className="group relative block h-full overflow-hidden focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-butter">
                  <Image src={p.img} alt={p.alt} fill sizes="(max-width: 768px) 82vw, 36vw" style={{ objectPosition: p.pos }} className="object-cover transition-transform duration-1000 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]" />
                  <span aria-hidden className="absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-[#2A140D]/85 to-transparent" />
                  <h3 className="absolute inset-x-0 bottom-0 p-6 font-display text-[2rem] font-semibold leading-none text-cream md:p-9 md:text-[clamp(2rem,3.2vw,3.25rem)]">{p.title}</h3>
                </Link>
              </li>
            ))}
          </ul>
        </m.div>
      </div>
    </section>
  );
}
