"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useReducedMotion } from "framer-motion";
import TextReveal from "@/components/ui/TextReveal";

/**
 * Closing film: a cake being cut, one line, one main action. Runs straight into the
 * footer. The still is always there; the film loads only near the viewport, on larger
 * screens, without data saver or reduced motion, and pauses when scrolled away.
 */
export default function CTABanner() {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [film, setFilm] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || reduce) return;
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (conn?.saveData || window.matchMedia("(max-width: 767px)").matches) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setFilm(true);
          video.current?.play().catch(() => {});
        } else video.current?.pause();
      },
      { rootMargin: "300px 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [reduce]);

  return (
    <section ref={ref} className="on-dark relative isolate flex min-h-[34rem] items-end overflow-hidden bg-cocoa-900 md:min-h-[min(92vh,54rem)]">
      <Image src="/hero-cake-poster.jpg" alt="" fill sizes="100vw" className="-z-10 object-cover object-[35%_50%]" />
      {film && (
        <video ref={video} autoPlay muted loop playsInline preload="auto" aria-hidden className="absolute inset-0 -z-10 h-full w-full object-cover">
          <source src="/hero-cake.mp4" type="video/mp4" />
        </video>
      )}
      <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-t from-[#2A140D]/95 via-[#2A140D]/40 to-[#2A140D]/10" />

      <div className="container-x flex w-full flex-col gap-8 pb-12 pt-40 md:flex-row md:items-end md:justify-between md:pb-20">
        <TextReveal as="h2" onView className="max-w-3xl text-balance font-display text-[clamp(2.75rem,6.6vw,6rem)] font-semibold leading-[0.98] text-cream" segments={[{ text: "Now, about" }, { text: "your cake.", className: "text-gradient" }]} />
        <div className="flex shrink-0 flex-wrap items-center gap-x-7 gap-y-4 md:pb-3">
          <Link href="/menu" className="btn-accent !px-9 !py-4 text-base">Order now</Link>
          <Link href="/contact" className="focus-ring rounded font-semibold text-cream underline decoration-cream/40 underline-offset-8 transition-colors hover:decoration-cream">
            Talk to us
          </Link>
        </div>
      </div>
    </section>
  );
}
