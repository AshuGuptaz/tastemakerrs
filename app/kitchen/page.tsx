import type { Metadata } from "next";
import { ClipboardCheck, Leaf, ShieldCheck } from "lucide-react";
import CTABanner from "@/components/CTABanner";
import PageHeader from "@/components/ui/PageHeader";
import ProcessStory from "@/components/kitchen/ProcessStory";

export const metadata: Metadata = {
  title: "Our Kitchen",
  description: "Take a peek into our kitchen — how we source, bake and pack every order.",
};

export default function KitchenPage() {
  return (
    <>
      <PageHeader
        eyebrow="Behind the scenes"
        titleSegments={[
          { text: "From our" },
          { text: "kitchen", className: "text-gradient" },
          { text: "to your door." },
        ]}
        subtitle="Watch your cake come to life — mixed, baked, frosted and delivered, all by hand."
      />

      <section className="section !pb-0">
        <div className="container-x">
          <div className="mx-auto max-w-2xl text-center">
            <span className="t-eyebrow">The process</span>
            <h2 className="t-h2 mt-3">The journey of your <span className="text-gradient">cake</span></h2>
            <p className="t-lead mx-auto mt-4 max-w-xl">
              Scroll to watch every order come together — from raw ingredients to your doorstep.
            </p>
          </div>
        </div>
      </section>

      <ProcessStory />

      <section className="section">
        <div className="container-x grid gap-4 md:grid-cols-3 md:gap-5">
          {[
            { Icon: ShieldCheck, tone: "bg-butter/50", t: "FSSAI-registered kitchen", d: "Licensed, pure-veg and audited — hygiene logged daily." },
            { Icon: ClipboardCheck, tone: "bg-peri/40", t: "Hygiene SOP", d: "ISO-22000 inspired protocols. Daily kitchen logs." },
            { Icon: Leaf, tone: "bg-sage/50", t: "100% Pure Veg", d: "Eggless on request for every cake in the menu." },
          ].map((b) => (
            <div key={b.t} className="card p-6">
              <span aria-hidden className={`grid h-12 w-12 place-items-center rounded-2xl text-cocoa ${b.tone}`}>
                <b.Icon className="h-5 w-5" />
              </span>
              <h3 className="mt-4 font-display text-xl font-semibold text-cocoa">{b.t}</h3>
              <p className="mt-1.5 text-[0.95rem] leading-relaxed text-ink-mut">{b.d}</p>
            </div>
          ))}
        </div>
      </section>

      <CTABanner />
    </>
  );
}
