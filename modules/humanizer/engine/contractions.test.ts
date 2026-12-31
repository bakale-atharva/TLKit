import assert from "node:assert/strict";
import { test } from "node:test";

import { countContracted, findContractions } from "./contractions.ts";
import { readSentences } from "./segment.ts";

const find = (text: string) =>
  readSentences(text).flatMap(findContractions).map(({ range, replacement }) => [
    text.slice(range.start, range.end),
    replacement,
  ]);

test("finds negatives, pronouns and perfect tenses", () => {
  assert.deepEqual(find("They do not agree, and it is late."), [
    ["do not", "don't"],
    ["it is", "it's"],
  ]);
  assert.deepEqual(find("We cannot stay."), [["cannot", "can't"]]);
  assert.deepEqual(find("We have finished."), [["We have", "We've"]]);
});

test("keeps the first letter's case", () => {
  assert.deepEqual(find("It is late. Do not go."), [
    ["It is", "It's"],
    ["Do not", "Don't"],
  ]);
});

test("leaves places where a contraction would be wrong", () => {
  for (const text of [
    "I know what it is.",
    "Yes, we are, thank you.",
    "We have a dog.",
    "They have to leave.",
    "I think that is, in short, wrong.",
    "It IS late.",
    "Why is it not here?",
  ]) {
    assert.deepEqual(find(text), [], text);
  }
});

test("'not only' and 'not just' keep their 'not' free for the contrast rule", () => {
  assert.deepEqual(find("They do not just read."), []);
});

test("counts what is already contracted, but not possessives", () => {
  const count = (text: string) =>
    readSentences(text).reduce((sum, sentence) => sum + countContracted(sentence), 0);
  assert.equal(count("I don't think it's the team's fault. We’re fine."), 3);
  assert.equal(count("The dog's bowl is here."), 0);
});
