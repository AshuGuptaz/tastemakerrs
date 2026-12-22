"use client";

import Image from "next/image";
import type { ReactNode } from "react";
import { m, useReducedMotion } from "framer-motion";
import TextReveal, { type RevealSegment } from "@/components/ui/TextReveal";

/** Three of our own cakes for the fan: [left, centre, right]. */
export type HeaderPhotos = readonly [string, string, string];

const FAN = [
  { x: "-62%", y: 14, rotate: -9, z: "z-0" },
  { x: "0%", y: 0, rotate: 0, z: "z-10" },
  { x: "62%", y: 14, rotate: 9, z: "z-0" },
] as const;

const EYEBROW_MS = 60;
const HEADLINE_START_MS = 160;
const WORD_STAGGER_MS = 70;
const TITLE_CLS = "t-h2 mt-3 text-[clamp(2.25rem,5vw,4rem)]";

/**
 * Inner-page header: headline straight on the canvas with a fan of real cakes
 * beside it. Deliberately has no panel or background, so it never reads as an
 * empty box. Phones get the text only, which keeps the page's content on the
 * first screen.
 */
export default function PageHeader({
  eyebrow,
  title,
  titleSegments,
  subtitle,
  photos,
}: {
  eyebrow: string;
  /** Static headline. Ignored when `titleSegments` is provided. */
  title?: ReactNode;
  /** Headline as styled word runs, animated word by word. */
  titleSegments?: RevealSegment[];
  subtitle?: string;
  photos: HeaderPhotos;
}) {
  const reduce = useReducedMotion();
  const words = titleSegments?.reduce((n, s) => n + s.text.trim().split(/\s+/).length, 0) ?? 0;
  const rise = (ms: number) =>
    reduce ? undefined : ({ "--rise": "12px", animationDelay: `${ms}ms` } as React.CSSProperties);

  return (
    <section className="page-header container-x pt-7 md:pt-8">
      <div className="grid items-center gap-8 md:grid-cols-[1.15fr_1fr] lg:gap-12">
        <div>
          <p className={`t-eyebrow ${reduce ? "" : "reveal-rise"}`} style={rise(EYEBROW_MS)}>
            {eyebrow}
          </p>
          {titleSegments?.length ? (
            <TextReveal segments={titleSegments} className={TITLE_CLS} startDelay={HEADLINE_START_MS} stagger={WORD_STAGGER_MS} />
          ) : (
            <h1 className={TITLE_CLS}>{title}</h1>
          )}
          {subtitle && (
            <p className={`t-lead mt-4 max-w-lg ${reduce ? "" : "reveal-rise"}`} style={rise(HEADLINE_START_MS + words * WORD_STAGGER_MS)}>
              {subtitle}
            </p>
          )}
        </div>

        <div aria-hidden className="relative hidden h-64 md:block lg:h-[19rem]">
          {photos.map((src, i) => {
            const f = FAN[i];
            return (
              <m.div
                key={src}
                initial={reduce ? false : { x: "0%", y: 24, rotate: 0, opacity: 0 }}
                animate={{ x: f.x, y: f.y, rotate: f.rotate, opacity: 1 }}
                whileHover={reduce ? undefined : { y: f.y - 8 }}
                transition={{ type: "spring", stiffness: 120, damping: 18, delay: reduce ? 0 : 0.15 }}
                className={`absolute inset-y-3 left-1/2 -ml-[5.25rem] w-[10.5rem] overflow-hidden rounded-[1.5rem] border-[5px] border-surface bg-cream shadow-e3 lg:-ml-[6.5rem] lg:w-[13rem] ${f.z}`}
              >
                <Image src={src} alt="" fill sizes="(max-width: 1024px) 168px, 208px" className="object-cover" />
              </m.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
