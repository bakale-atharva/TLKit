import assert from "node:assert/strict";
import { test } from "node:test";

import { OPENERS, PLAIN_WORDS } from "../engine/lexicon/voice-words.ts";
import { learnVoice, leanOn, MIN_SAMPLE_WORDS } from "./learn.ts";

test("measures sentence length, contractions and dashes", () => {
  const voice = learnVoice("I don't know. It is a very long day today. We can't stay — sorry.");
  assert.equal(voice.sentences, 3);
  assert.equal(voice.words, 3 + 7 + 4);
  assert.equal(voice.sentenceLength.mean, 4.67);
  assert.equal(voice.sentenceLength.sd, 1.7);
  assert.equal(voice.contractionRate, 0.667);
  assert.equal(voice.dashRate, 0.333);
});

test("hyphens and number ranges are not dashes", () => {
  assert.equal(learnVoice("A well-known fact from 1990–2000 - no, wait.").dashRate, 1);
  assert.equal(learnVoice("A well-known fact from 1990–2000.").dashRate, 0);
});

test("counts openers and plain words from the fixed lists only", () => {
  const voice = learnVoice("So we use it. But Priya helps Acme build rockets. So it is.");
  assert.deepEqual(voice.openers, { so: 0.667, but: 0.333 });
  assert.deepEqual(Object.keys(voice.plainWords).sort(), ["build", "help", "use"]);
});

test("a profile never contains text from the sample", () => {
  const voice = learnVoice(
    "Priya Sharma emailed secret-project-x to priya@acme.test. So we use Falcon9 for Acme. Damn.",
  );
  const allowed = new Set<string>([...OPENERS, ...PLAIN_WORDS]);
  for (const key of [...Object.keys(voice.openers), ...Object.keys(voice.plainWords)]) {
    assert.ok(allowed.has(key), key);
  }
  assert.doesNotMatch(JSON.stringify(voice), /priya|acme|secret|falcon|damn/i);
});

test("an empty sample gives zeros, not NaN", () => {
  const voice = learnVoice("  \n ");
  assert.equal(voice.words, 0);
  assert.deepEqual(voice.sentenceLength, { mean: 0, sd: 0 });
  assert.equal(voice.contractionRate, 0);
});

test("a short sample leans on the fallback in proportion to its size", () => {
  const fallback = { ...learnVoice("We go. We go."), sentenceLength: { mean: 20, sd: 4 } };
  const own = { ...fallback, words: MIN_SAMPLE_WORDS / 2, sentenceLength: { mean: 10, sd: 2 } };
  assert.deepEqual(leanOn(own, fallback).sentenceLength, { mean: 15, sd: 3 });
  assert.deepEqual(leanOn({ ...own, words: 0 }, fallback).sentenceLength, { mean: 20, sd: 4 });
  const enough = { ...own, words: MIN_SAMPLE_WORDS };
  assert.deepEqual(leanOn(enough, fallback), enough);
});
