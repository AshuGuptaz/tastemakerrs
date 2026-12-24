/** The real API routes, end to end. See harness.ts. Run: npm run test:api */
import { test, before, after, beforeEach } from "node:test";
import assert from "node:assert/strict";
import mongoose from "mongoose";
import { Order } from "../../models/Order";
import { Customer } from "../../models/Customer";
import { getBySlug } from "../../lib/products";
import * as h from "./harness";

before(h.start, { timeout: 120_000 });
after(h.stop);
beforeEach(() => { h.broken.email = h.broken.sms = h.broken.razorpay = false; });

const truffle = getBySlug("truffle")!;
/** Sign in while providers work, then let the caller's outage resume. */
async function signInWhileUp() {
  const was = { ...h.broken };
  h.broken.email = h.broken.sms = false;
  const c = await h.signIn();
  Object.assign(h.broken, was);
  return c;
}
const getOrder = async (id: string) => (await Order.findById(id).lean())!;

/* ── orders ── */

test("an order is priced by the server, whatever the browser claims", async () => {
  const { id, total } = await h.placeOrder({ total: 1, subtotal: 1 });
  const o = await getOrder(id);
  assert.equal(o.items[0].price, truffle.price);
  assert.equal(o.items[0].name, truffle.name);
  assert.equal(o.total, truffle.price + 79);
  assert.equal(total, o.total);
  assert.equal(o.paymentStatus, "unpaid");
});

test("ordering needs a verified contact that matches the order", async () => {
  assert.equal((await new h.Client().post("/api/orders", h.orderBody(h.newPhone()))).status, 401);
  const c = await h.signIn();
  assert.equal((await c.post("/api/orders", h.orderBody(h.newPhone()))).status, 401);
});

test("bad orders are refused with a 400", async () => {
  const c = await h.signIn();
  for (const over of [
    { items: [] },
    { items: [{ productId: "nope", name: "x", price: 1, qty: 1 }] },
    { items: [{ productId: "truffle", name: "x", price: 1, qty: 51 }] },
    { items: [{ productId: "truffle", name: "x", price: 1, qty: -1 }] },
    { fulfillment: { date: h.istDate(-2), slot: "evening" } },
    { fulfillment: { date: h.istDate(500), slot: "evening" } },
    { fulfillment: { date: h.istDate(3), slot: "midnight" } },
    { coupon: "NOTACODE" },
  ]) {
    assert.equal((await c.post("/api/orders", h.orderBody(c.phone, over))).status, 400, JSON.stringify(over));
  }
  assert.equal((await c.post("/api/orders", "not json")).status, 400);
});

test("what the kitchen is told to make is exactly what was charged for", async () => {
  const c = await h.signIn();
  const custom = { base: null, flavor: "chocolate", weight: "1kg", shape: "round", eggless: false, message: "Hi" };
  const place = (item: Record<string, unknown>) =>
    c.post("/api/orders", h.orderBody(c.phone, { items: [{ name: "x", price: 1, qty: 1, ...item }] }));

  // made-up sizes used to be charged as 500g, but still reach the kitchen as written
  assert.equal((await place({ productId: "custom-1", custom: { ...custom, weight: "5kg" } })).status, 400);
  assert.equal((await place({ productId: "custom-1", custom: { ...custom, shape: "castle" } })).status, 400);
  // a ₹60 muffin is not a cake base
  assert.equal((await place({ productId: "custom-1", custom: { ...custom, base: "vanilla-muffin" } })).status, 400);
  // a normal cake can't carry instructions that were never paid for
  const o = await getOrder((await place({ productId: "truffle", variant: "3 kg", custom: { ...custom, weight: "2kg" } })).body.id);
  assert.equal(o.items[0].variant, undefined);
  assert.equal(o.items[0].custom, undefined);
  // the genuine article still works
  const ok = await getOrder((await place({ productId: "custom-1", custom: { ...custom, price: 1 } })).body.id);
  assert.equal(ok.items[0].price, 1170); // (600 + 50) × 1.8
  assert.equal((ok.items[0].custom as any).price, 1170);
});

