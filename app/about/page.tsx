import type { Metadata } from "next";
import Link from "next/link";
import CTABanner from "@/components/CTABanner";
import PageHeader from "@/components/ui/PageHeader";
import Reveal from "@/components/ui/Reveal";
import TextReveal from "@/components/ui/TextReveal";
import TiltPhoto from "@/components/ui/TiltPhoto";

export const metadata: Metadata = {
  title: "About",
  description: "The story behind The Taste Makerrs: small-batch bakery, premium ingredients, eggless options.",
};

const CAKES = [
  { src: "/images/gallery/engagement-cake.jpg", alt: "Two-tier white engagement cake with fresh daisies and gold rings" },
  { src: "/images/gallery/tier-cake.jpg", alt: "Blue ombré tiered cake with roses and fairy lights" },
  { src: "/images/gallery/bouquet-cake.jpg", alt: "Cake shaped like a wrapped rose bouquet with a pink ribbon" },
];

const PACKAGING = [
  { src: "/brand/v5/mockups/pastry-bags.jpg", alt: "Kraft pastry bags sealed with the TM roundel and pastel scalloped labels" },
  { src: "/brand/v5/mockups/cake-box.jpg", alt: "Sprinkle-print cake box lid, a cake piped with the TM mark, and a scalloped gift tag" },
  { src: "/brand/v5/mockups/cookie-tin.jpg", alt: "Blush rosette-print cookie tin beside a plate of cookies" },
];

export default function AboutPage() {
  return (
    <>
      <PageHeader
        titleSegments={[
          { text: "Made in a kitchen, shared with" },
          { text: "love.", className: "text-gradient" },
        ]}
        photo="about"
        subtitle="A small-batch home bakery where every layer is whisked, every buttercream piped, and every box packed by hand."
      />

      <section className="section">
        <div className="container-x grid gap-6 md:grid-cols-[1.25fr_1fr] md:items-end md:gap-16">
          <TextReveal as="h2" onView className="text-balance font-display text-[clamp(2.6rem,6vw,5.25rem)] font-semibold leading-none text-cocoa" segments={[{ text: "Slow, careful," }, { text: "by hand.", className: "text-gradient" }]} />
          <Reveal>
            <p className="text-pretty text-lg leading-relaxed text-ink-soft">
              We began with a simple idea: a cake should taste as good as it looks. So we use Madagascar
              vanilla, Belgian chocolate and fresh seasonal fruit, and never a pre-mix.
            </p>
            <Link href="/menu" className="focus-ring mt-4 inline-block rounded font-semibold text-cocoa underline decoration-butter decoration-2 underline-offset-4 hover:decoration-cocoa">
              See the menu
            </Link>
          </Reveal>
        </div>
      </section>

      {/* Our own cakes, edge to edge */}
      <ul className="grid grid-cols-2 md:h-[min(80vh,46rem)] md:grid-cols-3">
        {CAKES.map((c, i) => (
          <li key={c.src} className={i === 0 ? "col-span-2 aspect-[4/3] md:col-span-1 md:aspect-auto" : "aspect-[3/4] md:aspect-auto"}>
            <TiltPhoto flat src={c.src} alt={c.alt} sizes="(max-width: 768px) 100vw, 34vw" className="h-full" />
          </li>
        ))}
      </ul>

      <section className="section md:!py-28">
        <Reveal className="container-x flex flex-col items-start gap-8 md:flex-row md:items-center md:gap-16">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/brand/v5/mark-cocoa.svg"
            alt="The Taste Makerrs mark: a T and an m piped in icing on a cocoa cake, ringed with piped dots"
            className="h-40 w-40 shrink-0 md:h-72 md:w-72"
          />
          <div className="max-w-2xl">
            <TextReveal as="h2" onView className="font-display text-[clamp(2.25rem,4.6vw,4rem)] font-semibold leading-none text-cocoa" segments={[{ text: "Written in" }, { text: "icing.", className: "text-gradient" }]} />
            <p className="mt-5 text-pretty text-lg leading-relaxed text-ink-soft">
              Our celebration cakes leave the kitchen with a message piped on top, so our logo is one too: a T and
              an m in a single stroke of icing, ringed with the dots every baker finishes with.
            </p>
          </div>
        </Reveal>
      </section>

      {/* Packaging, edge to edge */}
      <section className="on-dark bg-cocoa">
        <div className="container-x flex flex-col gap-4 py-12 md:flex-row md:items-end md:justify-between md:py-16">
          <TextReveal as="h2" onView className="font-display text-[clamp(2.6rem,6vw,5.25rem)] font-semibold leading-none text-cream" segments={[{ text: "Made to be" }, { text: "unwrapped.", className: "text-gradient" }]} />
          <p className="max-w-xs text-pretty leading-relaxed text-cream/85 md:text-lg">Sprinkles on the lid, and a tag with your message.</p>
        </div>
        <div className="grid md:h-[min(88vh,52rem)] md:grid-cols-2 md:grid-rows-2">
          {PACKAGING.map((p, i) => (
            <TiltPhoto key={p.src} flat src={p.src} alt={p.alt} sizes="(max-width: 768px) 100vw, 50vw" className={i === 0 ? "aspect-square md:row-span-2 md:aspect-auto" : "aspect-[2/1] md:aspect-auto"} />
          ))}
        </div>
      </section>

      <section className="section">
        <div className="container-x">
          <TextReveal as="h2" onView className="t-h2" segments={[{ text: "What we" }, { text: "stand for", className: "text-gradient" }]} />
          <div className="mt-8 grid gap-4 md:mt-10 md:grid-cols-2 md:gap-x-10 md:gap-y-8 lg:grid-cols-4">
            {[
              { t: "Small-batch baking", d: "We bake what we sell that day. Nothing is made to stock." },
              { t: "Premium ingredients", d: "Belgian chocolate, French butter, Madagascar vanilla, real fruit." },
              { t: "Inclusive choices", d: "Eggless on every cake. Sugar-conscious recipes." },
              { t: "Hand-finished", d: "Every flower, drip and pipe is done by hand, so no two cakes are identical." },
            ].map((v) => (
              <div key={v.t} className="border-t border-cocoa/25 pt-4">
                <h3 className="font-display text-xl font-semibold text-cocoa">{v.t}</h3>
                <p className="mt-1.5 leading-relaxed text-ink-mut">{v.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <CTABanner />
    </>
  );
}
