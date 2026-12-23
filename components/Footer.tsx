import Link from "next/link";
import Image from "next/image";
import Reveal from "@/components/ui/Reveal";
import { whatsappLink } from "@/lib/site";

const SHOP = [
  { href: "/menu?cat=cakes", label: "Cakes" },
  { href: "/menu?cat=muffins", label: "Muffins" },
  { href: "/menu?cat=cookies", label: "Cookies" },
  { href: "/menu?cat=hampers", label: "Hampers" },
  { href: "/custom-cake", label: "Customize" },
];
const HOUSE = [
  { href: "/about", label: "About" },
  { href: "/kitchen", label: "Our Kitchen" },
  { href: "/offers", label: "Offers" },
  { href: "/contact", label: "Contact" },
];
const POLICIES = [
  { href: "/delivery-policy", label: "Delivery & Refunds" },
  { href: "/privacy-policy", label: "Privacy Policy" },
  { href: "/terms", label: "Terms & Conditions" },
];
const SOCIAL = [
  { href: "https://instagram.com/thetastemakerrs", label: "Instagram" },
  { href: "https://facebook.com/thetastemakerrs", label: "Facebook" },
  { href: whatsappLink(), label: "WhatsApp" },
];
const MAP = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent("20B Water Works Road, Aishbagh, Lucknow, Uttar Pradesh")}`;

const ring = "rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-butter";
// a butter line draws itself under the word on hover
const draw = `${ring} bg-gradient-to-r from-butter to-butter bg-[length:0%_2px] bg-[position:0_100%] bg-no-repeat pb-1 transition-[background-size] duration-500 ease-out hover:bg-[length:100%_2px]`;
const external = { target: "_blank", rel: "noopener noreferrer" };

function BigLinks({ label, links }: { label: string; links: { href: string; label: string }[] }) {
  return (
    <nav aria-label={label}>
      <ul className="space-y-2 font-display text-[clamp(1.5rem,2.5vw,2.25rem)] font-semibold leading-tight md:space-y-2.5">
        {links.map((l) => (
          <li key={l.href}><Link href={l.href} className={draw}>{l.label}</Link></li>
        ))}
      </ul>
    </nav>
  );
}

/** Closing band on cocoa satin: large links, a real address, and the wordmark across the full width. */
export default function Footer() {
  return (
    <footer className="on-dark relative isolate overflow-hidden bg-cocoa-deep text-cream">
      <Image src="/images/cocoa-silk.webp" alt="" fill unoptimized className="satin-drift -z-10 object-cover" />

      <div className="container-x pt-16 md:pt-24">
        <div className="grid grid-cols-2 gap-x-6 gap-y-12 md:grid-cols-[1fr_1fr_1.5fr] md:gap-10">
          <BigLinks label="Shop" links={SHOP} />
          <BigLinks label="The bakery" links={HOUSE} />

          <div className="max-md:col-span-2 md:justify-self-end">
            <a href="tel:+917905717007" className={`${draw} whitespace-nowrap font-display text-[clamp(1.9rem,3.4vw,3rem)] font-semibold leading-tight`}>
              +91 79057 17007
            </a>
            <address className="mt-5 space-y-2 not-italic leading-relaxed text-cream/90 md:text-lg">
              <p><a href="mailto:tastemakerrs@gmail.com" className={draw}>tastemakerrs@gmail.com</a></p>
              <p><a href={MAP} {...external} className={draw}>20B Water Works Road, Aishbagh, Lucknow</a></p>
            </address>
            <ul className="mt-7 flex flex-wrap gap-x-6 gap-y-2 font-semibold">
              {SOCIAL.map((s) => (
                <li key={s.label}><a href={s.href} {...external} className={draw}>{s.label}</a></li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <Reveal y={48} className="mt-14 md:mt-20 lg:px-8">
        <Link href="/" aria-label="The Taste Makerrs, home" className={`block ${ring}`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/v5/wordmark-cream.svg" alt="" width={700} height={170} loading="lazy" className="h-auto w-full select-none" />
        </Link>
      </Reveal>

      <div className="container-x flex flex-col gap-4 pb-8 pt-4 text-sm text-cream/85 md:flex-row md:justify-between md:pb-10">
        <p>© {new Date().getFullYear()} The Taste Makerrs</p>
        <ul className="flex flex-wrap gap-x-6 gap-y-2">
          {POLICIES.map((l) => (
            <li key={l.href}><Link href={l.href} className={draw}>{l.label}</Link></li>
          ))}
        </ul>
      </div>
    </footer>
  );
}
