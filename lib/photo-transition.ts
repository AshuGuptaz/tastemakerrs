import type { MouseEvent } from "react";

type Starter = (update: () => Promise<void>) => { finished: Promise<void> };
const NAME = "product-photo";
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

/**
 * Click handler for a link to /product/[slug]: the photo inside the link grows into the
 * product page's photo (View Transitions API). Anything unsupported (older browsers,
 * reduced motion, new-tab clicks) falls through to the normal link.
 */
export function growPhoto(e: MouseEvent<HTMLAnchorElement>, slug: string, push: (href: string) => void) {
  const start = (document as unknown as { startViewTransition?: Starter }).startViewTransition;
  const img = e.currentTarget.querySelector("img");
  if (!start || !img || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  e.preventDefault();

  const from = img.parentElement ?? img;
  const src = img.currentSrc;
  from.style.setProperty("view-transition-name", NAME);
  let hero: HTMLElement | null = null;

  start
    .call(document, async () => {
      from.style.removeProperty("view-transition-name");
      push(`/product/${slug}`);
      // The screen is held while this runs, so give up quickly on a slow connection.
      // Timers, not rAF: frames are paused during the capture.
      for (let t = 0; t < 600 && !hero; t += 20) {
        await wait(20);
        hero = document.querySelector<HTMLElement>(`[data-product-photo="${CSS.escape(slug)}"]`);
      }
      if (!hero) return;
      hero.style.backgroundImage = `url("${src}")`; // stands in until the large photo loads
      hero.style.setProperty("view-transition-name", NAME);
      await wait(20); // let the router scroll to the top
    })
    .finished.catch(() => {})
    .finally(() => hero?.style.removeProperty("view-transition-name"));
}
