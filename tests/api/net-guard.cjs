/**
 * Loaded into the test server with NODE_OPTIONS=--require. Every outbound HTTP(S)
 * call (Razorpay, Stripe, Resend, Fast2SMS, Sentry, anything else) is sent to the
 * local fake provider instead, and any other hostname fails to resolve. So these
 * tests cannot charge, email, text, or touch the real database, even if a real
 * key or MONGODB_URI leaks in from .env.local.
 */
const http = require("http");
const https = require("https");
const dns = require("dns");

const STUB = Number(process.env.API_TEST_STUB_PORT);
const LOCAL = new Set(["localhost", "127.0.0.1", "::1", "0.0.0.0"]);

const parse = (args) => {
  let [a, b, c] = args;
  let opts = {};
  if (typeof a === "string" || a instanceof URL) {
    const u = new URL(a);
    opts = { hostname: u.hostname, path: u.pathname + u.search, method: "GET" };
    if (b && typeof b === "object") opts = { ...opts, ...b };
    else c = b;
  } else {
    opts = { ...a };
    c = b;
  }
  return { opts, cb: typeof c === "function" ? c : undefined };
};

https.request = (...args) => {
  const { opts, cb } = parse(args);
  const host = opts.hostname || opts.host || "unknown";
  return http.request(
    {
      method: opts.method,
      path: opts.path,
      hostname: "127.0.0.1",
      port: STUB,
      headers: { ...(opts.headers || {}), "x-original-host": host },
    },
    cb
  );
};
https.get = (...args) => {
  const r = https.request(...args);
  r.end();
  return r;
};

const realFetch = globalThis.fetch;
globalThis.fetch = (input, init) => {
  const url = new URL(typeof input === "string" || input instanceof URL ? input : input.url);
  if (LOCAL.has(url.hostname)) return realFetch(input, init);
  const headers = new Headers(init?.headers || (typeof input === "object" && "headers" in input ? input.headers : undefined));
  headers.set("x-original-host", url.hostname);
  return realFetch(`http://127.0.0.1:${STUB}${url.pathname}${url.search}`, { ...init, headers });
};

const realLookup = dns.lookup;
dns.lookup = (host, options, cb) => {
  if (LOCAL.has(host)) return realLookup(host, options, cb);
  const done = typeof options === "function" ? options : cb;
  done(Object.assign(new Error(`blocked by tests/api/net-guard: ${host}`), { code: "ENOTFOUND" }));
};
for (const m of ["resolveSrv", "resolveTxt", "resolve"]) {
  const blocked = (host, ...rest) => rest.pop()(Object.assign(new Error(`blocked: ${host}`), { code: "ENOTFOUND" }));
  dns[m] = blocked;
  dns.promises[m] = async (host) => { throw Object.assign(new Error(`blocked: ${host}`), { code: "ENOTFOUND" }); };
}
