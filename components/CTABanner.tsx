import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import Reveal from "@/components/ui/Reveal";

const CAKES = [
  { src: "/images/gallery/silver-jubilee.jpg", cls: "-left-6 top-10 -rotate-12 xl:left-2" },
  { src: "/images/gallery/heart-anniversary.jpg", cls: "left-16 -bottom-14 rotate-6 xl:left-32" },
  { src: "/images/gallery/wedding-cake.png", cls: "-right-6 top-10 rotate-12 xl:right-2" },
  { src: "/images/gallery/choco-drip.jpg", cls: "right-16 -bottom-14 -rotate-6 xl:right-32" },
];

/**
 * Dark premium CTA panel used at the bottom of inner pages — mirrors the home
 * CTA so the whole site shares the same dark, orange-glow "make plans" moment.
 */
export default function CTABanner() {
  return (
    <section className="section">
      <div className="container-x">
        <Reveal>
          <div className="relative overflow-hidden rounded-[2rem] on-dark bg-cocoa px-6 py-12 text-center md:rounded-[2.5rem] md:px-12 md:py-20">
            {/* orange glow mesh */}
            <div aria-hidden className="pointer-events-none absolute inset-0">
              <div className="absolute left-1/2 top-[-35%] h-[30rem] w-[34rem] -translate-x-1/2 animate-aurora rounded-full bg-[radial-gradient(circle,rgba(240,167,184,0.55),transparent_60%)] blur-2xl" />
              <div className="absolute bottom-[-45%] right-[4%] h-80 w-80 animate-float-slow rounded-full bg-[radial-gradient(circle,rgba(253,186,116,0.40),transparent_62%)] blur-2xl" />
              <div className="absolute bottom-[-30%] left-[6%] h-72 w-72 animate-float rounded-full bg-[radial-gradient(circle,rgba(234,88,12,0.34),transparent_64%)] blur-2xl" />
              <div className="absolute inset-0 bg-grid opacity-[0.07]" />
            </div>

            {/* our cakes frame the message, so the panel is never an empty box */}
            <div aria-hidden className="pointer-events-none absolute inset-0 hidden lg:block">
              {CAKES.map((c) => (
                <span key={c.src} className={`absolute block h-52 w-40 overflow-hidden rounded-[1.5rem] border-4 border-cream shadow-e3 ${c.cls}`}>
                  <Image src={c.src} alt="" fill sizes="160px" className="object-cover" />
                </span>
              ))}
            </div>

            <div className="relative z-10">
              <span className="gradient-ring relative inline-flex items-center gap-2.5 overflow-hidden rounded-pill bg-white/[0.07] px-4 py-[0.45rem] text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-white/70 backdrop-blur-sm">
                <span aria-hidden className="animate-shine pointer-events-none absolute inset-0" style={{ background: "linear-gradient(110deg, transparent 25%, rgba(255,255,255,0.11) 50%, transparent 75%)", backgroundSize: "200% 100%" }} />
                <span className="relative flex h-[5px] w-[5px] shrink-0">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-flame-400 opacity-60" />
                  <span className="relative h-[5px] w-[5px] rounded-full bg-flame-400 shadow-[0_0_5px_2px_rgba(240,167,184,0.65)]" />
                </span>
                Let&apos;s make plans
              </span>
              <h2 className="font-display mx-auto mt-6 max-w-3xl text-balance lg:max-w-xl text-[clamp(2.1rem,4.5vw,3.6rem)] font-semibold leading-[1.05] tracking-tighter2 text-white">
                Let&apos;s make something sweet together.
              </h2>
              <p className="mx-auto mt-5 max-w-xl text-balance text-base lg:max-w-md leading-relaxed text-white/65">
                Order a cake in minutes or tell us about your event — same-day delivery, baked fresh this morning.
              </p>
              <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
                <Link href="/menu" className="btn-accent group">
                  Order your cake
                  <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                </Link>
                <Link
                  href="/contact"
                  className="inline-flex items-center justify-center gap-2 rounded-pill border border-white/20 bg-white/5 px-6 py-3 text-sm font-semibold text-white transition-all duration-300 hover:-translate-y-0.5 hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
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
