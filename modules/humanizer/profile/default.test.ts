import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

import { OPENERS, PLAIN_WORDS } from "../engine/lexicon/voice-words.ts";
import { DEFAULT_VOICE } from "./default.ts";

test("the public default voice holds only totals and words from the fixed lists", () => {
  assert.deepEqual(Object.keys(DEFAULT_VOICE).sort(), [
    "contractionRate", "dashRate", "openers", "plainWords", "sentenceLength", "sentences",
    "version", "words",
  ]);
  const allowed = new Set<string>([...OPENERS, ...PLAIN_WORDS]);
  for (const table of [DEFAULT_VOICE.openers, DEFAULT_VOICE.plainWords]) {
    for (const [key, value] of Object.entries(table)) {
      assert.ok(allowed.has(key), key);
      assert.equal(typeof value, "number");
    }
  }
  // No text values anywhere in the file.
  const raw = readFileSync(new URL("./default.json", import.meta.url), "utf8");
  assert.doesNotMatch(raw, /:\s*"/);
});