/* ── coupons ── */

test("a first-order code works once per customer, even with a new email", async () => {
  const first = await h.paidOrder({ coupon: "firstbite" });
  assert.equal((await getOrder(first.id)).discount, 65);
  const again = await first.c.post("/api/orders", h.orderBody(first.c.phone, {
    coupon: "FIRSTBITE", address: h.address(first.c.phone, { email: "other@test.local" }),
  }));
  assert.equal(again.status, 400);
});

test("two unpaid orders can't both be paid with the same one-time code", async () => {
  const a = await h.placeOrder({ coupon: "FIRSTBITE" });
  const b = await h.placeOrder({ coupon: "FIRSTBITE" }, a.c);
  const rp = await h.startPayment(a.c, a.id);
  await a.c.post("/api/razorpay/verify", h.verifyBody(a.id, rp, h.newPaymentId()));
  assert.equal((await b.c.post("/api/razorpay/create-order", { orderId: b.id })).status, 400);
});

/* ── Razorpay ── */

test("paying marks the order paid and confirms it once", async () => {
  const { c, id, rzpOrderId, paymentId } = await h.paidOrder();
  const o = await getOrder(id);
  assert.equal(o.paymentStatus, "paid");
  assert.equal(o.razorpayPaymentId, paymentId);
  assert.equal(h.rzp.orders.get(rzpOrderId)!.amount, o.total * 100);
  // the webhook for the same payment, and a double submit, change nothing
  await h.razorpayWebhook("payment.captured", { payment: { entity: { id: paymentId, order_id: rzpOrderId } } });
  assert.equal((await c.post("/api/razorpay/verify", h.verifyBody(id, rzpOrderId, paymentId))).body.ok, true);
  assert.equal(h.sent.mail.filter((m) => m.to === `c${c.phone}@test.local` && /confirmed/.test(m.subject)).length, 1);
});

test("closing the tab after paying still confirms the order (webhook only)", async () => {
  const { c, id } = await h.placeOrder();
  const rp = await h.startPayment(c, id);
  await h.razorpayWebhook("payment.captured", { payment: { entity: { id: h.newPaymentId(), order_id: rp } } });
  assert.equal((await getOrder(id)).paymentStatus, "paid");
});

test("forged or swapped payment proofs are refused", async () => {
  const a = await h.placeOrder();
  const b = await h.placeOrder();
  const rpA = await h.startPayment(a.c, a.id);
  await h.startPayment(b.c, b.id);
  const good = h.verifyBody(a.id, rpA, "pay_x");
  assert.equal((await a.c.post("/api/razorpay/verify", { ...good, razorpay_signature: "00".repeat(32) })).status, 400);
  assert.equal((await b.c.post("/api/razorpay/verify", { ...good, orderId: b.id })).status, 400); // A's payment, B's order
  assert.equal((await h.razorpayWebhook("payment.captured", { payment: { entity: { id: "p", order_id: rpA } } }, "wrong")).status, 400);
  assert.equal((await getOrder(a.id)).paymentStatus, "unpaid");
  assert.equal((await getOrder(b.id)).paymentStatus, "unpaid");
});

test("a stranger can't start a payment on someone else's order", async () => {
  const { id } = await h.placeOrder();
  const stranger = await h.signIn();
  assert.equal((await stranger.post("/api/razorpay/create-order", { orderId: id })).status, 401);
});

test("retrying a payment reuses the same Razorpay order", async () => {
  const { c, id } = await h.placeOrder();
  assert.equal(await h.startPayment(c, id), await h.startPayment(c, id));
});

