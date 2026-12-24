import { Minus, Plus } from "lucide-react";
import { MAX_QTY } from "@/context/CartContext";

const btn = "focus-ring grid h-11 w-11 place-items-center rounded-pill text-cocoa transition-colors hover:bg-cocoa/10 disabled:opacity-35 disabled:hover:bg-transparent";

/** Minus / amount / plus, shared by the cart page and the cart drawer. */
export default function QtyStepper({ qty, onChange }: { qty: number; onChange: (qty: number) => void }) {
  return (
    <div className="inline-flex items-center rounded-pill border border-cocoa/25">
      <button type="button" onClick={() => onChange(qty - 1)} disabled={qty <= 1} aria-label="Decrease quantity" className={btn}><Minus className="h-4 w-4" /></button>
      <span className="w-6 text-center font-semibold tabular-nums">{qty}</span>
      <button type="button" onClick={() => onChange(qty + 1)} disabled={qty >= MAX_QTY} aria-label="Increase quantity" className={btn}><Plus className="h-4 w-4" /></button>
    </div>
  );
}
