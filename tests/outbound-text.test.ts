import { test } from "node:test";
import assert from "node:assert/strict";
import { stripLinks } from "../lib/safe-text";
import { trustedCartLines } from "../lib/cart-reminder";
import { PRODUCTS } from "../lib/products";

test("stripLinks removes URLs and bare domains but keeps names", () => {
  for (const bad of ["http://evil.example/x", "www.evil.com", "pay at evil-bank.in/login", "a.b.xyz"]) {
    assert.doesNotMatch(stripLinks(bad), /evil|\.xyz/);
  }
  for (const ok of ["Mr. Sharma", "Mum's 50th", "St.Mary", "प्रिया"]) assert.equal(stripLinks(ok), ok);
});

test("cart reminder lines never carry client-written names or catalog prices", () => {
  const p = PRODUCTS[0];
  const [a, b] = trustedCartLines([
    { productId: p.id, name: "Visit evil.com", price: 1, qty: 2 },
    { productId: "nope", name: "Your account is locked", price: 5, qty: 1 },
  ]);
  assert.equal(a.name, p.name);
  assert.equal(a.price, p.price);
  assert.equal(b.name, "Custom cake");
});
