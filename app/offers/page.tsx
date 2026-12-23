import type { Metadata } from "next";
import Link from "next/link";
import CouponCodeChip from "@/components/CouponCodeChip";
import PageHeader from "@/components/ui/PageHeader";

export const metadata: Metadata = {
  title: "Offers",
  description: "Active offers and combos at The Taste Makerrs.",
};

type Offer = {
  big: string; // the saving, set large
  t: string;
  desc: string;
  code?: string; // present → copyable code that works at checkout
};

// NOTE: `code` values and copy here must stay in sync with the launch coupons
// (BUILTIN_COUPONS in lib/pricing.ts + their eligibility in lib/coupons.ts):
// FIRSTBITE is first-order-only and BDAY150 is once per customer, so say so —
// otherwise the code is rejected at checkout with no warning here.
const OFFERS: Offer[] = [
  { big: "10% off", t: "First Bite", desc: "On your first order.", code: "FIRSTBITE" },
  { big: "₹150 off", t: "Birthday", desc: "On orders of ₹999 or more, once per customer.", code: "BDAY150" },
  { big: "20% off", t: "Hamper Love", desc: "On your whole order.", code: "HAMPER20" },
  { big: "10% off", t: "Bulk Treats", desc: "On orders of ₹3,000 or more.", code: "BULK10" },
  { big: "₹999", t: "Sweet Combo", desc: "A cake and 6 cupcakes. Add both to your cart and write “Sweet Combo” in your delivery notes." },
];

export default function OffersPage() {
  return (
    <>
      <PageHeader
        titleSegments={[
          { text: "Offers you" },
          { text: "can't resist.", className: "text-gradient" },
        ]}
        photo="cookie"
        subtitle="Copy a code and paste it at checkout. One code per order."
      />

      <section className="section">
        <div className="container-x">
          <ul className="divide-y divide-cocoa/20 border-b border-cocoa/20">
            {OFFERS.map((o) => (
              <li key={o.t} className="grid gap-3 py-7 md:grid-cols-[1.15fr_1fr_15rem] md:items-center md:gap-10 md:py-9">
                <p className="font-display text-[clamp(3rem,7vw,6rem)] font-semibold leading-none text-cocoa">{o.big}</p>
                <div>
                  <h2 className="font-display text-2xl font-semibold text-cocoa">{o.t}</h2>
                  <p className="mt-1 max-w-sm text-pretty leading-relaxed text-ink-mut">{o.desc}</p>
                </div>
                {o.code && <CouponCodeChip code={o.code} />}
              </li>
            ))}
          </ul>
          <Link href="/menu" className="btn-accent mt-10 !px-9 !py-4 text-base">Order from the menu</Link>
        </div>
      </section>
    </>
  );
}
