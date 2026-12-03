/**
 * Order ids are capability tokens (/track/:id, /invoice/:id) and some query
 * params are secrets (Stripe session, unsubscribe HMAC). Never send them to
 * analytics: replace ids in the path and keep only utm_* campaign params.
 */
const OBJECT_ID = /(^|\/)[a-f0-9]{24}(?=\/|$)/gi;

export function redactPath(pathname: string, search = ""): string {
  const path = pathname.replace(OBJECT_ID, "$1:id");
  const kept = new URLSearchParams();
  new URLSearchParams(search).forEach((v, k) => {
    if (k.startsWith("utm_")) kept.set(k, v);
  });
  const qs = kept.toString();
  return qs ? `${path}?${qs}` : path;
}
