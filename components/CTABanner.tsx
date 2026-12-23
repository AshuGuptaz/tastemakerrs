"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Reveal from "@/components/ui/Reveal";

const MAX = 40; // same limit as the message field in the cake studio
const IDEAS = ["happy birthday", "just married", "best mum ever"];

/** Largest type (in % of the cake's width) at which the message still fits inside the piped ring. */
function icingSize(text: string) {
  const longest = Math.max(...text.split(/\s+/).map((w) => w.length), 1);
  return Math.max(6, Math.min(15, 60 / (0.6 * longest), Math.sqrt(2700 / (0.72 * text.length))));
}

/** Closing call to action: write the message, see it piped, carry it into the cake studio. */
export default function CTABanner() {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const piped = message.trim() || "say it with icing";

  return (
    <section className="section overflow-hidden">
      <div className="container-x grid items-center gap-10 md:grid-cols-[1.1fr_1fr] md:gap-14">
        <div>
          <h2 className="font-display text-[clamp(2.4rem,5vw,4.25rem)] font-semibold leading-[1.02] text-cocoa">
            What should your cake <span className="text-gradient">say?</span>
          </h2>
          <form
            className="mt-7 max-w-lg md:mt-9"
            onSubmit={(e) => {
              e.preventDefault();
              const text = message.trim();
              router.push(text ? `/custom-cake?message=${encodeURIComponent(text)}` : "/custom-cake");
            }}
          >
            <label htmlFor="cta-message" className="text-sm font-semibold text-ink-soft">Your message</label>
            <input
              id="cta-message"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              maxLength={MAX}
              autoComplete="off"
              placeholder="say it with icing"
              className="mt-1 block w-full rounded-none border-0 border-b-2 border-cocoa/35 bg-transparent px-0 py-2.5 font-display text-2xl text-cocoa placeholder:text-cocoa/45 focus:border-cocoa focus:outline-none focus:ring-0 md:text-3xl"
            />
            <p className="mt-3 text-sm text-ink-mut">
              Try{" "}
              {IDEAS.map((t, i) => (
                <span key={t}>
                  <button type="button" onClick={() => setMessage(t)} className="focus-ring rounded py-1 font-semibold text-cocoa underline decoration-butter decoration-2 underline-offset-4 hover:decoration-cocoa">{t}</button>
                  {i < IDEAS.length - 1 ? ", " : ""}
                </span>
              ))}
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-4">
              <button type="submit" className="btn-accent !px-8 !py-4 text-base">Design this cake</button>
              <Link href="/menu" className="focus-ring rounded font-semibold text-cocoa underline-offset-4 hover:underline">Order from the menu</Link>
            </div>
          </form>
        </div>

        <Reveal className="relative order-first mx-auto w-full max-w-[17rem] md:order-none md:max-w-[30rem]">
          {/* the brand's cake seen from above: cocoa disc, piped cream border */}
          <div className="relative aspect-square [container-type:inline-size]">
            <svg viewBox="0 0 400 400" aria-hidden className="absolute inset-0 h-full w-full drop-shadow-[0_24px_30px_rgba(74,27,16,0.22)]">
              <circle cx="200" cy="200" r="198" fill="#FFFDF8" />
              <circle cx="200" cy="200" r="184" fill="none" stroke="#EFDDC2" strokeWidth="1.5" />
              <circle cx="200" cy="200" r="170" fill="#6A2A1B" />
              <circle cx="200" cy="200" r="153" fill="none" stroke="#F6E7C9" strokeWidth="15" strokeLinecap="round" pathLength="44" strokeDasharray="0 1" />
            </svg>
            <p
              aria-live="polite"
              className="absolute inset-[17%] grid place-items-center text-center font-display font-semibold leading-[1.08] text-cream [overflow-wrap:anywhere]"
              style={{ fontSize: `${icingSize(piped)}cqw` }}
            >
              {piped}
            </p>
          </div>
          <Image
            src="/brand/v5/stickers/whisk.png"
            alt=""
            width={311}
            height={436}
            className="absolute -bottom-6 -left-4 w-20 drop-shadow-[0_6px_10px_rgba(42,20,13,0.25)] md:-left-8 md:w-28"
          />
        </Reveal>
      </div>
    </section>
  );
}
