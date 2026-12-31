import assert from "node:assert/strict";
import { test } from "node:test";

import { padCount } from "./format.ts";

test("pads single digits to two places", () => {
  assert.equal(padCount(0), "00");
  assert.equal(padCount(4), "04");
});

test("leaves longer counts alone", () => {
  assert.equal(padCount(12), "12");
  assert.equal(padCount(128), "128");
});
