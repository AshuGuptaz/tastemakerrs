import Image from "next/image";
import Link from "next/link";
import Reveal from "@/components/ui/Reveal";

/** Closing call to action: message on the left, one large cake on the right. */
export default function CTABanner() {
  return (
    <section className="section">
      <div className="container-x">
        <Reveal>
          <div className="on-dark grid overflow-hidden rounded-[1.5rem] bg-cocoa md:grid-cols-2">
            <div className="flex flex-col justify-center px-6 py-10 sm:px-10 md:py-16 lg:px-16 lg:py-24">
              <h2 className="text-balance font-display text-[clamp(2.1rem,3.8vw,3.25rem)] font-semibold leading-[1.08] text-cream">
                Let&apos;s plan your <span className="text-gradient">next cake</span>.
              </h2>
              <p className="mt-4 max-w-md text-pretty leading-relaxed text-cream/80 lg:text-lg">
                Order before noon for same-day delivery in Lucknow. For weddings, events and custom designs, we&apos;ll plan it with you.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link href="/menu" className="btn-accent">Order a cake</Link>
                <Link
                  href="/contact"
                  className="inline-flex items-center justify-center rounded-pill border border-cream/35 px-6 py-3 text-sm font-semibold text-cream transition-colors hover:bg-cream/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cream/50"
                >
                  Contact us
                </Link>
              </div>
            </div>
            <div className="relative order-first aspect-[4/3] md:order-none md:aspect-auto">
              <Image
                src="/images/gallery/birthday-cake.jpg"
                alt="White cake decorated with red petals"
                fill
                sizes="(max-width: 768px) 100vw, 640px"
                className="object-cover object-[50%_62%]"
              />
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
