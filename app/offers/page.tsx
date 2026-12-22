import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import CouponCodeChip from "@/components/CouponCodeChip";
import PageHeader from "@/components/ui/PageHeader";

export const metadata: Metadata = {
  title: "Offers",
  description: "Active offers and combos at The Taste Makerrs.",
};

type Offer = {
  t: string;
  desc: string;
  bg: string;
  img: string;
  code?: string; // present → copyable code that works at checkout
  pos?: string; // object-position, when the subject sits low in the photo
  note?: string; // present → how to redeem (no checkout code)
};

// NOTE: `code` values and copy here must stay in sync with the launch coupons
// (BUILTIN_COUPONS in lib/pricing.ts + their eligibility in lib/coupons.ts):
// FIRSTBITE is first-order-only and BDAY150 is once per customer, so say so —
// otherwise the code is rejected at checkout with no warning here.
const OFFERS: Offer[] = [
  { t: "First Bite",  desc: "10% off your first order",         code: "FIRSTBITE", bg: "bg-peach-100",  img: "https://images.unsplash.com/photo-1559553156-2e97137af16f?auto=format&fit=crop&w=900&q=80" },
  { t: "Birthday",    desc: "₹150 off orders ≥ ₹999, once per customer", code: "BDAY150",   bg: "bg-cream-200",  img: "https://images.unsplash.com/photo-1517427294546-5aa121f68e8a?auto=format&fit=crop&w=900&q=80", pos: "object-[50%_72%]" },
  { t: "Hamper Love", desc: "20% off your order",                code: "HAMPER20",  bg: "bg-sky-100",    img: "https://images.unsplash.com/photo-1687795097254-f019f9d7fd17?auto=format&fit=crop&w=900&q=80" },
  { t: "Bulk Treats", desc: "10% off orders ≥ ₹3,000",         code: "BULK10",    bg: "bg-peach-200",  img: "https://images.unsplash.com/photo-1569896254409-ac66c17041d2?auto=format&fit=crop&w=900&q=80" },
  { t: "Sweet Combo", desc: "Cake + 6 cupcakes for ₹999",      note: "Add both to your cart and mention “Sweet Combo” in your delivery notes.", bg: "bg-cocoa-50", img: "https://images.unsplash.com/photo-1551404973-7dec6ee9bba7?auto=format&fit=crop&w=900&q=80", pos: "object-bottom" },
];

export default function OffersPage() {
  return (
    <>
      <PageHeader
        eyebrow="Sweet deals"
        titleSegments={[
          { text: "Offers you" },
          { text: "can't resist.", className: "text-gradient" },
        ]}
        photos={["/images/gallery/cookie-bouquet.jpg", "/images/gallery/butterfly-birthday.jpg", "/images/gallery/walnut-cake.jpg"]}
        subtitle="Copy a code and paste it at checkout — one code per order."
      />

      <section className="section bg-canvas">
        <div className="container-x grid gap-5 sm:grid-cols-2 lg:grid-cols-6">
          {OFFERS.map((o, i) => (
            <div
              key={o.t}
              // two lead offers, then three — five cards always fill the grid
              className={`card flex flex-col overflow-hidden ${i < 2 ? "lg:col-span-3" : "lg:col-span-2"} ${i === OFFERS.length - 1 ? "sm:max-lg:col-span-2" : ""}`}
            >
              <div className={`relative overflow-hidden ${i < 2 ? "aspect-[4/3] lg:aspect-[2/1]" : "aspect-[4/3]"} ${i === OFFERS.length - 1 ? "sm:max-lg:aspect-[2/1]" : ""} ${o.bg}`}>
                <Image src={o.img} alt={o.t} fill sizes="(max-width: 640px) 100vw, 50vw" className={`object-cover ${o.pos ?? ""}`} />
                <div className="absolute inset-0 bg-gradient-to-t from-wine/20 to-transparent" />
              </div>
              <div className="flex flex-1 flex-col p-6">
                <h3 className="font-display text-2xl font-semibold text-cocoa">{o.t}</h3>
                <p className="mt-1 text-ink-mut">{o.desc}</p>

                {o.code ? (
                  <CouponCodeChip code={o.code} />
                ) : (
                  <p className="mt-4 rounded-2xl bg-cream-100 px-4 py-2.5 text-xs leading-relaxed text-ink-soft">
                    {o.note}
                  </p>
                )}

                <div className="mt-auto pt-5">
                  <Link href="/menu" className="btn-accent w-full">Shop now</Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
