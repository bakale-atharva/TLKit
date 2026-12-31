import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { test } from "node:test";

import { findModule, moduleHref, MODULES } from "./registry.ts";

test("slugs and codes are unique and well formed", () => {
  assert.equal(new Set(MODULES.map((m) => m.slug)).size, MODULES.length);
  assert.equal(new Set(MODULES.map((m) => m.code)).size, MODULES.length);
  for (const { slug, code, name, description } of MODULES) {
    assert.match(slug, /^[a-z][a-z0-9-]*$/);
    assert.match(code, /^[A-Z]{3}$/);
    assert.ok(name.length > 0 && description.length > 0);
  }
});

test("every module has its own page", () => {
  for (const entry of MODULES) {
    const page = new URL(`../app${moduleHref(entry)}/page.tsx`, import.meta.url);
    assert.ok(existsSync(page), `${entry.slug} has no page`);
  }
});

test("finds a module by its address", () => {
  assert.equal(findModule("/tools/humanizer")?.code, "HUM");
});

test("addresses that only resemble a module find nothing", () => {
  assert.equal(findModule("/"), undefined);
  assert.equal(findModule("/tools"), undefined);
  assert.equal(findModule("/tools/humanizer-2"), undefined);
});
