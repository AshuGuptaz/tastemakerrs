"use client";

import type { PointerEvent } from "react";
import Image from "next/image";
import { m, useMotionValue, useReducedMotion, useSpring, useTransform } from "framer-motion";

const SPRING = { stiffness: 180, damping: 22 };

/**
 * A photo that answers the cursor: the frame leans towards it while the picture zooms
 * and drifts inside. The outer box never moves, so the pointer maths can't jitter.
 * Mouse only; touch and reduced motion get the plain photo.
 */
export default function TiltPhoto({ src, alt, sizes, className = "" }: { src: string; alt: string; sizes: string; className?: string }) {
  const reduce = useReducedMotion();
  const x = useSpring(useMotionValue(0), SPRING); // -0.5 … 0.5 across the box
  const y = useSpring(useMotionValue(0), SPRING);
  const zoom = useSpring(1, SPRING);
  const rotateX = useTransform(y, (v) => v * -10);
  const rotateY = useTransform(x, (v) => v * 10);
  // 8% zoom leaves 4% spare on each side; drift stays inside it
  const panX = useTransform(x, (v) => `${v * -6}%`);
  const panY = useTransform(y, (v) => `${v * -6}%`);

  function move(e: PointerEvent<HTMLSpanElement>) {
    if (reduce || e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    x.set((e.clientX - r.left) / r.width - 0.5);
    y.set((e.clientY - r.top) / r.height - 0.5);
    zoom.set(1.08);
  }
  function leave() {
    x.set(0);
    y.set(0);
    zoom.set(1);
  }

  return (
    <span onPointerMove={move} onPointerLeave={leave} className={`relative block ${className}`}>
      <m.span style={{ rotateX, rotateY, transformPerspective: 900 }} className="absolute inset-0 block overflow-hidden rounded-2xl bg-cream-100">
        <m.span style={{ x: panX, y: panY, scale: zoom }} className="absolute inset-0 block">
          <Image src={src} alt={alt} fill sizes={sizes} className="object-cover" />
        </m.span>
      </m.span>
    </span>
  );
}
