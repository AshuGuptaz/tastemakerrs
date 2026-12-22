import { ShieldCheck, Star, Truck, Heart } from "lucide-react";
import Reveal from "@/components/ui/Reveal";

const ITEMS = [
  { Icon: Star, title: "4.9 average", sub: "Rated by our customers", fill: true },
  { Icon: Heart, title: "2,000+ cakes", sub: "Baked across Lucknow" },
  { Icon: ShieldCheck, title: "FSSAI certified", sub: "100% pure veg kitchen" },
  { Icon: Truck, title: "Same-day delivery", sub: "Sealed & insulated" },
];

/** One proof bar under the hero — every trust signal stated once. */
export default function TrustStrip() {
  return (
    <section className="pt-6 md:pt-10">
      <div className="container-x">
        <Reveal>
          <ul className="surface grid grid-cols-2 gap-x-3 gap-y-5 p-5 md:grid-cols-4 md:gap-0 md:divide-x md:divide-line md:px-2 md:py-6">
            {ITEMS.map(({ Icon, title, sub, fill }) => (
              <li key={title} className="flex items-center gap-2.5 md:justify-center md:gap-3.5 md:px-3">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-cream text-flame md:h-11 md:w-11">
                  <Icon className={`h-[18px] w-[18px] md:h-5 md:w-5 ${fill ? "fill-flame" : ""}`} />
                </span>
                <span className="min-w-0">
                  <span className="block font-display text-[0.95rem] font-semibold leading-tight text-cocoa md:text-lg">{title}</span>
                  <span className="mt-0.5 block text-xs leading-snug text-ink-mut md:text-[0.8rem]">{sub}</span>
                </span>
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}