test("a refund in Razorpay marks the order refunded, records when, and tells the customer", async () => {
  const { c, id, total, paymentId } = await h.paidOrder();
  const refund = (amount: number) => h.razorpayWebhook("refund.processed", {
    refund: { entity: { id: "rfnd_1", payment_id: paymentId, amount, status: "processed" } },
    payment: { entity: { id: paymentId, amount: total * 100, amount_refunded: amount, refund_status: amount < total * 100 ? "partial" : "full" } },
  });
  await refund(5000);
  assert.equal((await getOrder(id)).paymentStatus, "paid"); // a goodwill refund keeps the order going
  await refund(total * 100);
  await refund(total * 100);
  const o = await getOrder(id);
  assert.equal(o.paymentStatus, "refunded");
  assert.equal(o.status, "refunded");
  assert.deepEqual(o.statusHistory!.map((s) => s.status), ["paid", "refunded"]);
  assert.equal(h.sent.mail.filter((m) => m.to === `c${c.phone}@test.local` && /Refunded/.test(m.subject)).length, 1);
});

test("a payment that lands on a cancelled order is recorded but doesn't revive it", async () => {
  const { c, id } = await h.placeOrder();
  const rp = await h.startPayment(c, id);
  await (await h.adminClient()).patch(`/api/admin/orders/${id}`, { status: "cancelled" });
  await h.razorpayWebhook("payment.captured", { payment: { entity: { id: h.newPaymentId(), order_id: rp } } });
  const o = await getOrder(id);
  assert.equal(o.paymentStatus, "paid");
  assert.equal(o.status, "cancelled");
  assert.equal(h.sent.mail.filter((m) => m.to === `c${c.phone}@test.local` && /is confirmed/.test(m.subject)).length, 0);
});

test("a confirmation that failed to send goes out on the next webhook, and only once", async () => {
  h.broken.email = h.broken.sms = true;
  const { c, id, rzpOrderId, paymentId } = await h.paidOrder({}, await signInWhileUp());
  const got = () => h.sent.mail.filter((m) => m.to === `c${c.phone}@test.local` && /is confirmed/.test(m.subject)).length;
  assert.equal(got(), 0);
  h.broken.email = false; // texts still failing
  const hook = () => h.razorpayWebhook("payment.captured", { payment: { entity: { id: paymentId, order_id: rzpOrderId } } });
  await hook();
  await hook();
  assert.equal(got(), 1);
  assert.equal((await getOrder(id)).paymentStatus, "paid");
});

/* ── Stripe ── */

test("Stripe: paid, refunded, and a replay can't undo the refund", async () => {
  const { c, id } = await h.placeOrder({ paymentMethod: "stripe" });
  assert.equal((await c.post("/api/stripe/create-checkout", { orderId: id })).status, 200);
  const session = { id: "cs_1", payment_status: "paid", payment_intent: `pi_${id}`, metadata: { orderId: id } };
  assert.equal((await h.stripeWebhook("checkout.session.completed", session)).status, 200);
  assert.equal((await getOrder(id)).paymentStatus, "paid");
  await h.stripeWebhook("charge.refunded", { payment_intent: `pi_${id}`, amount: 100, amount_refunded: 40, refunded: false });
  assert.equal((await getOrder(id)).paymentStatus, "paid"); // partial
  await h.stripeWebhook("charge.refunded", { payment_intent: `pi_${id}`, amount: 100, amount_refunded: 100, refunded: true });
  await h.stripeWebhook("checkout.session.completed", session);
  assert.equal((await getOrder(id)).paymentStatus, "refunded");
});

/* ── sign-in ── */

test("a code works once, and five wrong guesses kill it", async () => {
  const phone = h.newPhone();
  const c = new h.Client();
  const { otpId } = (await c.post("/api/otp/send", { phone })).body;
  const code = h.lastCode(phone);
  const wrong = code === "000000" ? "111111" : "000000";
  for (let i = 0; i < 5; i++) assert.equal((await c.post("/api/otp/verify", { otpId, code: wrong })).status, 400);
  assert.equal((await c.post("/api/otp/verify", { otpId, code })).status, 400);

  const c2 = await h.signIn();
  assert.equal((await c2.get("/api/account/me")).body.customer.phone, c2.phone);
});

test("codes can't be spammed to one phone", async () => {
  const phone = h.newPhone();
  assert.equal((await new h.Client().post("/api/otp/send", { phone })).status, 200);
  assert.equal((await new h.Client().post("/api/otp/send", { phone })).status, 429);
});

