import type { IOrder, IOrderItem } from "@/models/Order";
import { CUSTOM_FLAVORS, CUSTOM_SHAPES, CUSTOM_WEIGHTS } from "@/lib/custom-cake";
import { formatDeliveryDate, slotLabel } from "@/lib/fulfillment";

const label = (list: readonly { id: string; label: string }[], id: unknown) =>
  list.find((x) => x.id === id)?.label ?? (typeof id === "string" ? id : "");

/** What to bake, in words: "Rich Chocolate, 1 kg, Heart, eggless, message: “Happy 5th”, photo print". Empty for menu items. */
export function customSummary(item: Pick<IOrderItem, "custom">): string {
  const c = item.custom as Record<string, unknown> | undefined;
  if (!c) return "";
  return [
    label(CUSTOM_FLAVORS, c.flavor),
    label(CUSTOM_WEIGHTS, c.weight),
    label(CUSTOM_SHAPES, c.shape),
    c.eggless ? "eggless" : "",
    c.message ? `message: “${c.message}”` : "",
    c.image ? "photo print" : "",
    c.date ? `asked for ${c.date}` : "",
  ].filter(Boolean).join(", ");
}

/** "Sat, 9 Aug 2026 · 3 – 6 PM", or "" when no slot was chosen. */
export function scheduleText(f: IOrder["fulfillment"]): string {
  if (!f?.date) return "";
  return `${formatDeliveryDate(f.date)}${f.slot ? ` · ${slotLabel(f.slot)}` : ""}`;
}
