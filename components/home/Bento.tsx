import Image from "next/image";
import { ChefHat, Check, Home, MapPin, Star, Truck } from "lucide-react";
import Reveal from "@/components/ui/Reveal";

const LOVED = [
  { src: "/images/gallery/tier-cake.jpg", cls: "left-[4%] top-6 -rotate-6 z-0" },
  { src: "/images/gallery/lily-cake.jpg", cls: "left-1/2 top-3 -translate-x-1/2 z-10" },
  { src: "/images/gallery/butterfly-birthday.jpg", cls: "right-[4%] top-6 rotate-6 z-0" },
];

const FLAVOURS = [
  { name: "Chocolate", src: "/images/gallery/choco-drip.jpg" },
  { name: "Rasmalai", src: "/images/gallery/silver-jubilee.jpg" },
  { name: "Blueberry", src: "/images/gallery/blueberry-cake.jpg" },
  { name: "Strawberry", src: "/images/gallery/heart-anniversary.jpg" },
];

// Same four steps the customer sees on /track/:id
const STEPS = [
  { Icon: Check, label: "Confirmed", done: true },
  { Icon: ChefHat, label: "In our kitchen", done: true },
  { Icon: Truck, label: "On its way", now: true },
  { Icon: Home, label: "Delivered" },
];

function Card({ title, copy, className, children }: { title: string; copy: string; className: string; children: React.ReactNode }) {
  return (
    <article className="surface surface-hover group flex h-full flex-col overflow-hidden p-5">
      <div aria-hidden className={`relative h-52 overflow-hidden rounded-[1.25rem] ${className}`}>{children}</div>
      <div className="px-1 pb-1 pt-5">
        <h3 className="font-display text-2xl font-semibold text-cocoa">{title}</h3>
        <p className="mt-1.5 max-w-md text-[0.95rem] leading-relaxed text-ink-mut">{copy}</p>
      </div>
    </article>
  );
}

/** "Why us" — asymmetric 7/5 · 5/7 bento, each tile on its own brand pastel. */
export default function Bento() {
  return (
    <section className="section">
      <div className="container-x">
        <Reveal className="mx-auto max-w-2xl text-center">
          <span className="t-eyebrow justify-center">Why The Taste Makerrs</span>
          <h2 className="t-h2 mt-4">
            Everything a celebration <span className="text-gradient">deserves</span>.
          </h2>
          <p className="t-lead mx-auto mt-4 max-w-xl">
            Baked to order, delivered the same day, and eggless whenever you ask.
          </p>
        </Reveal>

        <div className="mt-10 grid gap-5 md:grid-cols-12">
          <Reveal className="md:col-span-7">
            <Card title="Same-day across Lucknow" copy="Sealed, temperature-controlled and at your door the same day — anywhere in the city." className="bg-sage/40">
              <div className="bg-dots absolute inset-0" />
              <svg className="absolute inset-0 h-full w-full" viewBox="0 0 560 208" fill="none" preserveAspectRatio="none">
                <path d="M70 158 C 170 150, 190 66, 300 84 S 430 150, 490 56" stroke="#6A2A1B" strokeWidth="3" strokeDasharray="2 10" strokeLinecap="round" />
              </svg>
              <span className="absolute left-[12.5%] top-[76%] grid h-12 w-12 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-cocoa text-cream shadow-e2">
                <ChefHat className="h-5 w-5" />
              </span>
              <span className="absolute left-[53.5%] top-[40%] grid h-12 w-12 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-butter text-cocoa shadow-e2 transition-transform duration-500 group-hover:translate-x-[-10%]">
                <Truck className="h-5 w-5" />
              </span>
              <span className="absolute left-[87.5%] top-[27%] grid h-12 w-12 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-surface text-cocoa shadow-e2">
                <MapPin className="h-5 w-5" />
              </span>
              <span className="absolute left-[19%] top-[76%] -translate-y-1/2 rounded-pill bg-surface px-3 py-1.5 text-xs font-semibold text-ink shadow-e1">Aishbagh kitchen</span>
              <span className="absolute bottom-4 right-4 rounded-pill bg-cocoa px-3 py-1.5 text-xs font-semibold text-cream shadow-e1">Your door, today</span>
            </Card>
          </Reveal>

          <Reveal delay={0.06} className="md:col-span-5">
            <Card title="Loved & top-rated" copy="Averaging 4.9 stars, with the same care on every single cake." className="bg-blush/40">
              {LOVED.map((c) => (
                <span key={c.src} className={`absolute block h-40 w-[34%] overflow-hidden rounded-2xl border-4 border-surface shadow-e2 ${c.cls}`}>
                  <Image src={c.src} alt="" fill sizes="160px" className="object-cover" />
                </span>
              ))}
              <span className="absolute bottom-3 left-1/2 z-20 inline-flex -translate-x-1/2 items-center gap-1.5 whitespace-nowrap rounded-pill bg-surface px-3.5 py-1.5 text-sm font-semibold text-ink shadow-e2">
                {[0, 1, 2, 3, 4].map((i) => <Star key={i} className="h-3.5 w-3.5 fill-flame text-flame" />)} 4.9
              </span>
            </Card>
          </Reveal>

          <Reveal delay={0.06} className="md:col-span-5">
            <Card title="Every flavour & diet" copy="From classic chocolate to rasmalai, eggless on request." className="bg-butter/40">
              <div className="grid h-full grid-cols-4 place-items-center gap-2 px-4">
                {FLAVOURS.map((f, i) => (
                  <span key={f.name} className={`flex w-full flex-col items-center gap-2.5 ${i % 2 ? "translate-y-3" : "-translate-y-3"}`}>
                    <span className="relative block aspect-square w-full max-w-[5.5rem] overflow-hidden rounded-full border-4 border-surface shadow-e2">
                      <Image src={f.src} alt="" fill sizes="96px" className="object-cover" />
                    </span>
                    <span className="text-xs font-semibold text-cocoa">{f.name}</span>
                  </span>
                ))}
              </div>
            </Card>
          </Reveal>

          <Reveal delay={0.1} className="md:col-span-7">
            <Card title="Order in minutes, follow every step" copy="Pick, pay and track — you'll know exactly where your cake is, from oven to doorstep." className="bg-peri/30">
              <div className="flex h-full items-center px-4 lg:px-8">
                <ol className="relative grid w-full grid-cols-4">
                  <span className="absolute left-[12.5%] right-[12.5%] top-6 h-1 -translate-y-1/2 rounded-full bg-surface">
                    <span className="block h-full w-2/3 rounded-full bg-cocoa" />
                  </span>
                  {STEPS.map(({ Icon, label, done, now }) => (
                    <li key={label} className="relative flex flex-col items-center gap-3 text-center">
                      <span className={`grid h-12 w-12 place-items-center rounded-full shadow-e1 ${done ? "bg-cocoa text-cream" : now ? "bg-butter text-cocoa ring-4 ring-surface" : "bg-surface text-ink-mut"}`}>
                        <Icon className="h-5 w-5" />
                      </span>
                      <span className={`text-xs font-semibold lg:text-sm ${done || now ? "text-cocoa" : "text-ink-mut"}`}>{label}</span>
                    </li>
                  ))}
                </ol>
              </div>
            </Card>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
