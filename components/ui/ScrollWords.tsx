"use client";

import { Fragment, useEffect, useRef, useState } from "react";
import { m, useReducedMotion, useScroll, useTransform, type MotionValue } from "framer-motion";

/**
 * Words light up one after another as the line is scrolled through (after 21st.dev's
 * Text Scroll Reveal). Plain, fully visible text until mounted, and with reduced motion.
 */
export default function ScrollWords({ text }: { text: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const reduce = useReducedMotion();
  const [on, setOn] = useState(false);
  useEffect(() => setOn(!reduce), [reduce]);
  // done by the time the last line reaches 60% of the screen, so it is never read half-lit
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.92", "end 0.6"] });
  const words = text.split(" ");

  return (
    <span ref={ref} className="relative block">
      {on ? (
        <>
          <span className="sr-only">{text}</span>
          <span aria-hidden>
            {words.map((w, i) => (
              <Fragment key={i}>
                <Word progress={scrollYProgress} from={i / words.length} to={(i + 1) / words.length}>{w}</Word>{" "}
              </Fragment>
            ))}
          </span>
        </>
      ) : (
        text
      )}
    </span>
  );
}

function Word({ progress, from, to, children }: { progress: MotionValue<number>; from: number; to: number; children: string }) {
  const opacity = useTransform(progress, [from, to], [0.18, 1]);
  return <m.span style={{ opacity }}>{children}</m.span>;
}