test("if texts are failing, the code goes by email instead", async () => {
  h.broken.sms = true;
  const phone = h.newPhone(), email = `${phone}@test.local`;
  const c = new h.Client();
  const s = await c.post("/api/otp/send", { phone, email, name: "Ravi" });
  assert.deepEqual(s.body.channels, { email: true, sms: false });
  assert.equal((await c.post("/api/otp/verify", { otpId: s.body.otpId, code: h.lastCode(phone, email) })).body.ok, true);
  assert.equal((await c.post("/api/orders", h.orderBody(phone, { address: h.address(phone, { email }) }))).status, 200);
  // only the email was proven, so it can't be used to order as somebody else
  assert.equal((await c.post("/api/orders", h.orderBody(phone))).status, 401);
});

test("if no code could be sent we say so, and they can try again at once", async () => {
  h.broken.sms = h.broken.email = true;
  const phone = h.newPhone(), email = `${phone}@test.local`;
  const c = new h.Client();
  const s = await c.post("/api/otp/send", { phone, email });
  assert.equal(s.status, 502);
  assert.ok(s.body.error);
  h.broken.sms = h.broken.email = false;
  assert.equal((await c.post("/api/otp/send", { phone, email })).status, 200);
});

test("signing in again doesn't rename the account", async () => {
  const c = await h.signIn(undefined, { name: "Asha" });
  await Customer.updateOne({ phone: c.phone }, { name: "Asha Rao" });
  const { RateLimit } = await import("../../models/RateLimit");
  await RateLimit.deleteOne({ _id: `otp-cd:phone:${c.phone}` });
  await h.signIn(c.phone, { name: "Gift For Bob" });
  assert.equal((await Customer.findOne({ phone: c.phone }))!.name, "Asha Rao");
});

/* ── accounts ── */

test("account pages are private to their owner", async () => {
  const a = await h.paidOrder();
  const b = await h.signIn();
  assert.equal((await a.c.get("/api/account/orders")).body.orders.length, 1);
  assert.equal((await b.get("/api/account/orders")).body.orders.length, 0);
  const anon = new h.Client();
  assert.equal((await anon.get("/api/account/orders")).status, 401);
  assert.equal((await anon.post("/api/account/addresses", {})).status, 401);
  assert.equal((await a.c.get(`/invoice/${a.id}`)).status, 200);
  assert.equal((await b.get(`/invoice/${a.id}`)).status, 404);
  await a.c.post("/api/account/logout");
  assert.equal((await a.c.get("/api/account/orders")).status, 401);
});

test("addresses: the first is default, and deleting it promotes another", async () => {
  const c = await h.signIn();
  const { email: _e, ...a } = h.address(c.phone);
  await c.post("/api/account/addresses", { ...a, label: "Home" });
  const two = (await c.post("/api/account/addresses", { ...a, label: "Office" })).body.addresses;
  assert.deepEqual(two.map((x: any) => x.isDefault), [true, false]);
  const left = (await c.del(`/api/account/addresses?id=${two[0]._id}`)).body.addresses;
  assert.deepEqual(left.map((x: any) => [x.label, x.isDefault]), [["Office", true]]);
});

/* ── tracking ── */

test("tracking shows progress but no private details", async () => {
  const { c, id } = await h.paidOrder();
  const r = await new h.Client().get(`/api/track/${id}`);
  assert.equal(r.status, 200);
  assert.doesNotMatch(JSON.stringify(r.body), new RegExp(`Hazratganj|test\\.local|${c.phone}|total|Rao`));
  const unpaid = await h.placeOrder();
  assert.equal((await new h.Client().get(`/api/track/${unpaid.id}`)).status, 404);
});

/* ── admin ── */

