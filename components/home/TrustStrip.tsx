import type { ReactNode } from "react";
import AnimatedCounter from "@/components/AnimatedCounter";
import Reveal from "@/components/ui/Reveal";

const FACTS: { id: string; fact: ReactNode; detail: string }[] = [
  { id: "rating", fact: <AnimatedCounter value={4.9} decimals={1} suffix=" / 5" />, detail: "average customer rating" },
  { id: "cakes", fact: <AnimatedCounter value={2000} suffix="+" />, detail: "cakes baked across Lucknow" },
  { id: "veg", fact: <AnimatedCounter value={100} suffix="%" />, detail: "pure veg, FSSAI-certified kitchen" },
  { id: "delivery", fact: "Same day", detail: "delivery when you order before noon" },
];

/** Facts under the hero: they rise in one by one, count up, and carry the headline glint. */
export default function TrustStrip() {
  return (
    <section className="border-b border-cream-300/70">
      <dl className="container-x grid grid-cols-2 gap-x-6 gap-y-7 py-8 md:grid-cols-4 md:py-12">
        {FACTS.map(({ id, fact, detail }, i) => (
          <Reveal key={id} delay={i * 0.12} y={32}>
            <dt className="font-display text-[clamp(1.9rem,3.4vw,3rem)] font-semibold leading-tight tabular-nums">
              <span className="text-gradient" style={{ animationDelay: `${1.6 + i * 0.25}s` }}>{fact}</span>
            </dt>
            <dd className="mt-1 text-sm text-ink-mut md:text-base">{detail}</dd>
          </Reveal>
        ))}
      </dl>
    </section>
  );
}
