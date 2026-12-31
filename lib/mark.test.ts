import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

import { MARK_BARS } from "./mark.ts";

test("the mark follows the brand recipe: 5 to 9 bars inside a 20x20 grid", () => {
  assert.ok(MARK_BARS.length >= 5 && MARK_BARS.length <= 9);
  for (const { x, w, h } of MARK_BARS) {
    assert.ok(x >= 0 && x + w <= 20);
    assert.ok(h > 0 && h <= 20);
  }
});

test("the bars trace a T: only the middle reaches the bottom", () => {
  const full = MARK_BARS.filter((bar) => bar.h === 20);
  assert.equal(full.length, 1);
  assert.equal(full[0].x + full[0].w / 2, 10);
});

test("the favicon draws the same bars", () => {
  const svg = readFileSync(new URL("../app/icon.svg", import.meta.url), "utf8");
  const drawn = [...svg.matchAll(/<rect x="([\d.]+)" width="([\d.]+)" height="([\d.]+)"\/>/g)].map(
    ([, x, w, h]) => ({ x: Number(x), w: Number(w), h: Number(h) }),
  );
  assert.deepEqual(drawn, MARK_BARS.map(({ x, w, h }) => ({ x, w, h })));
});