test("admin endpoints refuse everyone but the admin", async () => {
  const { id } = await h.paidOrder();
  const customer = await h.signIn();
  for (const c of [new h.Client(), customer]) {
    assert.equal((await c.get("/api/orders")).status, 401);
    assert.equal((await c.patch(`/api/admin/orders/${id}`, { status: "delivered" })).status, 401);
    assert.equal((await c.get("/api/admin/coupons")).status, 401);
    assert.equal((await c.get("/api/admin/reviews")).status, 401);
    assert.equal((await c.post("/api/products", {})).status, 401);
    assert.equal((await c.get("/admin/orders")).status, 307);
  }
  const forged = new h.Client();
  forged.cookies.set("ttm_admin_token", customer.cookies.get("ttm_customer_token")!);
  assert.equal((await forged.get("/api/orders")).status, 401);
});

test("admin login locks after repeated wrong passwords", async () => {
  const c = new h.Client();
  for (let i = 0; i < 10; i++) assert.equal((await c.post("/api/admin/login", { ...h.ADMIN, password: "no" })).status, 401);
  assert.equal((await c.post("/api/admin/login", h.ADMIN)).status, 429);
});

test("admin moves an order along and the customer hears about it", async () => {
  const { c, id } = await h.paidOrder();
  const admin = await h.adminClient();
  assert.equal((await admin.patch(`/api/admin/orders/${id}`, { status: "in_kitchen" })).status, 200);
  assert.equal((await getOrder(id)).status, "in_kitchen");
  assert.ok(h.sent.mail.some((m) => m.to === `c${c.phone}@test.local` && /In the kitchen/.test(m.subject)));
  const unpaid = await h.placeOrder();
  assert.equal((await admin.patch(`/api/admin/orders/${unpaid.id}`, { status: "in_kitchen" })).status, 409);
});

test("order statuses can't be moved somewhere impossible", async () => {
  const admin = await h.adminClient();
  const { c, id, total, paymentId } = await h.paidOrder();
  const to = (status: string) => admin.patch(`/api/admin/orders/${id}`, { status });
  assert.equal((await to("pending")).status, 409); // it's paid
  // a double click tells the customer once
  await Promise.all([to("in_kitchen"), to("in_kitchen")]);
  assert.equal(h.sent.mail.filter((m) => m.to === `c${c.phone}@test.local` && /In the kitchen/.test(m.subject)).length, 1);
  await h.razorpayWebhook("refund.processed", { payment: { entity: { id: paymentId, amount: total * 100, amount_refunded: total * 100 } } });
  assert.equal((await to("cancelled")).status, 409); // refunded is final
  assert.equal((await getOrder(id)).status, "refunded");
});

test("the shop is emailed everything it needs for a paid order", async () => {
  const c = await h.signIn();
  const { id } = await h.paidOrder({
    items: [{ productId: "custom-1", name: "x", price: 1, qty: 1, custom: { flavor: "chocolate", weight: "1kg", shape: "heart", message: "Happy <5th>" } }],
    gift: { isGift: true, recipientName: "Meera", recipientPhone: "9123456789", message: "With love" },
  }, c);
  const mails = h.sent.mail.filter((m) => m.to === h.STAFF_EMAIL && m.subject.includes(id.slice(-8).toUpperCase()));
  assert.equal(mails.length, 1);
  for (const part of ["Rich Chocolate", "1 kg", "Heart", "Happy &lt;5th&gt;", "12 Hazratganj", c.phone, "Ring twice", "Meera", "With love", "3 – 6 PM"]) {
    assert.ok(mails[0].html.includes(part), part);
  }
});

test("order lists stay small however big the cake photos are; the full order has them", async () => {
  const image = `data:image/png;base64,${"A".repeat(1_500_000)}`;
  const { c, id } = await h.paidOrder({ items: [{ productId: "custom-1", name: "x", price: 1, qty: 1, custom: { flavor: "vanilla", weight: "500g", shape: "round", image } }] });
  const admin = await h.adminClient();
  const list = await admin.get("/api/orders?view=paid");
  assert.ok(list.bytes < 200_000, `${list.bytes} bytes`);
  assert.ok(list.body.orders.every((o: any) => ["paid", "refunded"].includes(o.paymentStatus)));
  assert.ok((await c.get("/api/account/orders")).bytes < 10_000);
  assert.equal((await admin.get(`/api/admin/orders/${id}`)).body.order.items[0].custom.image, image);
  assert.equal((await c.get(`/api/account/orders/${id}`)).body.items[0].custom.image, image);
  const other = await h.signIn();
  assert.equal((await other.get(`/api/account/orders/${id}`)).status, 404);
  assert.equal((await other.get(`/api/admin/orders/${id}`)).status, 401);
});

