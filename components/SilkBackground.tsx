"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

const VERT = "attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}";

/** Folded cloth: a warped height field, lit from the upper left. Cream only, kept light enough that ink-mut text stays AA. */
const FRAG = `
precision highp float;
uniform vec2 r; uniform float t; uniform float s;
float h(vec2 p){
  float a = sin(p.x*1.15 + .75*sin(p.y*.8 + t*.5) + t*.35);
  float b = sin(p.x*2.0 - p.y*.75 + 1.5*a + t*.28);
  float c = sin(p.x*3.4 + p.y*1.2 + 1.7*b - t*.2);
  return a*.52 + b*.34 + c*.14;
}
void main(){
  vec2 p = (gl_FragCoord.xy - .5*r) / min(max(r.x, r.y), r.y*1.8) * 9.0;
  p.y -= s;
  p = mat2(.82,-.57,.57,.82) * p;
  float e = .02;
  float z = h(p);
  vec3 n = normalize(vec3(z - h(p+vec2(e,0.)), z - h(p+vec2(0.,e)), e*2.1));
  float d = dot(n, normalize(vec3(-.5,.62,.75)));
  float sheen = pow(max(dot(n, normalize(vec3(-.28,.4,1.))), 0.), 22.);
  vec3 lo = vec3(.918,.856,.755), mid = vec3(.984,.957,.914), hi = vec3(1.,.995,.98);
  vec3 col = mix(lo, mid, smoothstep(.05,.95,d));
  col = mix(col, hi, sheen*.9);
  col += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898,78.233)))*43758.5453) - .5) / 170.;
  gl_FragColor = vec4(col,1.);
}`;

/**
 * Site-wide cream silk behind the content. Raw WebGL, no library.
 * PERF: drawn at a third of the screen size (the folds are soft, so it scales up
 * cleanly) and capped near 30fps. Phones and reduced-motion get one still frame.
 * Without WebGL the flat paper colour from globals.css shows.
 */
export default function SilkBackground() {
  const ref = useRef<HTMLCanvasElement>(null);
  const path = usePathname();
  const off = path.startsWith("/admin") || path.startsWith("/invoice");

  useEffect(() => {
    const cv = ref.current;
    if (!cv || off) return;
    const gl = cv.getContext("webgl", { antialias: false, alpha: false, powerPreference: "low-power" });
    if (!gl) return;

    const prog = gl.createProgram()!;
    for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]] as const) {
      const sh = gl.createShader(type)!;
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      gl.attachShader(prog, sh);
    }
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const a = gl.getAttribLocation(prog, "a");
    gl.enableVertexAttribArray(a);
    gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    const uR = gl.getUniformLocation(prog, "r");
    const uT = gl.getUniformLocation(prog, "t");
    const uS = gl.getUniformLocation(prog, "s");

    const still = window.matchMedia("(prefers-reduced-motion: reduce), (max-width: 767px)");
    let raf = 0;
    let last = 0;
    let time = 8;

    const draw = () => {
      gl.uniform2f(uR, cv.width, cv.height);
      gl.uniform1f(uT, time);
      // the cloth trails the scroll a little, so it feels like it lies underneath the page
      gl.uniform1f(uS, still.matches ? 0 : window.scrollY * 0.0009);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      cv.style.opacity = "1";
    };
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      if (now - last < 32) return;
      time += Math.min(now - last, 100) / 1000 * 0.55;
      last = now;
      draw();
    };
    const run = () => {
      cancelAnimationFrame(raf);
      if (still.matches) draw();
      else if (!document.hidden) raf = requestAnimationFrame(tick);
    };
    const size = () => {
      cv.width = Math.max(1, Math.round(cv.clientWidth / 3));
      cv.height = Math.max(1, Math.round(cv.clientHeight / 3));
      gl.viewport(0, 0, cv.width, cv.height);
      draw();
    };

    // if the browser drops the GPU context, fall back to the flat paper colour
    const lost = () => {
      cancelAnimationFrame(raf);
      cv.style.opacity = "0";
    };
    cv.addEventListener("webglcontextlost", lost);

    size();
    run();
    const ro = new ResizeObserver(size);
    ro.observe(cv);
    document.addEventListener("visibilitychange", run);
    still.addEventListener("change", run);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      cv.removeEventListener("webglcontextlost", lost);
      document.removeEventListener("visibilitychange", run);
      still.removeEventListener("change", run);
    };
  }, [off]);

  if (off) return null;
  return (
    <canvas
      ref={ref}
      aria-hidden
      className="pointer-events-none fixed inset-x-0 top-0 -z-10 h-[100lvh] w-full opacity-0 transition-opacity duration-700 print:hidden"
    />
  );
}
