/**
 * Test rig for the real API routes: a throwaway in-memory MongoDB, a fake
 * Razorpay / Stripe / Resend / Fast2SMS, and the actual Next.js server talking
 * to both. See net-guard.cjs for why nothing here can reach the outside world.
 *
 *   npm run test:api                      boots `next dev` on :3102
 *   API_TEST_CMD="next start" npm run …   against a production build
 */
import http from "node:http";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import type { AddressInfo } from "node:net";
import { spawn, type ChildProcess } from "node:child_process";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { MongoMemoryServer } from "mongodb-memory-server-core";

const PORT = Number(process.env.API_TEST_PORT || 3102);
export const BASE = `http://localhost:${PORT}`;

export const RZP_SECRET = "test_rzp_secret";
export const RZP_WEBHOOK_SECRET = "test_rzp_webhook";
export const STRIPE_WEBHOOK_SECRET = "whsec_test";
export const CRON_SECRET = "test_cron";
export const ADMIN = { email: "admin@test.local", password: "correct horse battery" };
export const STAFF_EMAIL = "staff@test.local";

/* ── fake providers ─────────────────────────────────────────────────────── */

type Mail = { to: string; subject: string; html: string };
type Sms = { to: string; body: string };
type RzpOrder = { id: string; amount: number; status: string; payments: { id: string; status: string }[]; request: Record<string, unknown> };

export const sent = { mail: [] as Mail[], sms: [] as Sms[] };
export const rzp = { orders: new Map<string, RzpOrder>() };
/** Set to true to make a provider reject everything. */
export const broken = { email: false, sms: false, razorpay: false };

let n = 0;
const stub = http.createServer(async (req, res) => {
  const chunks: Buffer[] = [];
  for await (const c of req) chunks.push(c as Buffer);
  const raw = Buffer.concat(chunks).toString();
  const host = String(req.headers["x-original-host"] || "");
  const reply = (status: number, body: unknown) => {
    res.writeHead(status, { "Content-Type": "application/json" });
    res.end(JSON.stringify(body));
  };
  if (host === "api.resend.com") {
    if (broken.email) return reply(500, { message: "down" });
    const b = JSON.parse(raw);
    sent.mail.push({ to: b.to[0], subject: b.subject, html: b.html });
    return reply(200, { id: "mail" });
  }
  if (host === "www.fast2sms.com") {
    if (broken.sms) return reply(200, { return: false, message: "Insufficient balance" }); // its real failure shape: HTTP 200
    const b = JSON.parse(raw);
    sent.sms.push({ to: b.numbers, body: b.message });
    return reply(200, { return: true });
  }
  if (host === "api.razorpay.com") {
    if (broken.razorpay) return reply(500, { error: { description: "down" } });
    const m = /^\/v1\/orders(?:\/([^/]+))?(\/payments)?/.exec(req.url || "");
    if (req.method === "POST" && m) {
      const b = JSON.parse(raw);
      const o: RzpOrder = { id: `order_${++n}`, amount: Number(b.amount), status: "created", payments: [], request: b };
      rzp.orders.set(o.id, o);
      return reply(200, { ...o, currency: "INR" });
    }
    const o = m?.[1] ? rzp.orders.get(m[1]) : undefined;
    if (!o) return reply(400, { error: { description: "not found" } });
    return reply(200, m?.[2] ? { items: o.payments } : { ...o, currency: "INR" });
  }
  if (host === "api.stripe.com") return reply(200, { id: `cs_${++n}`, url: "https://checkout.stripe.test/pay" });
  if (host.startsWith("fonts.")) return reply(503, {}); // `next dev` then uses a system font
  return reply(200, {}); // Sentry etc: swallowed
});

/* ── lifecycle ──────────────────────────────────────────────────────────── */

let mongo: MongoMemoryServer;
let server: ChildProcess;
export let serverLog = "";

