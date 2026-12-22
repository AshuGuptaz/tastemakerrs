import type { Metadata } from "next";
import CTABanner from "@/components/CTABanner";
import PageHeader from "@/components/ui/PageHeader";
import ProcessStory from "@/components/kitchen/ProcessStory";

export const metadata: Metadata = {
  title: "Our Kitchen",
  description: "See inside our kitchen and how we source, bake and pack every order.",
};

export default function KitchenPage() {
  return (
    <>
      <PageHeader
        titleSegments={[
          { text: "From our" },
          { text: "kitchen", className: "text-gradient" },
          { text: "to your door." },
        ]}
        photos={["/images/gallery/rectangle-cake.jpg", "/images/gallery/lily-cake.jpg", "/images/gallery/cupcake-bouquet.png"]}
        subtitle="Scroll to follow one cake from mixing bowl to doorstep."
      />

      <ProcessStory />

      <section className="section">
        <div className="container-x grid gap-4 md:grid-cols-3 md:gap-10">
          {[
            { t: "FSSAI-registered kitchen", d: "Licensed and audited, with hygiene logged every day." },
            { t: "Hygiene SOP", d: "ISO-22000 inspired protocols. Daily kitchen logs." },
            { t: "100% Pure Veg", d: "Eggless on request for every cake in the menu." },
          ].map((b) => (
            <div key={b.t} className="border-t border-cocoa/25 pt-4">
              <h2 className="font-display text-xl font-semibold text-cocoa">{b.t}</h2>
              <p className="mt-1.5 leading-relaxed text-ink-mut">{b.d}</p>
            </div>
          ))}
        </div>
      </section>

      <CTABanner />
    </>
  );
}
