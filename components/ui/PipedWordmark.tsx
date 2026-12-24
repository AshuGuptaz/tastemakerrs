"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { PIPE_WIDTH, WORDMARK_STROKES } from "@/lib/wordmark-strokes";

const PIPE_SECONDS = 3; // the whole name
const LIFT = 0.035; // pause while the nozzle moves to the next stroke
const DRY = 0.5; // seconds for the wet shine to fade; the shimmer waits for the last letter
const GLINT_SECONDS = 1.5; // the shimmer crossing the name
const GLINT_EVERY = 6; // seconds between shimmers while it stays on screen
const SHINE = 20; // length of wet icing behind the tip

type Letter = { el: SVGGElement; cx: number; base: number; squash: number; speed: number; push: number };
type Stroke = { el: SVGPathElement; shine: SVGPathElement; length: number; start: number; end: number; letter: number };

const ease = (p: number) => (p < 0.5 ? 2 * p * p : 1 - (2 - 2 * p) ** 2 / 2);

/**
 * The footer wordmark, piped on like icing when it scrolls into view: each letter is drawn in writing
 * order and settles, then a butter shimmer runs through it. Afterwards the letters give softly under the cursor.
 * It plays again after the wordmark has been fully off screen. Without JS, or with reduced motion, it is
 * simply the logo.
 */
