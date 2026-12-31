import assert from "node:assert/strict";
import { test } from "node:test";

import { type KeyPress, readShortcut } from "./shortcuts.ts";

const press = (key: string, more: Partial<KeyPress> = {}): KeyPress => ({
  key,
  mod: false,
  alt: false,
  typing: false,
  singleKeys: true,
  afterG: false,
  ...more,
});

test("Cmd+K opens commands, even while typing or with single keys off", () => {
  assert.deepEqual(readShortcut(press("k", { mod: true })), { type: "commands" });
  assert.deepEqual(readShortcut(press("K", { mod: true })), { type: "commands" });
  assert.deepEqual(readShortcut(press("k", { mod: true, typing: true, singleKeys: false })), {
    type: "commands",
  });
});

test("single keys move, open help and start a G sequence", () => {
  assert.deepEqual(readShortcut(press("j")), { type: "move", step: 1 });
  assert.deepEqual(readShortcut(press("k")), { type: "move", step: -1 });
  assert.deepEqual(readShortcut(press("?")), { type: "help" });
  assert.deepEqual(readShortcut(press("g")), { type: "prefix" });
});

test("G then H goes home, G then a number opens that tool", () => {
  assert.deepEqual(readShortcut(press("h", { afterG: true })), { type: "home" });
  assert.deepEqual(readShortcut(press("1", { afterG: true })), { type: "tool", index: 0 });
  assert.equal(readShortcut(press("0", { afterG: true })), null);
  assert.equal(readShortcut(press("j", { afterG: true })), null);
});

test("H and numbers do nothing without G first", () => {
  assert.equal(readShortcut(press("h")), null);
  assert.equal(readShortcut(press("1")), null);
});

test("single keys are ignored while typing, when turned off, or with a modifier held", () => {
  for (const key of ["j", "k", "?", "g"]) {
    assert.equal(readShortcut(press(key, { typing: true })), null);
    assert.equal(readShortcut(press(key, { singleKeys: false })), null);
    assert.equal(readShortcut(press(key, { alt: true })), null);
  }
  assert.equal(readShortcut(press("j", { mod: true })), null);
  assert.equal(readShortcut(press("k", { mod: true, alt: true })), null);
});
