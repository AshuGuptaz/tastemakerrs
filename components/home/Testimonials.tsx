import Image from "next/image";
import Link from "next/link";
import Reveal from "@/components/ui/Reveal";

const LEAD = { name: "Priya", role: "Repeat customer", quote: "The rasmalai fusion cake is unreal. It's now my go-to for every single celebration." };
const MORE = [
  { name: "Karan", role: "Same-day delivery", quote: "Same-day actually meant same-day. Fresh, on time, and genuinely gorgeous." },
  { name: "Rohan", role: "Custom photo cake", quote: "Customised a photo cake in minutes and they called to confirm every detail." },
];

/** One lead quote beside the cake it is about, two short ones under it. */
export default function Testimonials() {
  return (
    <section className="section">
      <Reveal className="container-x grid gap-8 md:grid-cols-[1fr_1.7fr] md:items-center md:gap-14">
        <Link href="/product/rasmalai-fusion" className="focus-ring group block rounded-2xl">
          <span className="relative block aspect-[4/3] overflow-hidden rounded-2xl md:aspect-[4/5]">
            <Image src="/images/gallery/silver-jubilee.jpg" alt="Rasmalai Fusion cake" fill sizes="(max-width: 768px) 100vw, 36vw" className="object-cover" />
          </span>
          <span className="mt-3 block text-sm font-semibold text-cocoa underline-offset-4 group-hover:underline">Rasmalai Fusion</span>
        </Link>
        <div>
          <h2 className="sr-only">What customers say</h2>
          <figure>
            <blockquote className="text-pretty font-display text-[clamp(1.75rem,3.6vw,3rem)] font-semibold leading-[1.15] text-cocoa">&ldquo;{LEAD.quote}&rdquo;</blockquote>
            <figcaption className="mt-4 text-ink-mut"><b className="text-ink">{LEAD.name}</b>, {LEAD.role.toLowerCase()}</figcaption>
          </figure>
          <div className="mt-8 grid gap-6 border-t border-cocoa/20 pt-7 sm:grid-cols-2 sm:gap-10 md:mt-12">
            {MORE.map((r) => (
              <figure key={r.name}>
                <blockquote className="leading-relaxed text-ink-soft">&ldquo;{r.quote}&rdquo;</blockquote>
                <figcaption className="mt-2 text-sm text-ink-mut"><b className="text-ink">{r.name}</b>, {r.role.toLowerCase()}</figcaption>
              </figure>
            ))}
          </div>
        </div>
      </Reveal>
    </section>
  );
}
