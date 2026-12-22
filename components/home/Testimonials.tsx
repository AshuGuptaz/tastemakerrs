"use client";

import { m, useReducedMotion } from "framer-motion";
import { Star } from "lucide-react";
import Reveal from "@/components/ui/Reveal";

type Review = { name: string; role: string; quote: string };

const REVIEWS: Review[] = [
  { name: "Anya", role: "Birthday order", quote: "Ordered a bento cake for my daughter — stunning design in her favourite colours, and it tasted even better than it looked." },
  { name: "Eva & Martin", role: "Wedding cake", quote: "Endless compliments on our wedding cake. Eggless, but you'd never know — moist, balanced, beautifully finished." },
  { name: "Larry", role: "Festive hamper", quote: "Sent the hamper to my parents in another city. Arrived perfect, packaging on point — they couldn't stop talking about it." },
  { name: "Priya", role: "Repeat customer", quote: "The rasmalai fusion cake is unreal. It's now my go-to for every single celebration." },
  { name: "Karan", role: "Same-day delivery", quote: "Same-day actually meant same-day. Fresh, on time, and genuinely gorgeous." },
  { name: "Meera", role: "Eggless order", quote: "Eggless and still incredibly moist — finally a bakery that gets it right without compromising on taste." },
  { name: "Rohan", role: "Custom photo cake", quote: "Customised a photo cake in minutes and they called to confirm every detail. Premium service end to end." },
  { name: "Sara", role: "Chocolate lover", quote: "The truffle cake is the best chocolate cake I've had in the city. Period." },
  { name: "Aditya", role: "Kids' party", quote: "The pinata cake was the star of the party — the kids absolutely went wild for it." },
  { name: "Nisha", role: "Anniversary", quote: "Beautiful, fresh, and the cream is so light. Worth every rupee and then some." },
];

function Card({ r }: { r: Review }) {
  return (
    <m.figure
      whileHover={{ y: -4 }}
      transition={{ type: "spring", stiffness: 300, damping: 22 }}
      className="surface flex w-[300px] shrink-0 flex-col p-6 sm:w-[350px]"
    >
      <div className="mb-3 flex gap-0.5 text-flame">
        {Array.from({ length: 5 }).map((_, i) => (
          <Star key={i} className="h-4 w-4 fill-flame" />
        ))}
      </div>
      <blockquote className="text-[0.95rem] leading-relaxed text-ink-soft">&ldquo;{r.quote}&rdquo;</blockquote>
      <figcaption className="mt-auto flex pt-5 items-center gap-3">
        <span className="grid h-10 w-10 place-items-center rounded-full bg-flame font-semibold text-white">{r.name.charAt(0)}</span>
        <span>
          <span className="block text-sm font-semibold text-ink">{r.name}</span>
          <span className="block text-xs text-ink-mut">{r.role}</span>
        </span>
      </figcaption>
    </m.figure>
  );
}

function Row({ items, reverse = false, duration = 42 }: { items: Review[]; reverse?: boolean; duration?: number }) {
  const reduce = useReducedMotion();
  // Reduced motion: no auto-scrolling marquee and no duplicated set — a single,
  // user-scrollable (swipe / trackpad / keyboard) row so every review is reachable.
  if (reduce) {
    return (
      <div
        className="no-scrollbar overflow-x-auto px-5 md:px-8"
        tabIndex={0}
        role="region"
        aria-label="Customer reviews"
      >
        <div className="flex w-max gap-5">
          {items.map((r) => (
            <Card key={r.name} r={r} />
          ))}
        </div>
      </div>
    );
  }
  return (
    <div className="overflow-hidden">
      <m.div
        className="flex w-max gap-5"
        animate={reduce ? undefined : { x: reverse ? ["-50%", "0%"] : ["0%", "-50%"] }}
        transition={reduce ? undefined : { x: { repeat: Infinity, repeatType: "loop", duration, ease: "linear" } }}
        style={{ willChange: reduce ? "auto" : "transform" }}
      >
        {[...items, ...items].map((r, i) => (
          <Card key={`${r.name}-${i}`} r={r} />
        ))}
      </m.div>
    </div>
  );
}

export default function Testimonials() {
  return (
    <section className="section">
      <div className="container-x">
        <Reveal className="mx-auto max-w-2xl text-center">
          <span className="t-eyebrow justify-center">In their words</span>
          <h2 className="t-h2 mt-4">A little sweetness, a lot of <span className="text-gradient">love</span>.</h2>
        </Reveal>
      </div>

      <div className="relative mt-8 md:mt-10">
        <div className="space-y-5">
          <Row items={REVIEWS.slice(0, 5)} duration={40} />
          <div className="hidden md:block">
            <Row items={REVIEWS.slice(5, 10)} reverse duration={46} />
          </div>
        </div>
        {/* edge fades to the warm canvas */}
        <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-8 bg-gradient-to-r from-[#F6E7C9] to-transparent md:w-28" />
        <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-8 bg-gradient-to-l from-[#F6E7C9] to-transparent md:w-28" />
      </div>
    </section>
  );
}
