"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import PhotoPage from "@/components/ui/PhotoPage";
import { orderPhoto } from "@/lib/order-photo";
import { whatsappLink } from "@/lib/site";
import { Suspense, useEffect, useRef, useState } from "react";
import { useCart } from "@/context/CartContext";
import { trackPurchaseOnce } from "@/lib/analytics";

function OrderSuccessInner() {
  const sp = useSearchParams();
  const id = sp.get("id");
  const { clear } = useCart();
  const cleared = useRef(false);
  // null = checking, true = really paid, false = not found / not actually paid.
  const [verified, setVerified] = useState<boolean | null>(null);
  const [order, setOrder] = useState<{ items?: { name: string }[]; schedule?: string | null } | null>(null);

  // This page used to trust the URL alone — a stale bookmark, a shared link,
  // or even just a back-button visit to a cancelled checkout could show a
  // false "confirmed" message AND silently wipe whatever is in the cart right
  // now. /api/track/:id only ever 200s for an order that's actually paid (or
  // paid-then-refunded), so use it as a real verification gate before doing
  // either. The Razorpay flow clears in its own success handler too; the
  // Stripe redirect does not, so this is what covers that path.
  //
  // Stripe's redirect can beat its own webhook here by a second or two, so a
  // single immediate check could flash "not found" for a payment that did
  // succeed — retry briefly before concluding it's genuinely unverified.
  useEffect(() => {
    if (!id) { setVerified(false); return; }
    let cancelled = false;
    let attempt = 0;
    const MAX_ATTEMPTS = 5;
    const check = () => {
      fetch(`/api/track/${id}`, { cache: "no-store" })
        .then(async (r) => {
          if (r.ok) {
            const data = await r.json().catch(() => null); // photo and date only; a bad body is still a paid order
            if (cancelled) return;
            setOrder(data);
            setVerified(true);
            return;
          }
          if (cancelled) return;
          attempt++;
          if (attempt < MAX_ATTEMPTS) setTimeout(check, 1500);
          else setVerified(false);
        })
        .catch(() => {
          if (cancelled) return;
          attempt++;
          if (attempt < MAX_ATTEMPTS) setTimeout(check, 1500);
          else setVerified(false);
        });
    };
    check();
    return () => { cancelled = true; };
  }, [id]);

  useEffect(() => {
    if (verified && !cleared.current) {
      cleared.current = true;
      if (id) trackPurchaseOnce(id);
      clear();
    }
  }, [verified, clear, id]);

  // No id, or the id doesn't correspond to an actually-paid order → don't
  // fake a confirmation (and don't clear the cart).
  if (!id || verified === false) {
    return (
      <section className="bg-transparent py-12 md:py-20 min-h-[70vh]">
        <div className="container-x max-w-xl text-center">
          <h1 className="t-h2">We couldn&apos;t find that order</h1>
          <p className="mt-4 text-ink-soft">
            This page opens after a successful payment. If you were charged but landed here, your cart is safe — reach out and we&apos;ll sort it instantly.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/cart" className="btn-accent">Back to cart</Link>
            <Link href="/contact" className="btn-line">Contact support</Link>
          </div>
        </div>
      </section>
    );
  }

  if (verified === null) {
    return (
      <section className="bg-transparent py-12 md:py-20 min-h-[70vh]">
        <div className="container-x grid place-items-center text-center">
          <div className="skeleton h-24 w-24 rounded-full" />
          <div className="skeleton mt-6 h-12 w-72 max-w-full rounded-xl" />
          <div className="skeleton mt-4 h-4 w-96 max-w-full rounded" />
        </div>
      </section>
    );
  }

  const photo = orderPhoto(order?.items);
  const ref = `#${id.slice(-8).toUpperCase()}`;

  return (
    <PhotoPage src={photo.src} alt={photo.alt}>
      <h1 className="font-display text-[clamp(2.9rem,6vw,5.25rem)] font-semibold leading-none text-cocoa">
        Order <span className="text-gradient">confirmed.</span>
      </h1>
      <p className="t-lead mt-5">Thank you. We&apos;ll message you when it leaves our kitchen.</p>
      <dl className="mt-8 border-t border-cocoa/15">
        {order?.schedule && (
          <div className="flex justify-between gap-6 border-b border-cocoa/15 py-3.5"><dt className="text-ink-mut">Arriving</dt><dd className="text-right font-semibold text-ink">{order.schedule}</dd></div>
        )}
        <div className="flex justify-between gap-6 border-b border-cocoa/15 py-3.5"><dt className="text-ink-mut">Order number</dt><dd className="font-semibold text-ink">{ref}</dd></div>
      </dl>
      <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-4">
        <Link href={`/track/${id}`} className="btn-accent !px-8 !py-4 text-base">Track your order</Link>
        <a
          href={whatsappLink(`Hi, I just placed order ${ref}. Track: ${typeof window !== "undefined" ? window.location.origin : ""}/track/${id}`)}
          target="_blank"
          rel="noopener noreferrer"
          className="focus-ring rounded font-semibold text-cocoa underline decoration-butter decoration-2 underline-offset-4"
        >
          Message us on WhatsApp
        </a>
      </div>
    </PhotoPage>
  );
}

export default function OrderSuccessPage() {
  return (
    <Suspense fallback={
      <section className="bg-transparent py-12 md:py-20 min-h-[70vh]">
        <div className="container-x grid place-items-center text-center">
          <div className="skeleton h-24 w-24 rounded-full" />
          <div className="skeleton mt-6 h-12 w-72 max-w-full rounded-xl" />
          <div className="skeleton mt-4 h-4 w-96 max-w-full rounded" />
        </div>
      </section>
    }>
      <OrderSuccessInner />
    </Suspense>
  );
}
