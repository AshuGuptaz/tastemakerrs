"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";

/**
 * A coupon code chip with a working "copy to clipboard" action.
 * Replaces the old static chip whose "copy" label did nothing.
 */
export default function CouponCodeChip({ code }: { code: string }) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
    } catch {
      // Clipboard API unavailable (e.g. insecure context) — still show feedback.
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  return (
    <button
      type="button"
      onClick={copy}
      aria-label={`Copy coupon code ${code}`}
      className="focus-ring flex h-14 w-full max-w-[17rem] items-center justify-between rounded-pill border border-cocoa/35 px-6 text-cocoa transition-colors hover:bg-cocoa hover:text-cream"
    >
      <span className="font-semibold tracking-wide">{code}</span>
      <span className="inline-flex items-center gap-1.5 text-sm">
        {copied ? (
          <>
            <Check className="h-3.5 w-3.5" /> Copied
          </>
        ) : (
          <>
            <Copy className="h-3.5 w-3.5" /> Copy
          </>
        )}
      </span>
    </button>
  );
}