export async function start() {
  await new Promise<void>((r) => stub.listen(0, "127.0.0.1", r));
  mongo = await MongoMemoryServer.create({ instance: { dbName: "ttm_api_test" } });
  const uri = mongo.getUri("ttm_api_test");
  await mongoose.connect(uri);

  // Next expands $VARS in env values, but only when the project has an .env file.
  const hash = bcrypt.hashSync(ADMIN.password, 4);
  const hasEnvFile = fs.readdirSync(process.cwd()).some((f) => /^\.env(\.|$)/.test(f) && f !== ".env.example");

  const [bin, ...args] = (process.env.API_TEST_CMD || "next dev").split(" ");
  server = spawn("npx", [bin, ...args, "-p", String(PORT)], {
    detached: true,
    env: {
      ...process.env,
      NODE_OPTIONS: `--require "${path.join(__dirname, "net-guard.cjs")}"`,
      API_TEST_STUB_PORT: String((stub.address() as AddressInfo).port),
      NEXT_TELEMETRY_DISABLED: "1",
      TZ: "UTC", // like Vercel
      // Every variable the backend reads is pinned here so .env.local never applies.
      MONGODB_URI: uri,
      NEXT_PUBLIC_SITE_URL: "https://shop.test",
      ADMIN_EMAIL: ADMIN.email,
      ADMIN_PASSWORD_HASH: hasEnvFile ? hash.replaceAll("$", "\\$") : hash,
      ADMIN_JWT_SECRET: "test-admin-secret-0123456789-0123456789",
      OTP_JWT_SECRET: "test-otp-secret-0123456789-0123456789",
      OTP_HASH_SECRET: "",
      CRON_SECRET,
      RAZORPAY_KEY_ID: "rzp_test_x",
      RAZORPAY_KEY_SECRET: RZP_SECRET,
      RAZORPAY_WEBHOOK_SECRET: RZP_WEBHOOK_SECRET,
      STRIPE_SECRET_KEY: "sk_test_x",
      STRIPE_WEBHOOK_SECRET,
      RESEND_API_KEY: "re_test",
      RESEND_FROM: "",
      FAST2SMS_API_KEY: "f2s_test",
      TWILIO_ACCOUNT_SID: "", TWILIO_AUTH_TOKEN: "", TWILIO_FROM: "",
      MSG91_AUTHKEY: "", MSG91_SENDER: "", SMS_COUNTRY_CODE: "",
      CONTACT_TO: STAFF_EMAIL, CONTACT_PHONE: "9000000001",
      GST_GSTIN: "", MAINTENANCE_MODE: "",
    },
  });
  server.stdout?.on("data", (d) => (serverLog += d));
  server.stderr?.on("data", (d) => (serverLog += d));
  if (process.env.API_TEST_LOG) { server.stdout?.pipe(process.stderr); server.stderr?.pipe(process.stderr); }

  const end = Date.now() + 90_000;
  while (Date.now() < end) {
    if (server.exitCode !== null) break;
    if ((await fetch(`${BASE}/api/health`).catch(() => null))?.ok) return;
    await new Promise((r) => setTimeout(r, 400));
  }
  throw new Error(`test server did not start:\n${serverLog.slice(-3000)}`);
}

export async function stop() {
  if (server?.pid) try { process.kill(-server.pid); } catch {}
  await mongoose.disconnect();
  await mongo?.stop();
  stub.closeAllConnections();
  await new Promise((r) => stub.close(r));
}

/* ── a tiny browser: own IP (so rate limits don't bleed between tests) + cookies ── */

export type Res<T = any> = { status: number; body: T; headers: Headers; bytes: number };

export class Client {
  cookies = new Map<string, string>();
  ip = `10.${Array.from(crypto.randomBytes(3)).join(".")}`;

  async req(method: string, url: string, body?: unknown, headers: Record<string, string> = {}): Promise<Res> {
    const r = await fetch(BASE + url, {
      method,
      redirect: "manual",
      headers: {
        "x-real-ip": this.ip,
        cookie: [...this.cookies].map(([k, v]) => `${k}=${v}`).join("; "),
        ...(body !== undefined && typeof body !== "string" ? { "Content-Type": "application/json" } : {}),
        ...headers,
      },
      body: body === undefined ? undefined : typeof body === "string" ? body : JSON.stringify(body),
    });
    for (const c of r.headers.getSetCookie()) {
      const [k, v] = c.split(";")[0].split(/=(.*)/s);
      if (/max-age=0/i.test(c)) this.cookies.delete(k);
      else this.cookies.set(k, v);
    }
    const text = await r.text();
    let parsed: unknown = text;
    try { parsed = JSON.parse(text); } catch {}
    return { status: r.status, body: parsed, headers: r.headers, bytes: text.length };
  }
  get = (u: string, h?: Record<string, string>) => this.req("GET", u, undefined, h);
  post = (u: string, b?: unknown, h?: Record<string, string>) => this.req("POST", u, b, h);
  put = (u: string, b?: unknown) => this.req("PUT", u, b);
  patch = (u: string, b?: unknown) => this.req("PATCH", u, b);
  del = (u: string) => this.req("DELETE", u);
}

let phoneSeq = 9_100_000_000;
export const newPhone = () => String(phoneSeq++);

