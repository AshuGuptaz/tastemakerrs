"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { m, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { ArrowRight } from "lucide-react";
import Magnetic from "@/components/ui/Magnetic";
import CssBlurText from "@/components/ui/CssBlurText";
import CssShimmerText from "@/components/ui/CssShimmerText";

const EASE = [0.22, 1, 0.36, 1] as const;

const HERO_VIDEO = "/signature-cake.mp4";
const HERO_POSTER = "/signature-cake-poster.jpg";

export default function Hero() {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  // PERF: the poster (optimised AVIF/WebP via next/image, `priority`) is the LCP
  // element on every device. The 2.7MB loop is layered on top only AFTER load,
  // and only on a fast, non-data-saver connection and a desktop-class viewport —
  // phones on cellular get the still poster and never download the video.
  const [loadVideo, setLoadVideo] = useState(false);
  useEffect(() => {
    if (reduce) return;
    const conn = (navigator as Navigator & {
      connection?: { saveData?: boolean; effectiveType?: string };
    }).connection;
    const slow = !!conn?.saveData || /(^|-)(slow-2g|2g|3g)$/.test(conn?.effectiveType ?? "");
    const small = window.matchMedia("(max-width: 767px)").matches;
    if (slow || small) return;
    const start = () => setLoadVideo(true);
    if (document.readyState === "complete") {
      const t = setTimeout(start, 300);
      return () => clearTimeout(t);
    }
    window.addEventListener("load", start, { once: true });
    return () => window.removeEventListener("load", start);
  }, [reduce]);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });

  // PERF: pause the autoplaying hero video once it scrolls out of view — an
  // offscreen <video> still decodes/composites every frame, which showed up in
  // profiling as steady dropped frames for the entire rest of the page. Play
  // only while the hero is actually visible.
  useEffect(() => {
    const vid = videoRef.current;
    if (!vid) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) vid.play().catch(() => {});
        else vid.pause();
      },
      { threshold: 0.05 }
    );
    io.observe(vid);
    return () => io.disconnect();
  }, [loadVideo]);

  // Slow Ken-Burns push + parallax on the cake; content drifts up & fades out.
  const imgY = useTransform(scrollYProgress, [0, 1], reduce ? ["0%", "0%"] : ["0%", "12%"]);
  const imgScale = useTransform(scrollYProgress, [0, 1], reduce ? [1, 1] : [1, 1.12]);
  const contentY = useTransform(scrollYProgress, [0, 1], reduce ? ["0%", "0%"] : ["0%", "-16%"]);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.6], [1, 0]);


  return (
    <section ref={ref} className="on-dark relative isolate h-[100svh] min-h-[640px] overflow-hidden -mt-[72px] md:-mt-[76px]">
      {/* full-bleed cake — the atmosphere (isolate on <section> keeps these layers
          inside the hero's own stacking context; positive z so they never fall
          behind the page background). Reduced-motion users get the still poster
          instead of the autoplaying loop. */}
      <m.div style={{ y: imgY, scale: imgScale }} className="absolute inset-0 z-0">
        <Image
          src={HERO_POSTER}
          alt="A freshly baked celebration cake from The Taste Makerrs"
          fill
          priority
          sizes="100vw"
          className="object-cover object-center"
        />
        {loadVideo && (
          <video
            ref={videoRef}
            className="absolute inset-0 h-full w-full object-cover object-center"
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            aria-hidden
          >
            <source src={HERO_VIDEO} type="video/mp4" />
          </video>
        )}
      </m.div>

      {/* warm espresso scrim (not neutral ink) so the shadows read edible */}
      <div
        aria-hidden
        className="absolute inset-0 z-[1] bg-gradient-to-t from-[#2A140D]/90 via-[#2A140D]/30 to-[#2A140D]/55"
      />
      {/* content anchored bottom-left, editorial-poster style */}
      <m.div
        style={{ y: contentY, opacity: contentOpacity }}
        className="container-x absolute inset-x-0 bottom-0 z-10 pb-[clamp(3rem,9vh,7rem)] pt-28"
      >
        <div className="max-w-3xl">
          <h1 className="t-display flex flex-wrap items-baseline gap-x-[0.3em] !text-cream">
            <CssBlurText text="Cakes worth" delay={300} stepDuration={0.7} initialDelay={150} />
            <CssShimmerText text="remembering." delay={0.75} />
          </h1>

          <p style={{ animationDelay: "0.9s" }} className="hero-fade mt-4 max-w-md text-lg leading-relaxed text-white/85 md:text-xl">
            Baked to order in our Lucknow kitchen and delivered the same day.
          </p>

          {/* CTAs — single primary + quiet text link (rating lives in the TrustStrip below) */}
          <div
            style={{ animationDelay: "1.1s" }}
            className="hero-fade mt-8 flex flex-col items-start gap-4 sm:flex-row sm:items-center"
          >
            <Magnetic className="block w-full sm:inline-block sm:w-auto">
              <Link href="/menu" className="btn-accent group w-full justify-center px-7 text-[0.95rem]">
                Order now
              </Link>
            </Magnetic>
            <Link
              href="/custom-cake"
              className="group inline-flex items-center gap-1.5 text-sm font-medium text-white/85 underline-offset-4 transition-colors hover:text-white hover:underline"
            >
              or design your own
              <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
          </div>
        </div>
      </m.div>

    </section>
  );
}
