import type { z } from "zod";
import { PRODUCTS } from "@/lib/products";
import { CUSTOM_FLAVORS, CUSTOM_SHAPES, CUSTOM_WEIGHTS, customCakeName, priceCustomCake } from "@/lib/custom-cake";
import type { ItemSchema } from "@/lib/order-schema";

type Item = z.infer<typeof ItemSchema>;

/** An item we can't sell as described; the route answers 400. */
export class UnavailableItem extends Error {}

const known = (list: readonly { id: string }[], id: string | undefined) => id === undefined || list.some((x) => x.id === id);

/**
 * Turn what the browser sent into what we will charge for AND make. The two must
 * agree: the kitchen works from the stored item, so nothing may survive here that
 * wasn't priced.
 *  - Catalog item: name and price from the catalog. `variant` and `custom` are
 *    dropped, because the catalog price covers neither (otherwise a 500g cake
 *    could be ordered with a "3 kg" note attached).
 *  - Custom cake: price recomputed by lib/custom-cake. That formula treats an
 *    unknown size as 500g, so unknown options are refused here instead.
 */
export function authoritativeItem(item: Item): Item {
  const product = item.productId ? PRODUCTS.find((p) => p.id === item.productId || p.slug === item.productId) : undefined;
  if (product) return { productId: product.id, name: product.name, price: product.price, qty: item.qty };

  const c = item.custom;
  if (!c) throw new UnavailableItem("Unknown item");
  if (!known(CUSTOM_FLAVORS, c.flavor) || !known(CUSTOM_WEIGHTS, c.weight) || !known(CUSTOM_SHAPES, c.shape)) {
    throw new UnavailableItem("Unknown custom cake option");
  }
  // Only a cake we offer for customising can be the base: basing one on a ₹60
  // muffin would price a whole cake from ₹60.
  const base = c.base ? PRODUCTS.find((p) => p.slug === c.base) : undefined;
  if (base && !base.customizable) throw new UnavailableItem("Base product can't be customised");

  const spec = { base: base?.slug ?? null, flavor: c.flavor, weight: c.weight, shape: c.shape, eggless: c.eggless === true, hasImage: Boolean(c.image) };
  const price = priceCustomCake(spec);
  return {
    productId: item.productId,
    name: customCakeName(spec),
    price,
    qty: item.qty,
    custom: { ...c, base: spec.base, price },
  };
}
