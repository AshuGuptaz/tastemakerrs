import { test } from "node:test";
import assert from "node:assert/strict";
import { normalizePhone } from "../lib/phone";

test("autofilled and pasted numbers reduce to the 10-digit mobile", () => {
  for (const raw of ["9876543210", "+91 98765 43210", "919876543210", "09876543210", "98765-43210"]) {
    assert.equal(normalizePhone(raw), "9876543210", raw);
  }
});

test("a number still being typed is left alone, even if it starts with 91", () => {
  assert.equal(normalizePhone("91987"), "91987");
  assert.equal(normalizePhone(""), "");
});