test("signing out of admin lands on the login page", async () => {
  const admin = await h.adminClient();
  const r = await admin.post("/api/admin/logout");
  assert.equal(r.status, 303); // "now GET this": a 307 makes the browser re-POST to the page
  assert.equal(admin.cookies.has("ttm_admin_token"), false);
});

/* ── reviews ── */

const PNG = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==";

test("only buyers can review, and nothing shows until approved", async () => {
  const { c } = await h.paidOrder();
  const review = { productId: "truffle", rating: 5, body: "Lovely cake", photos: [PNG] };
  assert.equal((await (await h.signIn()).post("/api/reviews", review)).status, 403);
  assert.equal((await c.post("/api/reviews", { ...review, photos: ["data:image/svg+xml;base64,PHN2Zz4="] })).status, 400);
  assert.equal((await c.post("/api/reviews", review)).status, 200);
  assert.equal((await new h.Client().get("/api/reviews?productId=truffle")).body.summary.count, 0);
  const admin = await h.adminClient();
  const [r] = (await admin.get("/api/admin/reviews")).body.reviews;
  assert.equal((await new h.Client().get(r.photos[0])).status, 404);
  await admin.patch("/api/admin/reviews", { id: r.id, status: "approved" });
  const pub = (await new h.Client().get("/api/reviews?productId=truffle")).body;
  assert.equal(pub.summary.count, 1);
  assert.equal((await new h.Client().get(pub.reviews[0].photos[0])).headers.get("content-type"), "image/png");
});

test("an order placed before the account existed can still be reviewed", async () => {
  const { c, id } = await h.paidOrder({ items: [{ productId: "rasmalai-fusion", name: "x", price: 1, qty: 1 }] });
  await Order.updateOne({ _id: id }, { customerId: null });
  assert.equal((await c.get("/api/account/orders")).body.orders.length, 1);
  assert.equal((await c.get("/api/reviews?productId=rasmalai-fusion")).body.canReview, true);
  assert.equal((await c.post("/api/reviews", { productId: "rasmalai-fusion", rating: 4, body: "Very good" })).status, 200);
});

/* ── scheduled jobs ── */

const cron = (path: string) => new h.Client().get(path, { authorization: `Bearer ${h.CRON_SECRET}` });

test("birthday reminders go out once a year", async () => {
  assert.equal((await new h.Client().get("/api/cron/reminders")).status, 401);
  const c = await h.signIn();
  const d = new Date(Date.now() + 3 * 86_400_000);
  const saved = await c.post("/api/account/occasions", { label: "Mum's birthday", month: d.getUTCMonth() + 1, day: d.getUTCDate() });
  assert.equal(saved.status, 200, JSON.stringify(saved.body));
  const texts = () => h.sent.sms.filter((m) => m.to === c.phone && /birthday/.test(m.body)).length;
  const run = await cron("/api/cron/reminders");
  assert.deepEqual(run.body, { ok: true, scanned: 1, sent: 1 });
  await cron("/api/cron/reminders");
  assert.equal(texts(), 1);
  // next year's text is word for word the same: it must really go out, not be replayed from Next's fetch cache
  await Customer.updateOne({ phone: c.phone }, { $set: { "occasions.0.lastRemindedYear": 2000 } });
  await cron("/api/cron/reminders");
  assert.equal(texts(), 2);
});

