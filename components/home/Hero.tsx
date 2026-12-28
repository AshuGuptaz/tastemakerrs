"use client";

import { useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { m, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { ArrowRight } from "lucide-react";
import Magnetic from "@/components/ui/Magnetic";
import CssBlurText from "@/components/ui/CssBlurText";
import CssShimmerText from "@/components/ui/CssShimmerText";

/** The photo's own backdrop, sampled down its left edge, so the wall carries across the screen. */
const WALL = "linear-gradient(#805a36,#775432 55%,#a87c50)";

/**
 * One real cake, whole and in its own light. Phones: photo on top, words on the wall
 * below. Larger: words left, cake right, never text over the cake.
 */
export default function Hero() {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const imgScale = useTransform(scrollYProgress, [0, 1], reduce ? [1, 1] : [1, 1.12]);
  const contentY = useTransform(scrollYProgress, [0, 1], reduce ? ["0%", "0%"] : ["0%", "-16%"]);
  const contentOpacity = useTransform(scrollYProgress, [0.1, 0.7], [1, 0]);

  return (
    <section
      ref={ref}
      style={{ backgroundImage: WALL }}
      className="on-dark relative isolate -mt-[72px] flex min-h-[100svh] flex-col overflow-hidden md:-mt-[76px] md:h-[100svh] md:min-h-[640px] md:justify-end"
    >
      <m.div
        style={{ scale: imgScale }}
        className="relative -z-10 min-h-[20rem] w-full flex-1 origin-bottom [mask-image:linear-gradient(to_top,transparent,#000_22%)] md:absolute md:inset-y-0 md:right-0 md:w-[58%] md:[mask-image:linear-gradient(to_right,transparent,#000_30%)]"
      >
        <Image
          src="/images/gallery/cake-6657.jpg"
          alt="Two-tier ivory cake with cream roses and gold leaf, made in our Lucknow kitchen"
          fill
          priority
          sizes="(max-width: 768px) 100vw, 58vw"
          className="header-settle object-cover object-[50%_35%] md:object-[50%_15%]"
        />
      </m.div>
      {/* shade only where the words sit; the cake keeps its own light */}
      <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-t from-[#2A140D]/85 via-[#2A140D]/65 via-35% to-transparent to-55% md:bg-gradient-to-r md:from-[#2A140D]/80 md:via-[#2A140D]/45 md:via-40% md:to-65%" />

      <m.div style={{ y: contentY, opacity: contentOpacity }} className="container-x w-full pb-8 md:pb-[clamp(3rem,10vh,7rem)]">
        <h1 className="flex flex-col font-display text-[clamp(2.9rem,6.6vw,6.75rem)] font-semibold leading-[0.98] tracking-[-0.02em] !text-cream">
          <CssBlurText text="Cakes worth" delay={300} stepDuration={0.7} initialDelay={150} />
          <CssShimmerText text="remembering." delay={0.75} />
        </h1>
        <p style={{ animationDelay: "0.9s" }} className="hero-fade mt-4 max-w-md md:max-lg:max-w-[18rem] text-lg leading-relaxed text-cream/90 md:mt-6 md:text-xl">
          Baked to order in our Lucknow kitchen and delivered the same day.
        </p>
        <div style={{ animationDelay: "1.1s" }} className="hero-fade mt-6 flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:gap-7 md:mt-9">
          <Magnetic className="block w-full sm:inline-block sm:w-auto">
            <Link href="/menu" className="btn-accent w-full justify-center !px-9 !py-4 text-base">Order now</Link>
          </Magnetic>
          <Link href="/custom-cake" className="focus-ring group inline-flex items-center gap-1.5 rounded font-medium text-cream underline-offset-4 hover:underline">
            or design your own
            <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
          </Link>
        </div>
      </m.div>
    </section>
  );
}
