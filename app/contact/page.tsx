import { Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { whatsappLink } from "@/lib/site";
import PageHeader from "@/components/ui/PageHeader";
import Reveal from "@/components/ui/Reveal";
import TextReveal from "@/components/ui/TextReveal";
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
        photo="contact"
        subtitle="For custom cakes, bulk orders, weddings and corporate gifting. Message us on WhatsApp and we'll be back in 2 hours."
      />

      <section className="section">
        <div className="container-x">
          <Reveal className="flex flex-col items-start gap-7 md:flex-row md:items-end md:justify-between md:gap-14">
            <div>
              <TextReveal as="h2" onView className="max-w-3xl text-balance font-display text-[clamp(2.6rem,6vw,5.25rem)] font-semibold leading-none text-cocoa" segments={[{ text: "Order in a" }, { text: "single message.", className: "text-gradient" }]} />
              <p className="mt-5 max-w-md text-pretty text-lg leading-relaxed text-ink-soft">
                Tell us the flavour, size and date. We&apos;ll confirm the design, price and delivery.
              </p>
            </div>
            <a href={whatsappLink("Hi, I want to order")} target="_blank" rel="noopener noreferrer" className="btn-accent shrink-0 !px-9 !py-4 text-base">
              <MessageCircle className="h-5 w-5" /> Chat on WhatsApp
            </a>
          </Reveal>

          <Reveal delay={0.08} className="mt-12 grid gap-x-10 md:mt-20 md:grid-cols-3">
            {DIRECT.map(({ Icon, title, text, href }) => (
              <a
                key={title}
                href={href}
                {...(href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                className="focus-ring group flex items-start gap-4 border-t border-cocoa/20 py-6"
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
