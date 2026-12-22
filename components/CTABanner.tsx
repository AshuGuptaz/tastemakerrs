import Image from "next/image";
import Link from "next/link";
import Reveal from "@/components/ui/Reveal";

const CAKES = [
  { src: "/images/gallery/silver-jubilee.jpg", cls: "-left-6 top-10 -rotate-12 xl:left-2" },
  { src: "/images/gallery/heart-anniversary.jpg", cls: "left-16 -bottom-14 rotate-6 xl:left-32" },
  { src: "/images/gallery/wedding-cake.png", cls: "-right-6 top-10 rotate-12 xl:right-2" },
  { src: "/images/gallery/choco-drip.jpg", cls: "right-16 -bottom-14 -rotate-6 xl:right-32" },
];

/** Closing call to action, framed by our own cakes. Shared by home and inner pages. */
export default function CTABanner({ title = "Let's make something sweet together." }: { title?: string }) {
  return (
    <section className="section">
      <div className="container-x">
        <Reveal>
          <div className="on-dark relative overflow-hidden rounded-[1.5rem] bg-cocoa px-6 py-12 text-center md:px-12 md:py-20">
            <div aria-hidden className="pointer-events-none absolute inset-0 hidden lg:block">
              {CAKES.map((c) => (
                <span key={c.src} className={`absolute block h-52 w-40 overflow-hidden rounded-2xl border-4 border-cream ${c.cls}`}>
                  <Image src={c.src} alt="" fill sizes="160px" className="object-cover" />
                </span>
              ))}
            </div>

            <div className="relative z-10">
              <h2 className="mx-auto max-w-xl text-balance font-display text-[clamp(2.1rem,4.2vw,3.25rem)] font-semibold leading-[1.05] text-cream">
                {title}
              </h2>
              <p className="mx-auto mt-4 max-w-md text-balance leading-relaxed text-cream/80">
                Order from the menu for same-day delivery, or tell us what you have in mind.
              </p>
              <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                <Link href="/menu" className="btn-accent">Order a cake</Link>
                <Link
                  href="/contact"
                  className="inline-flex items-center justify-center rounded-pill border border-cream/35 px-6 py-3 text-sm font-semibold text-cream transition-colors hover:bg-cream/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cream/50"
                >
                  Talk to us
                </Link>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
