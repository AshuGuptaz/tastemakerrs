import { Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { whatsappLink } from "@/lib/site";
import PageHeader from "@/components/ui/PageHeader";
import Reveal from "@/components/ui/Reveal";
import type { Metadata } from "next";

const DIRECT = [
  { Icon: Phone, title: "Call us", text: "+91 79057 17007", href: "tel:+917905717007" },
  { Icon: Mail, title: "Email us", text: "tastemakerrs@gmail.com", href: "mailto:tastemakerrs@gmail.com" },
  {
    Icon: MapPin,
    title: "Find our kitchen",
    text: "20B Water Works Road, Aishbagh, Lucknow, Uttar Pradesh",
    href: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent("20B Water Works Road, Aishbagh, Lucknow, Uttar Pradesh")}`,
  },
];

export const metadata: Metadata = {
  title: "Contact Us",
  description: "Questions about an order, a custom cake or a gift hamper? Reach The Taste Makerrs on WhatsApp, phone or email.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <>
      <PageHeader
        titleSegments={[
          { text: "Let's make" },
          { text: "sweet", className: "text-gradient" },
          { text: "plans" },
        ]}
        photos={["/images/gallery/engagement-cake.jpg", "/images/gallery/wedding-cake.png", "/images/gallery/cookie-bouquet.jpg"]}
        subtitle="For custom cakes, bulk orders, weddings and corporate gifting. Message us on WhatsApp and we'll be back in 2 hours."
      />

      <section className="section">
        <div className="container-x grid gap-5 lg:grid-cols-[1.5fr_1fr]">
          <Reveal className="rounded-[1.5rem] bg-cream p-6 md:p-12">
            <h2 className="t-h2">
              Order in a <span className="text-gradient">single message</span>.
            </h2>
            <p className="t-lead mt-4 max-w-md">
              Tell us the flavour, size and date. We&apos;ll confirm the design, price and delivery on WhatsApp.
            </p>


            <a href={whatsappLink("Hi, I want to order")} target="_blank" rel="noopener noreferrer" className="btn-accent mt-7 !px-8 !py-4 text-base">
              <MessageCircle className="h-5 w-5" /> Chat on WhatsApp
            </a>
            <p className="mt-4 text-xs text-ink-mut">Opens WhatsApp with a message ready to send.</p>
          </Reveal>

          <Reveal delay={0.08} className="grid content-center divide-y divide-cream-300 md:max-lg:grid-cols-3 md:max-lg:gap-6 md:max-lg:divide-y-0 lg:px-6">
            {DIRECT.map(({ Icon, title, text, href }) => (
              <a
                key={title}
                href={href}
                {...(href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                className="focus-ring group flex items-start gap-4 rounded-xl py-5"
              >
                <Icon aria-hidden className="mt-1 h-5 w-5 shrink-0 text-cocoa" />
                <span className="min-w-0">
                  <span className="block font-display text-xl font-semibold text-cocoa">{title}</span>
                  <span className="mt-0.5 block break-words text-[0.95rem] leading-relaxed text-ink-mut transition-colors group-hover:text-flame">{text}</span>
                </span>
              </a>
            ))}
          </Reveal>
        </div>
      </section>
    </>
  );
}