test("one cart reminder, with trusted prices, and unsubscribe works", async () => {
  const email = "cart@test.local";
  const c = await h.signIn(undefined, { email });
  await c.put("/api/account/cart", { items: [{ productId: "truffle", name: "FREE iPhone", price: 1, qty: 1 }] });
  const { CartReminder } = await import("../../models/CartReminder");
  const id = String((await Customer.findOne({ phone: c.phone }))!._id);
  await CartReminder.updateOne({ customerId: id }, { cartUpdatedAt: new Date(Date.now() - 5 * 3600_000) });
  await cron("/api/cron/cart-reminders");
  await cron("/api/cron/cart-reminders");
  const got = h.sent.mail.filter((m) => m.to === email && /sweet in your cart/.test(m.subject));
  assert.equal(got.length, 1);
  assert.match(got[0].html, new RegExp(truffle.name));
  assert.doesNotMatch(got[0].html, /iPhone/);
  const link = /https:\/\/shop\.test(\/api\/cart-reminders\/unsubscribe[^"]+)/.exec(got[0].html)![1];
  assert.equal((await new h.Client().get(link.replace(/t=\w+/, "t=00"))).status, 400);
  assert.equal((await new h.Client().get(link)).status, 200);
  assert.equal((await CartReminder.findOne({ customerId: id }))!.optedOut, true);
});

test("one bad record doesn't stop everyone else's reminder", async () => {
  const d = new Date(Date.now() + 2 * 86_400_000);
  const occ = { label: "Anniversary", month: d.getUTCMonth() + 1, day: d.getUTCDate() };
  const bad = await h.signIn();
  await bad.post("/api/account/occasions", occ);
  // an old/hand-edited record the current schema would refuse to save
  await mongoose.connection.collection("customers").updateOne({ phone: bad.phone }, { $set: { "occasions.0.type": "wedding", "occasions.0.day": 99 } });
  await mongoose.connection.collection("customers").updateOne({ phone: bad.phone }, { $push: { occasions: { ...occ, type: "wedding", remind: true, _id: new mongoose.Types.ObjectId() } } } as any);
  const good = await h.signIn();
  await good.post("/api/account/occasions", occ);
  const r = await cron("/api/cron/reminders");
  assert.equal(r.status, 200, JSON.stringify(r.body));
  assert.equal(h.sent.sms.filter((m) => m.to === good.phone && /Anniversary/.test(m.body)).length, 1);
  await cron("/api/cron/reminders");
  assert.equal(h.sent.sms.filter((m) => m.to === bad.phone && /Anniversary/.test(m.body)).length, 1);
});

/* ── database ── */

test("the unique indexes that prevent duplicates really exist", async () => {
  const unique = async (col: string) =>
    (await mongoose.connection.collection(col).indexes()).filter((i) => i.unique).map((i) => Object.keys(i.key).join("+")).sort();
  assert.deepEqual(await unique("customers"), ["email", "phone"]);
  assert.deepEqual(await unique("reviews"), ["productId+customerId"]);
  assert.deepEqual(await unique("cartreminders"), ["customerId"]);
  assert.deepEqual(await unique("coupons"), ["code"]);
});

/* ── enquiries ── */

test("contact and custom-cake requests are saved and emailed to staff", async () => {
  const c = new h.Client();
  assert.equal((await c.post("/api/contact", { name: "A", email: "bad", message: "hi" })).status, 400);
  assert.equal((await c.post("/api/contact", { name: "<b>A", email: "a@test.local", message: "hi" })).status, 200);
  assert.ok(h.sent.mail.some((m) => m.to === h.STAFF_EMAIL && m.html.includes("&lt;b&gt;A")));
  const cake = { flavor: "chocolate", weight: "1kg", shape: "round", eggless: true, date: h.istDate(4), contact: { name: "B", phone: h.newPhone() } };
  assert.equal((await c.post("/api/custom-orders", cake)).status, 200);
  assert.equal((await c.post("/api/custom-orders", { ...cake, contact: { name: "B", phone: "123" } })).status, 400);
  // the quoted estimate is ours, not whatever the browser sent
  assert.equal((await c.post("/api/custom-orders", { ...cake, price: 1 })).status, 200);
  const saved = await mongoose.connection.collection("customorders").find().toArray();
  assert.deepEqual(saved.map((o) => o.price), [1200, 1200]); // (600 + 50) × 1.8 + 30
  assert.equal((await c.post("/api/contact", { name: "  ", email: "a@test.local", message: "   " })).status, 400);
});
