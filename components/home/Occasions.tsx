import Link from "next/link";
import Image from "next/image";
import Reveal from "@/components/ui/Reveal";

const OCCASIONS = [
  { title: "Birthdays", copy: "Bento, photo and pinata cakes.", img: "/images/gallery/top-cake.png", href: "/menu?cat=cakes" },
  { title: "Weddings & anniversaries", copy: "Tiered cakes with fresh flowers.", img: "/images/gallery/engagement-cake.jpg", href: "/custom-cake" },
  { title: "Corporate & bulk gifting", copy: "Hampers and chocolate boxes with your branding.", img: "/images/gallery/cookie-bouquet.jpg", href: "/menu?cat=hampers" },
];

export default function Occasions() {
  return (
    <section className="section">
      <div className="container-x grid gap-6 lg:grid-cols-[1fr_3fr] lg:gap-10">
        <Reveal>
          <h2 className="t-h2">What are you celebrating?</h2>
          <Link href="/custom-cake" className="mt-4 inline-block font-semibold text-cocoa underline decoration-butter decoration-2 underline-offset-4 hover:decoration-cocoa">
            Design a cake for it
          </Link>
        </Reveal>

        <div className="no-scrollbar -mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-px-5 px-5 md:mx-0 md:grid md:grid-cols-3 md:gap-5 md:overflow-visible md:px-0">
          {OCCASIONS.map((o) => (
            <Link key={o.title} href={o.href} className="focus-ring group w-[66vw] max-w-[18rem] shrink-0 snap-start rounded-2xl md:w-auto md:max-w-none">
              <span className="relative block aspect-[4/5] overflow-hidden rounded-2xl">
                <Image src={o.img} alt="" fill sizes="(max-width: 768px) 66vw, 25vw" className="object-cover transition-transform duration-500 group-hover:scale-[1.03]" />
              </span>
              <h3 className="mt-3 font-display text-xl font-semibold text-cocoa group-hover:underline group-hover:underline-offset-4">{o.title}</h3>
              <p className="mt-0.5 text-sm text-ink-mut">{o.copy}</p>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