export default function PipedWordmark() {
  const reduce = useReducedMotion();
  const box = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const [live, setLive] = useState(false);

  // Swap the plain logo for the animated one shortly before it scrolls into view.
  useEffect(() => {
    if (reduce || !box.current) return setLive(false);
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setLive(true); io.disconnect(); } }, { rootMargin: "500px" });
    io.observe(box.current);
    return () => io.disconnect();
  }, [reduce]);

  useEffect(() => {
    const root = svg.current;
    if (!live || !root) return;

    const groups = Array.from(root.querySelectorAll<SVGGElement>("[data-letter]"));
    const letters: Letter[] = groups.map((el) => {
      const b = el.querySelector<SVGGElement>("[data-pen]")!.getBBox();
      return { el, cx: b.x + b.width / 2, base: b.y + b.height, squash: 0, speed: 0, push: 0 };
    });

    // Time every stroke by its length, so the nozzle moves at one steady speed.
    const strokes: Stroke[] = [];
    groups.forEach((g, letter) => {
      const shines = g.querySelectorAll<SVGPathElement>("[data-shine]");
      g.querySelectorAll<SVGPathElement>("[data-stroke]").forEach((el, i) =>
        strokes.push({ el, shine: shines[i], length: el.getTotalLength(), start: 0, end: 0, letter }));
    });
    const perUnit = (PIPE_SECONDS - LIFT * strokes.length) / strokes.reduce((sum, s) => sum + s.length, 0);
    let at = 0;
    for (const s of strokes) { s.start = at; s.end = at + s.length * perUnit; at = s.end + LIFT; }
    const doneAt = letters.map((_, i) => Math.max(...strokes.filter((s) => s.letter === i).map((s) => s.end)));

    const finish = at;
    const tip = root.querySelector<SVGCircleElement>("[data-tip]")!;
    const glint = root.querySelector<SVGPathElement>("[data-glint]")!;
    const glintBand = root.querySelector<SVGLinearGradientElement>("linearGradient")!;

    let state: "waiting" | "piping" | "set" = "waiting";
    let clock = 0;
    let shimmer = -1; // seconds into a shimmer, -1 when there is none
    let next: ReturnType<typeof setTimeout> | undefined;
    let onScreen = false;
    let last = 0;
    let frame = 0;

    const pipe = (t: number) => {
      let nozzle: DOMPoint | null = null;
      for (const s of strokes) {
        const p = ease(Math.min(1, Math.max(0, (t - s.start) / (s.end - s.start))));
        const drawn = s.length * p;
        s.el.style.visibility = p > 0 ? "visible" : "hidden"; // a zero-length round cap still paints a dot
        s.el.style.strokeDashoffset = String(1000 - drawn);
        // the shine follows the tip, then dries once the stroke is finished
        const wet = p > 0 ? 1 - Math.min(1, Math.max(0, (t - s.end) / DRY)) : 0;
        s.shine.style.opacity = String(wet * 0.9);
        s.shine.style.strokeDashoffset = String(SHINE - drawn);
        if (p > 0 && p < 1) nozzle = s.el.getPointAtLength(drawn);
      }
      tip.style.opacity = nozzle ? "1" : "0";
      if (nozzle) { tip.setAttribute("cx", String(nozzle.x)); tip.setAttribute("cy", String(nozzle.y)); }
    };

    /** Soft icing: each letter is a small spring that flattens and widens, standing on its own foot. */
    const settle = (dt: number) => {
      let moving = false;
      for (const l of letters) {
        l.speed += ((l.push - l.squash) * 260 - l.speed * 13) * dt;
        l.squash += l.speed * dt;
        if (Math.abs(l.push - l.squash) > 0.0005 || Math.abs(l.speed) > 0.005) moving = true;
        else { l.squash = l.push; l.speed = 0; }
        l.el.setAttribute("transform", `translate(${l.cx} ${l.base}) scale(${1 + l.squash * 0.25} ${1 - l.squash}) translate(${-l.cx} ${-l.base})`);
      }
      return moving;
    };

    const tick = (now: number) => {
      const dt = Math.min(0.032, (now - last) / 1000); // a hidden tab resumes where it stopped
      last = now;
      if (state === "piping") {
        const before = clock;
        clock += dt;
        doneAt.forEach((d, i) => {
          if (before < d && clock >= d) { letters[i].speed += 1.5; groups[i].dataset.done = ""; }
        });
        pipe(clock);
        if (clock >= finish + DRY) { state = "set"; shimmer = 0; }
      }
      if (shimmer >= 0) {
        shimmer += dt;
        const p = shimmer / GLINT_SECONDS;
        // the band is drawn over letters at rest, so it bows out if someone presses them
        const pressed = letters.some((l) => l.push > 0);
        glint.style.opacity = p < 1 && !pressed ? "1" : "0";
        glintBand.setAttribute("gradientTransform", `translate(${-160 + 1000 * ease(Math.min(1, p))} 0)`);
        if (p >= 1 || pressed) { shimmer = -1; queueShimmer(); }
      }
      const moving = settle(dt);
      frame = state === "piping" || shimmer >= 0 || moving ? requestAnimationFrame(tick) : 0;
    };
    const wake = () => { if (!frame) { last = performance.now(); frame = requestAnimationFrame(tick); } };

    function queueShimmer() {
      clearTimeout(next);
      next = setTimeout(() => { if (state === "set" && onScreen) { shimmer = 0; wake(); } }, GLINT_EVERY * 1000);
    }

    const reset = () => {
      clearTimeout(next);
      shimmer = -1;
      glint.style.opacity = "0";
      state = "waiting";
      clock = 0;
      groups.forEach((g) => delete g.dataset.done);
      pipe(0);
    };
    reset();

    const io = new IntersectionObserver(([e]) => {
      onScreen = e.isIntersecting;
      if (e.intersectionRatio >= 0.55 && state === "waiting") { state = "piping"; wake(); }
      else if (!e.isIntersecting && state === "set") reset();
    }, { threshold: [0, 0.55] });
    io.observe(root);

    const press = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || state === "waiting") return;
      const r = root.getBoundingClientRect();
      const x = ((e.clientX - r.left) / r.width) * 700;
      for (const l of letters) l.push = 0.2 * Math.exp(-(((x - l.cx) / 42) ** 2));
      wake();
    };
    const release = () => { for (const l of letters) l.push = 0; wake(); };
    root.addEventListener("pointermove", press);
    root.addEventListener("pointerleave", release);
    return () => {
      io.disconnect();
      clearTimeout(next);
      cancelAnimationFrame(frame);
      root.removeEventListener("pointermove", press);
      root.removeEventListener("pointerleave", release);
    };
  }, [live]);

  return (
    <div ref={box} className="aspect-[700/170] w-full select-none">
      {!live ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src="/brand/v5/wordmark-cream.svg" alt="" width={700} height={170} loading="lazy" className="h-auto w-full" />
      ) : (
        <svg ref={svg} aria-hidden viewBox="0 0 700 170" fill="none" strokeLinecap="round" strokeLinejoin="round" className="block h-auto w-full overflow-visible">
          {WORDMARK_STROKES.map((paths, i) => (
            <g key={i} data-letter className="group/letter">
              {/* the traced guide a baker pipes over */}
              <use href={`/brand/v5/wordmark-letters.svg#l${i}`} className="opacity-[0.09] group-data-[done]/letter:opacity-100" fill="#F6E7C9" />
              <g data-pen>
                {paths.map((d) => (
                  <PenPath key={d} d={d} />
                ))}
              </g>
            </g>
          ))}
          <linearGradient id="icing-glint" gradientUnits="userSpaceOnUse" x1={-70} y1={-20} x2={70} y2={20}>
            <stop offset="0" stopColor="#F4CF7A" stopOpacity={0} />
            <stop offset="0.5" stopColor="#F0B64E" />
            <stop offset="1" stopColor="#F4CF7A" stopOpacity={0} />
          </linearGradient>
          <path data-glint d={WORDMARK_STROKES.flat().join("")} stroke="url(#icing-glint)" strokeWidth={PIPE_WIDTH - 0.4} opacity={0} />
          <circle data-tip r={PIPE_WIDTH / 2 + 1.1} fill="#FFF6E2" opacity={0} />
        </svg>
      )}
    </div>
  );
}

/** pathLength is left alone: dash values are set in real units once the browser has measured the path. */
function PenPath({ d }: { d: string }) {
  return (
    <>
      <path data-stroke d={d} stroke="#F6E7C9" strokeWidth={PIPE_WIDTH} strokeDasharray="1000" />
      <path data-shine d={d} stroke="#FFFFFF" strokeWidth={2.6} strokeDasharray={`${SHINE} 1000`} transform="translate(-2 -2.4)" opacity={0} />
    </>
  );
}
