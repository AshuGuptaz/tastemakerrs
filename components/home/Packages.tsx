import Image from "next/image";
import Link from "next/link";
import Reveal from "@/components/ui/Reveal";
import TextReveal from "@/components/ui/TextReveal";
import { priceCustomCake } from "@/lib/custom-cake";
import { formatINR } from "@/lib/format";

/** "From" prices use the entry cake on the menu, priced by the same function the order page charges with. */
const BASE = "classic-pineapple";

const PACKAGES = [
  { name: "Petite", weight: "500g", size: "500 g", serves: "Serves 8 to 10", img: "/images/gallery/birthday-cake.jpg", alt: "White cake with hand-painted red petals", focus: "object-[50%_70%]" },
  { name: "Signature", weight: "1kg", size: "1 kg", serves: "Serves 20 to 25", img: "/images/gallery/candle-cake.jpg", alt: "Hand-sculpted cream cake with sugar pearls", focus: "object-[50%_75%]" },
  { name: "Grand", weight: "2kg", size: "2 kg", serves: "Serves 40+", img: "/images/gallery/tier-cake.jpg", alt: "Tiered blue and white cake with roses and fairy lights", focus: "object-[50%_60%]" },
];

/** Three full-height photographs; the one under the cursor opens up (after 21st.dev's Interactive Image Accordion). */
export default function Packages() {
  return (
    <section className="pt-16 md:pt-28">
      <Reveal className="container-x flex flex-wrap items-end justify-between gap-x-12 gap-y-4 pb-9 md:pb-14">
        <TextReveal as="h2" onView className="font-display text-[clamp(2.6rem,6vw,5.25rem)] font-semibold leading-none text-cocoa" segments={[{ text: "Party" }, { text: "packages", className: "text-gradient" }]} />
        <p className="max-w-xs text-pretty leading-relaxed text-ink-mut md:text-lg">
          Choose the size. We make the rest around your celebration.
        </p>
      </Reveal>

      <ul className="no-scrollbar flex snap-x snap-mandatory overflow-x-auto overflow-y-hidden md:h-[min(82vh,50rem)] md:overflow-visible">
        {PACKAGES.map((p) => (
          <li
            key={p.name}
            className="relative h-[68svh] max-h-[34rem] w-[82vw] shrink-0 snap-center overflow-hidden bg-cocoa-deep md:h-auto md:max-h-none md:w-auto md:shrink transition-[flex-grow] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] md:min-w-0 md:flex-1 md:focus-within:grow-[1.55] md:hover:grow-[1.55]"
          >
            <Link
              href={`/custom-cake?base=${BASE}&weight=${p.weight}`}
              className="absolute inset-0 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-butter"
            >
              <Image src={p.img} alt={p.alt} fill sizes="(max-width: 768px) 82vw, 45vw" className={`object-cover ${p.focus}`} />
              <span aria-hidden className="absolute inset-x-0 bottom-0 h-3/5 bg-gradient-to-t from-[#2A140D]/90 via-[#2A140D]/45 to-transparent" />
              <span className="absolute inset-x-0 bottom-0 block p-6 text-cream md:p-8 lg:p-10">
                <span className="block font-display text-[2.5rem] font-semibold leading-none lg:text-[3.25rem]">{p.name}</span>
                <span className="mt-5 flex items-end justify-between gap-4 whitespace-nowrap border-t border-cream/35 pt-4">
                  <span className="text-[0.95rem] leading-snug text-cream/90">
                    {p.size}
                    <br />
                    {p.serves}
                  </span>
                  <span className="text-right">
                    <span className="block text-sm text-cream/80">from</span>
                    <span className="block font-display text-2xl font-semibold tabular-nums leading-tight lg:text-3xl">
                      {formatINR(priceCustomCake({ base: BASE, weight: p.weight }))}
                    </span>
                  </span>
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
