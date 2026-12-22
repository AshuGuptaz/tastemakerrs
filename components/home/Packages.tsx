import Link from "next/link";
import Image from "next/image";
import Reveal from "@/components/ui/Reveal";

type Pkg = {
  name: string;
  img: string;
  price: string;
  serves: string;
  features: string[];
  popular?: boolean;
};

const PACKAGES: Pkg[] = [
  {
    name: "Petite",
    img: "/images/gallery/heart-anniversary.jpg",
    price: "₹699",
    serves: "Serves 8–10",
    features: [
      "500g custom celebration cake",
      "Choice of 2 flavours",
      "Smooth buttercream finish",
      "Personalised message topper",
      "Eggless on request",
    ],
  },
  {
    name: "Signature",
    img: "/images/gallery/silver-jubilee.jpg",
    price: "₹1,499",
    serves: "Serves 20–25",
    popular: true,
    features: [
      "1kg custom cake, any shape",
      "Choice of 4 premium flavours",
      "Designer finish + edible photo print",
      "Box of 6 matching cupcakes",
      "Priority same-day delivery",
      "Complimentary cake stand",
    ],
  },
  {
    name: "Grand",
    img: "/images/gallery/wedding-cake.png",
    price: "₹2,999",
    serves: "Serves 40+",
    features: [
      "2kg multi-tier showstopper",
      "Unlimited flavour combinations",
      "Luxury finish & sugar art",
      "1:1 design consultation",
      "12 cupcakes + 2 dessert jars",
      "White-glove delivery & setup",
    ],
  },
];

const sentence = (items: string[]) => items.map((t, i) => (i ? t[0].toLowerCase() + t.slice(1) : t)).join(", ") + ".";

/** Packages set like a bakery price list rather than three plan cards. */
export default function Packages() {
  return (
    <section className="section">
      <div className="container-x grid gap-8 lg:grid-cols-[1fr_2.4fr] lg:gap-14">
        <Reveal className="self-start lg:sticky lg:top-28">
          <h2 className="t-h2">Party <span className="text-gradient">packages</span></h2>
          <p className="t-lead mt-4 max-w-sm">Pick a size, then choose your flavours and design.</p>
        </Reveal>

        <ul className="divide-y divide-cream/20 border-y border-cream/20">
          {PACKAGES.map((p, i) => (
            <Reveal as="li" key={p.name} delay={i * 0.1} y={28} className="grid grid-cols-[5.5rem_1fr] gap-x-4 gap-y-4 py-6 md:grid-cols-[8.5rem_1fr_auto] md:items-center md:gap-x-8">
              <span className="relative block aspect-square overflow-hidden rounded-2xl">
                <Image src={p.img} alt="" fill sizes="136px" className="object-cover" />
              </span>
              <div>
                <h3 className="font-display text-2xl font-semibold text-cream md:text-3xl">{p.name}</h3>
                <p className="mt-0.5 text-sm font-semibold text-butter">{p.serves}{p.popular && ", our most popular"}</p>
                <p className="mt-2 hidden max-w-md text-[0.95rem] leading-relaxed text-cream/80 md:block">{sentence(p.features)}</p>
              </div>
              <p className="col-span-2 text-[0.95rem] leading-relaxed text-cream/80 md:hidden">{sentence(p.features)}</p>
              <div className="col-span-2 flex items-center justify-between gap-4 md:col-span-1 md:flex-col md:items-end">
                <span className="font-display text-3xl font-semibold text-cream">{p.price}</span>
                <Link href="/custom-cake" aria-label={`Order the ${p.name} package`} className="btn-accent">Order</Link>
              </div>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
