"use client";

import Image from "next/image";
import type { ReactNode } from "react";
import { useReducedMotion } from "framer-motion";
import TextReveal, { type RevealSegment } from "@/components/ui/TextReveal";

/**
 * One photograph per page. `wall` is the photo's own backdrop, sampled down its left edge
 * (top, middle, bottom), so the section can carry that wall across the whole screen and a
 * portrait photo reads as one wide shot. `zoom` crops out an untidy edge. `dark` = cream text on a shaded wall.
 */
const PHOTOS = {
  menu: { src: "/images/gallery/birthday-cake.jpg", pos: "50% 78%", wall: ["#d0dace", "#d2d8cd", "#c8cec6"], zoom: 1, dark: false },
  kitchen: { src: "/images/gallery/cupcake-bouquet.png", pos: "50% 45%", wall: ["#97836f", "#8f7a68", "#66513d"], zoom: 1, dark: true },
  about: { src: "/images/gallery/candle-cake.jpg", pos: "50% 72%", wall: ["#40302c", "#241815", "#4a4340"], zoom: 1, dark: true },
  contact: { src: "/images/gallery/mug-cake.jpg", pos: "50% 50%", wall: ["#e8d1c0", "#e9cfba", "#dfc4ad"], zoom: 1, dark: false },
  cookie: { src: "/images/gallery/cake-0459.jpg", pos: "50% 55%", wall: ["#ddd4c5", "#dad0be", "#d1c7b3"], zoom: 1.1, dark: false },
  studio: { src: "/images/gallery/cake-6657.jpg", pos: "50% 30%", wall: ["#805a36", "#775432", "#a87c50"], zoom: 1, dark: true },
  lily: { src: "/images/gallery/lily-cake.jpg", pos: "50% 75%", wall: ["#d2bba4", "#ddcab5", "#ccbbaf"], zoom: 1, dark: false },
} as const;

const HEADLINE_START_MS = 60;
const WORD_STAGGER_MS = 70;

/** Inner-page header: runs from the top of the screen, edge to edge, headline on the photo's wall. */
export default function PageHeader({
  title,
  titleSegments,
  subtitle,
  photo,
}: {
  /** Static headline. Ignored when `titleSegments` is provided. */
  title?: ReactNode;
  /** Headline as styled word runs, animated word by word. */
  titleSegments?: RevealSegment[];
  subtitle?: string;
  photo: keyof typeof PHOTOS;
}) {
  const reduce = useReducedMotion();
  const { src, pos, wall, zoom, dark } = PHOTOS[photo];
  const words = titleSegments?.reduce((n, s) => n + s.text.trim().split(/\s+/).length, 0) ?? 0;
  const titleCls = `text-balance font-display text-[clamp(2.5rem,6.2vw,6rem)] font-semibold leading-[0.98] ${dark ? "text-cream" : "text-cocoa"}`;

  return (
    <section
      // negative margin cancels the navbar offset in app/layout.tsx
      className={`page-header relative isolate -mt-[72px] overflow-hidden md:-mt-[76px] md:flex md:min-h-[min(68vh,40rem)] md:items-end ${dark ? "on-dark" : ""}`}
      style={{ backgroundImage: `linear-gradient(${wall.join(",")})` }}
    >
      {/* Phones: photo on top, melting down into the wall. Larger: photo on the right, melting left. */}
      <div className="relative -z-10 h-[18.5rem] [mask-image:linear-gradient(to_top,transparent,#000_30%)] md:absolute md:inset-y-0 md:right-0 md:h-auto md:w-[56%] md:[mask-image:linear-gradient(to_right,transparent,#000_32%)]">
        <Image
          src={src}
          alt=""
          fill
          priority
          sizes="(max-width: 768px) 100vw, 56vw"
          className={`object-cover ${reduce ? "" : "header-settle"}`}
          style={{ objectPosition: pos, scale: zoom }}
        />
      </div>
      {dark && <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-t from-[#2A140D]/75 via-[#2A140D]/60 via-40% to-transparent to-75% md:bg-gradient-to-r md:via-[#2A140D]/30 md:via-50% md:to-100%" />}

      <div className="container-x relative w-full pb-9 pt-1 md:pb-16 md:pt-36">
        <div className="md:max-w-[54%]">
          {titleSegments?.length ? (
            <TextReveal segments={titleSegments} className={titleCls} startDelay={HEADLINE_START_MS} stagger={WORD_STAGGER_MS} />
          ) : (
            <h1 className={titleCls}>{title}</h1>
          )}
          {subtitle && (
            <p
              className={`mt-5 max-w-md text-pretty leading-relaxed md:text-lg ${dark ? "text-cream/90" : "text-ink-soft"} ${reduce ? "" : "reveal-rise"}`}
              style={reduce ? undefined : ({ "--rise": "12px", animationDelay: `${HEADLINE_START_MS + words * WORD_STAGGER_MS}ms` } as React.CSSProperties)}
            >
              {subtitle}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
