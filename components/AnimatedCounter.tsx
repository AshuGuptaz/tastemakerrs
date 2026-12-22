"use client";

import { useEffect, useRef } from "react";
import { useInView, useMotionValue, useReducedMotion, useSpring } from "framer-motion";

/** Fixed locale so server and client render the same grouping ("2,000"). */
const format = (n: number, decimals: number) =>
  n.toLocaleString("en-IN", { minimumFractionDigits: decimals, maximumFractionDigits: decimals });

/**
 * Counts up to `value` the first time it scrolls into view.
 * Renders `prefix` + number + `suffix` (e.g. "2" + "K+", or "4.9" + "★").
 * For decimals, pass `decimals={1}`.
 */
export default function AnimatedCounter({
  value,
  prefix = "",
  suffix = "",
  decimals = 0,
  duration = 1.6,
}: {
  value: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  duration?: number;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });
  const prefersReduced = useReducedMotion();
  const mv = useMotionValue(0);
  const spring = useSpring(mv, { duration: duration * 1000, bounce: 0 });

  useEffect(() => {
    if (!inView) return;
    // Reduced motion: skip the count-up spring and show the final value at once.
    if (prefersReduced) {
      mv.jump(value);
      if (ref.current) {
        ref.current.textContent = `${prefix}${format(value, decimals)}${suffix}`;
      }
      return;
    }
    mv.set(value);
  }, [inView, value, mv, prefersReduced, prefix, suffix, decimals]);

  useEffect(() => {
    return spring.on("change", (latest) => {
      if (ref.current) {
        ref.current.textContent = `${prefix}${format(latest, decimals)}${suffix}`;
      }
    });
  }, [spring, prefix, suffix, decimals]);

  // Default to the FINAL value so SSR / not-yet-scrolled / no-JS never show a
  // broken "0K+ / 0.0★ / 0%"; the count-up overwrites this once it scrolls in.
  return <span ref={ref}>{`${prefix}${format(value, decimals)}${suffix}`}</span>;
}
