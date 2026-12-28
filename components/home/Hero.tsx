"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { getImageProps } from "next/image";
import { m, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { ArrowRight } from "lucide-react";
import Magnetic from "@/components/ui/Magnetic";
import CssBlurText from "@/components/ui/CssBlurText";
import CssShimmerText from "@/components/ui/CssShimmerText";

/** The film's own wall, sampled along its left and top edges, carried across the whole screen. */
const WALL = "linear-gradient(#e7e2ce,#e6e0c8 45%,#d6cab0 72%,#e6dcc4)";
const WIDE = "(min-width: 1024px)";
const ALT = "Chocolate layer cake cut open to show strawberries and cream";

const { props: wide } = getImageProps({ src: "/hero-choc-poster.jpg", alt: ALT, width: 1920, height: 1080, sizes: "98vw", priority: true });
const { props: phone } = getImageProps({ src: "/hero-choc-phone-poster.jpg", alt: ALT, width: 850, height: 720, sizes: "100vw", priority: true });

/**
 * The cake turns to show its inside, rests, and turns back. The poster is the film's first
 * frame and paints first; the film loads after the page does, in a smaller cut for phones
 * and tablets, and never with data saver, a 2g connection or reduced motion.
 */
export default function Hero() {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [film, setFilm] = useState<string | null>(null);

  useEffect(() => {
    if (reduce) return;
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
    // Not "3g": Chrome reports that on ordinary broadband while a page is still loading.
    if (conn?.saveData || /2g$/.test(conn?.effectiveType ?? "")) return;
    const start = () => setFilm(window.matchMedia(WIDE).matches ? "/hero-choc.mp4" : "/hero-choc-phone.mp4");
    if (document.readyState === "complete") {
      const t = setTimeout(start, 300);
      return () => clearTimeout(t);
    }
    window.addEventListener("load", start, { once: true });
    return () => window.removeEventListener("load", start);
  }, [reduce]);

  // An off-screen video still decodes every frame, so play only while the hero is visible.
  useEffect(() => {
    const el = video.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? el.play().catch(() => {}) : el.pause()), { threshold: 0.05 });
    io.observe(el);
    return () => io.disconnect();
  }, [film]);

  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const scale = useTransform(scrollYProgress, [0, 1], reduce ? [1, 1] : [1, 1.1]);
  const contentY = useTransform(scrollYProgress, [0, 1], reduce ? ["0%", "0%"] : ["0%", "-16%"]);
  const contentOpacity = useTransform(scrollYProgress, [0.1, 0.7], [1, 0]);

  return (
    <section
      ref={ref}
      style={{ backgroundImage: WALL }}
      className="relative isolate -mt-[72px] flex min-h-[100svh] flex-col overflow-hidden md:-mt-[76px] lg:h-[100svh] lg:min-h-[600px] lg:justify-center"
    >
      {/* the film's wall is darker on its right side */}
      <div aria-hidden className="absolute inset-0 -z-10 hidden bg-[linear-gradient(to_right,transparent_58%,#bdb198)] lg:block" />
      <m.div
        style={{ scale }}
        className="hero-film relative -z-10 mt-14 min-h-[20rem] w-full flex-1 origin-bottom lg:absolute lg:mt-0 lg:-right-[8vw] lg:bottom-0 lg:aspect-video lg:min-h-0 lg:w-[min(156svh,98vw)]"
      >
        <picture>
          <source media={WIDE} srcSet={wide.srcSet} sizes={wide.sizes} />
          {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text */}
          <img {...phone} className="absolute inset-0 h-full w-full object-cover object-[60%_100%]" />
        </picture>
        {film && (
          <video ref={video} src={film} autoPlay muted loop playsInline preload="auto" aria-hidden className="absolute inset-0 h-full w-full object-cover object-[60%_100%]" />
        )}
      </m.div>

      <m.div style={{ y: contentY, opacity: contentOpacity }} className="container-x w-full pb-8 pt-2 lg:pb-0 lg:pt-20">
        <h1 style={{ "--shimmer-rest": "#6A2A1B" } as React.CSSProperties} className="flex flex-col font-display text-[clamp(2.9rem,5.1vw,5.5rem)] font-semibold leading-[0.98] tracking-[-0.02em] text-cocoa">
          <CssBlurText text="Cakes worth" delay={300} stepDuration={0.7} initialDelay={150} />
          <CssShimmerText text="remembering." delay={0.75} className="!from-[#6A2A1B] !via-[#D9803F] !to-[#6A2A1B]" />
        </h1>
        <p style={{ animationDelay: "0.9s" }} className="hero-fade mt-3 max-w-sm text-lg leading-relaxed text-ink-soft lg:mt-5 lg:text-xl">
          Baked to order in our Lucknow kitchen and delivered the same day.
        </p>
        <div style={{ animationDelay: "1.1s" }} className="hero-fade mt-6 flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:gap-7 lg:mt-9">
          <Magnetic className="block w-full sm:inline-block sm:w-auto">
            <Link href="/menu" className="btn-accent w-full justify-center !px-9 !py-4 text-base">Order now</Link>
          </Magnetic>
          <Link href="/custom-cake" className="focus-ring group inline-flex items-center gap-1.5 rounded font-medium text-cocoa underline-offset-4 hover:underline">
            or design your own
            <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
          </Link>
        </div>
      </m.div>
    </section>
  );
}
