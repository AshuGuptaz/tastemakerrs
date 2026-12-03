import { test } from "node:test";
import assert from "node:assert/strict";
import { redactPath } from "../lib/analytics-redact";

test("analytics never sees order ids or secret query params", () => {
  const id = "65abf25df76314114cf8155e";
  assert.equal(redactPath(`/track/${id}`), "/track/:id");
  assert.equal(redactPath(`/invoice/${id}`), "/invoice/:id");
  assert.equal(redactPath("/order-success", `id=${id}&session=cs_live_x`), "/order-success");
  assert.equal(redactPath("/api/cart-reminders/unsubscribe", "c=1&t=abc"), "/api/cart-reminders/unsubscribe");
  assert.equal(redactPath("/menu", "utm_source=ig&q=cake"), "/menu?utm_source=ig");
});
