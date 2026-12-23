"use client";

/**
 * Masked word-reveal headline — the "award-site" hero entrance (buttermax /
 * Awwwards style): each word rises out of an overflow-hidden clip while a blur
 * resolves, staggered across the line. Adapted from the KokonutUI text-reveal
 * pattern to this project's stack — `m` (LazyMotion domMax, not a standalone
 * `motion/react` import), flame-toned accent segments, and reduced-motion safe.
 *
 * Renders real word text inside the clip (not a canvas/image), so the headline
 * stays selectable and crawlable — the animation is pure progressive polish.
 */

import { Fragment, useEffect, useRef, useState, type ElementType } from "react";
import { useReducedMotion } from "framer-motion";

/** A run of the headline that shares one style (e.g. the flame accent word). */
export type RevealSegment = { text: string; className?: string };

interface TextRevealProps {
  segments: RevealSegment[];
  className?: string;
  /** ms before the first word starts (for choreographing against the eyebrow). */
  startDelay?: number;
  /** ms between consecutive words. */
  stagger?: number;
  /** each word's rise duration, in seconds. */
  duration?: number;
  as?: ElementType;
  /** play when scrolled to instead of on load; already-visible headings just stay put. */
  onView?: boolean;
}

export default function TextReveal({
  segments,
  className,
  startDelay = 0,
  stagger = 75,
  duration = 0.9,
  as: Tag = "h1",
  onView = false,
}: TextRevealProps) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  // onView: server HTML is plain visible text; words are hidden only once we know the
  // heading is still below the screen, then released when it scrolls in.
  const [phase, setPhase] = useState<"still" | "waiting" | "play">(onView ? "still" : "play");

  useEffect(() => {
    const el = ref.current;
    if (!onView || reduce || !el || el.getBoundingClientRect().top < window.innerHeight) return;
    setPhase("waiting");
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        setPhase("play");
        io.disconnect();
      },
      // open-ended at the top, so a jump past the heading (End key, anchor) releases it too
      { rootMargin: "100000px 0px -12% 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [onView, reduce]);

  // Flatten to word tokens, each remembering which segment style it belongs to.
  const words = segments.flatMap((s, si) =>
    s.text.split(" ").filter(Boolean).map((w, wi) => ({ w, className: s.className, key: `${si}-${wi}` }))
  );

  if (reduce && !onView) {
    return (
      <Tag className={className}>
        {segments.map((s, i) => (
          <span key={i} className={s.className}>
            {i > 0 ? " " : ""}
            {s.text}
          </span>
        ))}
      </Tag>
    );
  }

  return (
    // aria-label carries the full phrase so assistive tech reads it as one line,
    // not a stack of disjoint words; the visual word spans are hidden from AT.
    <Tag ref={ref} className={className} aria-label={segments.map((s) => s.text).join(" ")}>
      {words.map(({ w, className: c, key }, i) => (
        <Fragment key={key}>
          <span
            aria-hidden
            className="inline-block overflow-hidden align-bottom"
            // The word's own pb (below) + this -mb give descenders (g, y, p) room in the clip so the
            // rising mask never shears them; align-bottom keeps the baseline honest.
            style={{ marginBottom: "-0.22em" }}
          >
            <span
              className={`inline-block ${phase === "still" ? "" : "reveal-word"}`}
              style={{ paddingBottom: "0.22em", animationPlayState: phase === "waiting" ? "paused" : "running", animationDelay: `${startDelay + i * stagger}ms`, animationDuration: `${duration}s` }}
            >
              {c ? <span className={c}>{w}</span> : w}
            </span>
          </span>
          {/* real inter-word space between clips (h1 is normal inline flow, not flex) */}
          {i < words.length - 1 ? " " : ""}
        </Fragment>
      ))}
    </Tag>
  );
}
