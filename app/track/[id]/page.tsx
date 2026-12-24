"use client";

import { use, useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { MessageCircle } from "lucide-react";
import PhotoPage from "@/components/ui/PhotoPage";
import { orderPhoto } from "@/lib/order-photo";
import { whatsappLink } from "@/lib/site";
import { STATUS_META, TRACK_STEPS, trackIndex, isCancelledLike } from "@/lib/order-status";
import type { OrderStatus } from "@/models/Order";

type Track = {
  id: string;
  status: OrderStatus;
  history: { status: OrderStatus; at: string }[];
  schedule: string | null;
  isGift: boolean;
  recipientName: string;
  firstName: string;
  city: string;
  items: { name: string; qty: number }[];
  placedAt: string;
};

export default function TrackPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [data, setData] = useState<Track | null>(null);
  const [state, setState] = useState<"loading" | "ok" | "notfound">("loading");

  useEffect(() => {
    fetch(`/api/track/${id}`, { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d) => { setData(d); setState("ok"); })
      .catch(() => setState("notfound"));
  }, [id]);

  if (state === "loading") {
    return (
      <div className="container-x flex min-h-[50vh] items-center justify-center py-16">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-line border-t-flame" />
      </div>
    );
  }

  if (state === "notfound" || !data) {
    return (
      <section className="container-x min-h-[60vh] py-14 md:py-20">
        <h1 className="t-h2">We couldn&apos;t find that order.</h1>
        <p className="t-lead mt-4 max-w-md">The link may be old or incomplete. Check your confirmation email, or ask us on WhatsApp.</p>
        <div className="mt-7 flex flex-wrap items-center gap-x-7 gap-y-4">
          <a href={whatsappLink("Hi, I can't open my order tracking link.")} target="_blank" rel="noopener noreferrer" className="btn-accent">
            <MessageCircle className="h-4 w-4" /> Ask on WhatsApp
          </a>
          <Link href="/" className="focus-ring rounded font-semibold text-cocoa underline decoration-butter decoration-2 underline-offset-4">Back home</Link>
        </div>
      </section>
    );
  }

  const meta = STATUS_META[data.status];
  const cancelled = isCancelledLike(data.status);
  const currentIdx = trackIndex(data.status);
  const atFor = (s: OrderStatus) => data.history.find((h) => h.status === s)?.at;
  const photo = orderPhoto(data.items);
  const ref = `#${data.id.slice(-8).toUpperCase()}`;

  return (
    <PhotoPage src={photo.src} alt={photo.alt}>
      <p className="text-ink-mut">Hi {data.firstName}, your order {ref} is</p>
      <h1 className="mt-2 font-display text-[clamp(2.6rem,5vw,4.5rem)] font-semibold leading-none text-cocoa">{meta.label}</h1>
      <p className="t-lead mt-4">{meta.blurb}</p>

      {!cancelled && (
        <ol className="mt-9">
          {TRACK_STEPS.map((step, i) => {
            const done = currentIdx >= 0 && i <= currentIdx;
            const isCurrent = i === currentIdx;
            const at = atFor(step);
            const last = i === TRACK_STEPS.length - 1;
            return (
              <li key={step} aria-current={isCurrent ? "step" : undefined} className="flex gap-4">
                <div className="flex flex-col items-center">
                  <span className={`mt-1.5 h-4 w-4 shrink-0 rounded-full border-2 border-cocoa ${done ? "bg-cocoa" : "opacity-35"} ${isCurrent ? "ring-4 ring-butter/60" : ""}`} />
                  {!last && <span className={`mt-1.5 w-0.5 flex-1 rounded-full ${i < currentIdx ? "bg-cocoa" : "bg-cocoa/15"}`} />}
                </div>
                <div className={`flex flex-1 flex-wrap items-baseline justify-between gap-x-4 ${last ? "" : "pb-6"}`}>
                  <span className={`font-display text-xl font-semibold ${done ? "text-cocoa" : "text-cocoa/65"}`}>{STATUS_META[step].label}</span>
                  {done && at && (
                    <span className="text-sm text-ink-mut">
                      {new Date(at).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" })}
                    </span>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      )}

      <dl className="mt-9 border-t border-cocoa/15">
        {data.schedule && <Row label="Arriving">{data.schedule}</Row>}
        <Row label="Going to">{data.isGift && data.recipientName ? `${data.recipientName} (gift), ` : ""}{data.city}</Row>
        <Row label="Order">
          {data.items.map((it, i) => (
            <span key={i} className="block">{it.name}{it.qty > 1 ? ` × ${it.qty}` : ""}</span>
          ))}
        </Row>
      </dl>

      <a href={whatsappLink(`Hi, I have a question about my order ${ref}`)} target="_blank" rel="noopener noreferrer" className="btn-accent mt-8">
        <MessageCircle className="h-4 w-4" /> Ask about this order
      </a>
    </PhotoPage>
  );
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex justify-between gap-6 border-b border-cocoa/15 py-3.5">
      <dt className="shrink-0 text-ink-mut">{label}</dt>
      <dd className="text-right font-semibold text-ink">{children}</dd>
    </div>
  );
}
