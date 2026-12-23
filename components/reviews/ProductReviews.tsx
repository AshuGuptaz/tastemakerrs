"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { m, AnimatePresence } from "framer-motion";
import { ImagePlus, X, MessageSquarePlus, BadgeCheck } from "lucide-react";
import toast from "react-hot-toast";
import Stars from "@/components/reviews/Stars";
import { useCustomer } from "@/context/CustomerContext";

type ReviewDTO = {
  id: string;
  rating: number;
  title: string;
  body: string;
  photos: string[];
  authorName: string;
  createdAt: string;
};
type Summary = { count: number; average: number; distribution: Record<string, number> };

const MAX_PHOTOS = 4;
const MAX_PHOTO_BYTES = 650 * 1024;

export default function ProductReviews({ productId, productName }: { productId: string; productName: string }) {
  const { signedIn } = useCustomer();
  const [summary, setSummary] = useState<Summary | null>(null);
  const [reviews, setReviews] = useState<ReviewDTO[]>([]);
  const [canReview, setCanReview] = useState(false);
  const [hasReviewed, setHasReviewed] = useState(false);
  const [writing, setWriting] = useState(false);

  const load = useCallback(async () => {
    try {
      const r = await fetch(`/api/reviews?productId=${encodeURIComponent(productId)}`, { cache: "no-store" });
      const d = await r.json();
      if (r.ok) {
        setSummary(d.summary);
        setReviews(d.reviews ?? []);
        setCanReview(!!d.canReview);
        setHasReviewed(!!d.hasReviewed);
      }
    } catch { /* leave empty */ }
  }, [productId]);

  useEffect(() => { load(); }, [load]);

  return (
    <section className="section bg-transparent" id="reviews">
      <div className="container-x">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="t-h2">Reviews</h2>
          {canReview && !hasReviewed && !writing && (
            <button onClick={() => setWriting(true)} className="btn-accent">
              <MessageSquarePlus className="h-4 w-4" /> Write a review
            </button>
          )}
        </div>

        {!!summary?.count && (
          <div className="mt-4 flex items-center gap-3 text-ink-mut">
            <Stars value={summary.average} />
            <span><b className="text-ink">{summary.average.toFixed(1)}</b> from {summary.count} review{summary.count === 1 ? "" : "s"}</span>
          </div>
        )}
        {/* a breakdown only means something once there are a few reviews */}
        {!!summary && summary.count >= 5 && (
          <div className="mt-5 max-w-md space-y-1.5">
            {[5, 4, 3, 2, 1].map((star) => {
              const n = summary.distribution?.[star] ?? 0;
              return (
                <div key={star} className="flex items-center gap-3 text-xs text-ink-mut">
                  <span className="w-3">{star}</span>
                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-cocoa/10">
                    <div className="h-full rounded-full bg-flame" style={{ width: `${(n / summary.count) * 100}%` }} />
                  </div>
                  <span className="w-6 text-right">{n}</span>
                </div>
              );
            })}
          </div>
        )}

        {/* Write form / prompts */}
        <AnimatePresence initial={false}>
          {writing && (
            <m.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
              <ReviewForm
                productId={productId}
                productName={productName}
                onDone={() => { setWriting(false); setHasReviewed(true); load(); }}
                onCancel={() => setWriting(false)}
              />
            </m.div>
          )}
        </AnimatePresence>

        {hasReviewed && !writing && (
          <p className="mt-6 flex items-center gap-2 text-sm text-flame-700">
            <BadgeCheck className="h-4 w-4" /> Thanks for your review. It&apos;s live once approved.
          </p>
        )}

        {/* List */}
        {summary && reviews.length === 0 && <p className="mt-4 text-lg text-ink-soft">No reviews yet. Be the first to share how it tasted.</p>}
        {reviews.length > 0 && (
          <ul className="mt-8 divide-y divide-cocoa/15 border-t border-cocoa/15">
            {reviews.map((r) => (
              <li key={r.id} className="grid gap-4 py-8 md:grid-cols-[14rem_1fr] md:gap-10">
                <div className="text-sm text-ink-mut">
                  <Stars value={r.rating} size="sm" />
                  <p className="mt-2 font-semibold text-ink">{r.authorName}</p>
                  <p>Verified buyer, {new Date(r.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</p>
                </div>
                <div>
                  {r.title && <h3 className="text-pretty font-display text-[clamp(1.5rem,2.6vw,2.25rem)] font-semibold leading-tight text-cocoa">{r.title}</h3>}
                  <p className="mt-2 max-w-2xl text-lg leading-relaxed text-ink-soft">{r.body}</p>
                  {r.photos.length > 0 && (
                    <div className="mt-4 flex flex-wrap gap-3">
                      {r.photos.map((src, i) => (
                        <div key={i} className="relative h-28 w-28 overflow-hidden rounded-2xl">
                          <Image src={src} alt={`Review photo ${i + 1}`} fill sizes="112px" className="object-cover" unoptimized />
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}

        {!signedIn && (
          <p className="mt-6 text-sm text-ink-mut">
            Bought this? <Link href="/account" className="focus-ring rounded font-semibold text-cocoa underline underline-offset-4">Sign in</Link> to leave a review.
          </p>
        )}
        {signedIn && !canReview && !hasReviewed && (
          <p className="mt-6 text-sm text-ink-mut">Once you have ordered this, you can review it here.</p>
        )}
      </div>
    </section>
  );
}

function ReviewForm({
  productId,
  productName,
  onDone,
  onCancel,
}: {
  productId: string;
  productName: string;
  onDone: () => void;
  onCancel: () => void;
}) {
  const [rating, setRating] = useState(0);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [photos, setPhotos] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const addPhotos = (files: FileList | null) => {
    if (!files) return;
    // Track remaining slots locally — `photos.length` from the closure is a
    // snapshot from when this call started, so selecting several files at
    // once (the common case with a multi-select file picker) never updates
    // it mid-loop. Without this, excess files past the cap were silently
    // dropped by the setPhotos guard below with no toast ever firing.
    let remaining = MAX_PHOTOS - photos.length;
    for (const f of Array.from(files)) {
      if (remaining <= 0) { toast.error(`Up to ${MAX_PHOTOS} photos`); break; }
      if (f.size > MAX_PHOTO_BYTES) { toast.error("Each photo must be under ~650KB"); continue; }
      remaining--;
      const reader = new FileReader();
      reader.onload = () => setPhotos((p) => (p.length < MAX_PHOTOS ? [...p, reader.result as string] : p));
      reader.readAsDataURL(f);
    }
  };

  const submit = async () => {
    if (rating < 1) return toast.error("Please pick a star rating");
    if (body.trim().length < 3) return toast.error("Please write a short review");
    setBusy(true);
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId, rating, title, body, photos }),
      });
      const d = await res.json();
      if (!res.ok) throw new Error(d.error || "Could not submit");
      toast.success(d.message || "Thanks for your review!");
      onDone();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not submit your review.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mt-6 rounded-2xl border border-line bg-white p-5 shadow-e1 md:p-6">
      <h3 className="font-display text-xl font-semibold text-ink">Review {productName}</h3>
      <div className="mt-4">
        <label className="label">Your rating</label>
        <Stars value={rating} onChange={setRating} size="lg" />
      </div>
      <div className="mt-4">
        <label className="label" htmlFor="rv-title">Title <span className="font-normal text-ink-mut">(optional)</span></label>
        <input id="rv-title" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={120} placeholder="Sum it up in a few words" className="input" />
      </div>
      <div className="mt-4">
        <label className="label" htmlFor="rv-body">Your review</label>
        <textarea id="rv-body" rows={4} value={body} onChange={(e) => setBody(e.target.value)} maxLength={2000} placeholder="How did it taste? How was the delivery and presentation?" className="input" />
      </div>
      <div className="mt-4">
        <label className="label">Photos <span className="font-normal text-ink-mut">(optional, up to {MAX_PHOTOS})</span></label>
        <div className="flex flex-wrap gap-2">
          {photos.map((src, i) => (
            <div key={i} className="relative h-20 w-20 overflow-hidden rounded-xl border border-line">
              <Image src={src} alt={`Upload ${i + 1}`} fill sizes="80px" className="object-cover" unoptimized />
              <button onClick={() => setPhotos((p) => p.filter((_, x) => x !== i))} aria-label="Remove photo" className="absolute right-1 top-1 grid h-5 w-5 place-items-center rounded-full bg-ink/70 text-white">
                <X className="h-3 w-3" />
              </button>
            </div>
          ))}
          {photos.length < MAX_PHOTOS && (
            <button onClick={() => fileRef.current?.click()} className="grid h-20 w-20 place-items-center rounded-xl border border-dashed border-line text-ink-mut transition hover:border-flame hover:text-flame">
              <ImagePlus className="h-6 w-6" />
            </button>
          )}
          <input ref={fileRef} type="file" accept="image/*" multiple hidden onChange={(e) => { addPhotos(e.target.files); e.target.value = ""; }} />
        </div>
      </div>
      <div className="mt-5 flex gap-2">
        <button onClick={submit} disabled={busy} className="btn-accent disabled:opacity-50">{busy ? "Submitting…" : "Submit review"}</button>
        <button onClick={onCancel} className="btn-line">Cancel</button>
      </div>
    </div>
  );
}
