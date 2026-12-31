import assert from "node:assert/strict";
import { test } from "node:test";

import { findBlocks, readSentences, splitSentences } from "./segment.ts";

const split = (text: string) =>
  splitSentences(text, { start: 0, end: text.length }).map(({ start, end }) => text.slice(start, end));

const blocks = (text: string) =>
  findBlocks(text).map(({ kind, range }) => [kind, text.slice(range.start, range.end)]);

test("splits plain sentences", () => {
  assert.deepEqual(split("It works. Does it? Yes! Good."), ["It works.", "Does it?", "Yes!", "Good."]);
});

test("abbreviations, initials and decimals do not end a sentence", () => {
  assert.deepEqual(split("Dr. Smith met J. K. Rowling. They paid 3.5 euros, e.g. for tea."), [
    "Dr. Smith met J. K. Rowling.",
    "They paid 3.5 euros, e.g. for tea.",
  ]);
  assert.deepEqual(split("See No. 5 on p. 12. No. That is wrong."), [
    "See No. 5 on p. 12.",
    "No.",
    "That is wrong.",
  ]);
  assert.deepEqual(split("We met at 3 p.m. It rained at 5 p.m. in Pune."), [
    "We met at 3 p.m.",
    "It rained at 5 p.m. in Pune.",
  ]);
});

test("a quote inside a sentence does not end it, and closing quotes stay attached", () => {
  assert.deepEqual(split('"Is it done?" she asked. "Yes." He left.'), [
    '"Is it done?" she asked.',
    '"Yes."',
    "He left.",
  ]);
});

test("text without a final full stop is still a sentence", () => {
  assert.deepEqual(split("One thing. And another"), ["One thing.", "And another"]);
});

test("finds paragraphs and list items, and skips headings, code, tables and quotes", () => {
  const text = [
    "# Title",
    "",
    "First paragraph.",
    "",
    "- one item",
    "2. another item",
    "",
    "> a quote",
    "",
    "```js",
    "const a = 1;",
    "",
    "leverage()",
    "```",
    "",
    "| a | b |",
    "|---|---|",
    "| 1 | 2 |",
    "",
    "Setext title",
    "===",
    "",
    "---",
    "",
    "Last one.",
  ].join("\n");
  assert.deepEqual(blocks(text), [
    ["paragraph", "First paragraph."],
    ["list", "one item"],
    ["list", "another item"],
    ["paragraph", "Last one."],
  ]);
});

test("skips front matter only at the top, and an unclosed code fence to the end", () => {
  assert.deepEqual(blocks("---\ntitle: Leverage\n---\nHello there."), [["paragraph", "Hello there."]]);
  assert.deepEqual(blocks("Hello.\n\n```\nnot prose."), [["paragraph", "Hello."]]);
});

test("rejoins hard-wrapped lines but keeps separate lines apart", () => {
  assert.deepEqual(blocks("This sentence was wrapped\nby an editor."), [
    ["paragraph", "This sentence was wrapped\nby an editor."],
  ]);
  assert.deepEqual(blocks("Hi Sam,\nThanks for the notes."), [
    ["paragraph", "Hi Sam,"],
    ["paragraph", "Thanks for the notes."],
  ]);
});

test("Windows line endings do not leak into blocks", () => {
  assert.deepEqual(blocks("One.\r\n\r\nTwo."), [
    ["paragraph", "One."],
    ["paragraph", "Two."],
  ]);
});

test("term positions point at the exact words, across contractions and symbols", () => {
  const text = "Hi.\n\nIt's “really” good — we can't lose 3-4 e-mails.";
  for (const sentence of readSentences(text)) {
    assert.equal(text.slice(sentence.range.start, sentence.range.end), sentence.text);
    for (const term of sentence.terms) {
      assert.equal(text.slice(term.range.start, term.range.end), term.text);
    }
  }
  const [, second] = readSentences(text);
  assert.equal(second.number, 2);
  assert.equal(second.words, 8);
});
