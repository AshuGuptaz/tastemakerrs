const FACTS = [
  { fact: "4.9 out of 5", detail: "average customer rating" },
  { fact: "2,000+ cakes", detail: "baked across Lucknow" },
  { fact: "100% pure veg", detail: "FSSAI-certified kitchen" },
  { fact: "Same day", detail: "when you order before noon" },
];

/** Plain facts under the hero, set as type. */
export default function TrustStrip() {
  return (
    <section className="border-b border-cream-300/70">
      <dl className="container-x grid grid-cols-2 gap-x-6 gap-y-5 py-7 md:grid-cols-4 md:py-9">
        {FACTS.map(({ fact, detail }) => (
          <div key={fact}>
            <dt className="font-display text-xl font-semibold text-cocoa md:text-2xl">{fact}</dt>
            <dd className="mt-0.5 text-sm text-ink-mut">{detail}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