/** Sign in with a real code, read from the fake SMS/email inbox. */
export async function signIn(phone = newPhone(), extra: { name?: string; email?: string } = {}) {
  const c = new Client();
  const s = await c.post("/api/otp/send", { phone, ...extra });
  if (s.status !== 200) throw new Error(`otp/send ${s.status} ${JSON.stringify(s.body).slice(0, 300)}`);
  const v = await c.post("/api/otp/verify", { otpId: s.body.otpId, code: lastCode(phone, extra.email) });
  if (!v.body.ok) throw new Error(`otp/verify ${JSON.stringify(v.body)}`);
  return Object.assign(c, { phone });
}

export function lastCode(phone: string, email?: string) {
  const sms = sent.sms.filter((m) => m.to === phone).at(-1)?.body;
  const mail = email ? sent.mail.filter((m) => m.to === email).at(-1)?.subject : undefined;
  const code = /\b\d{6}\b/.exec(sms ?? mail ?? "")?.[0];
  if (!code) throw new Error(`no code was sent to ${phone}`);
  return code;
}

export async function adminClient() {
  const c = new Client();
  const r = await c.post("/api/admin/login", ADMIN);
  if (r.status !== 200) throw new Error(`admin login ${r.status}`);
  return c;
}

/* ── orders and payments ────────────────────────────────────────────────── */

export const address = (phone: string, over: Record<string, string> = {}) => ({
  name: "Asha Rao", email: `c${phone}@test.local`, phone, street: "12 Hazratganj", city: "Lucknow",
  state: "Uttar Pradesh", pincode: "226001", notes: "Ring twice", ...over,
});

/** YYYY-MM-DD in India, `days` from today. */
export const istDate = (days: number) => new Date(Date.now() + 5.5 * 3600_000 + days * 86_400_000).toISOString().slice(0, 10);

export const orderBody = (phone: string, over: Record<string, unknown> = {}) => ({
  items: [{ productId: "truffle", name: "x", price: 1, qty: 1 }],
  address: address(phone), paymentMethod: "razorpay",
  fulfillment: { date: istDate(3), slot: "evening" },
  ...over,
});

/** Sign in and place an (unpaid) order. */
export async function placeOrder(over: Record<string, unknown> = {}, c?: Client & { phone: string }) {
  const customer = c ?? (await signIn());
  const r = await customer.post("/api/orders", orderBody(customer.phone, over));
  if (r.status !== 200) throw new Error(`orders ${r.status} ${JSON.stringify(r.body)}`);
  return { c: customer, id: r.body.id as string, total: r.body.total as number };
}

export async function startPayment(c: Client, orderId: string) {
  const r = await c.post("/api/razorpay/create-order", { orderId });
  if (r.status !== 200) throw new Error(`create-order ${r.status} ${JSON.stringify(r.body)}`);
  return r.body.id as string;
}

export const verifyBody = (orderId: string, rzpOrderId: string, paymentId: string) => ({
  orderId, razorpay_order_id: rzpOrderId, razorpay_payment_id: paymentId,
  razorpay_signature: crypto.createHmac("sha256", RZP_SECRET).update(`${rzpOrderId}|${paymentId}`).digest("hex"),
});

export function razorpayWebhook(event: string, payload: Record<string, unknown>, secret = RZP_WEBHOOK_SECRET) {
  const raw = JSON.stringify({ entity: "event", event, payload });
  return new Client().post("/api/razorpay/webhook", raw, {
    "x-razorpay-signature": crypto.createHmac("sha256", secret).update(raw).digest("hex"),
  });
}

export function stripeWebhook(type: string, object: Record<string, unknown>) {
  const raw = JSON.stringify({ id: `evt_${++n}`, object: "event", type, data: { object } });
  const t = Math.floor(Date.now() / 1000);
  const v1 = crypto.createHmac("sha256", STRIPE_WEBHOOK_SECRET).update(`${t}.${raw}`).digest("hex");
  return new Client().post("/api/stripe/webhook", raw, { "stripe-signature": `t=${t},v1=${v1}` });
}

let paySeq = 0;
export const newPaymentId = () => `pay_${++paySeq}`;

/** Place an order and pay for it the way the browser does. */
export async function paidOrder(over: Record<string, unknown> = {}, who?: Client & { phone: string }) {
  const { c, id, total } = await placeOrder(over, who);
  const rzpOrderId = await startPayment(c, id);
  const paymentId = newPaymentId();
  const v = await c.post("/api/razorpay/verify", verifyBody(id, rzpOrderId, paymentId));
  if (!v.body.ok) throw new Error(`verify ${JSON.stringify(v.body)}`);
  return { c, id, total, rzpOrderId, paymentId };
}
