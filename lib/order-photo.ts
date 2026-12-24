import { PRODUCTS } from "@/lib/products";

/** Shown when nothing in the order is a catalog item (custom cakes): decorative, so callers give it no alt text. */
const FALLBACK = "/images/gallery/lily-cake.jpg";

/** The photo of the first catalog item in an order, matched by name. */
export function orderPhoto(items: readonly { name: string }[] | undefined): { src: string; alt: string } {
  for (const i of items ?? []) {
    const p = PRODUCTS.find((x) => x.name === i.name);
    if (p) return { src: p.image, alt: p.name };
  }
  return { src: FALLBACK, alt: "" };
}
