import assert from "node:assert/strict";
import { test } from "node:test";

import { cleanMessage, typedText } from "./typed-messages.ts";

const typed = (message: unknown, more: object = {}) =>
  JSON.stringify({ type: "user", promptSource: "sdk", message: { content: message }, ...more });

test("reads typed messages in both shapes", () => {
  assert.equal(typedText(typed("make it faster")), "make it faster");
  assert.equal(
    typedText(typed([{ type: "image" }, { type: "text", text: "like this" }])),
    "like this",
  );
});

test("ignores everything a person did not type", () => {
  assert.equal(typedText(typed("x", { isMeta: true })), null);
  assert.equal(typedText(typed("x", { isSidechain: true })), null);
  assert.equal(typedText(typed("x", { isCompactSummary: true })), null);
  assert.equal(typedText(typed("x", { mayNotBeTyped: true })), null);
  assert.equal(typedText(typed("x", { toolUseResult: {} })), null);
  assert.equal(typedText(typed("x", { promptSource: "system" })), null);
  assert.equal(typedText(typed("x", { origin: { kind: "task-notification" } })), null);
  assert.equal(typedText(typed([{ type: "tool_result", content: "x" }])), null);
  assert.equal(typedText(JSON.stringify({ type: "assistant", message: { content: "x" } })), null);
  assert.equal(typedText("not json"), null);
});

test("keeps ordinary prose", () => {
  assert.equal(cleanMessage("Merge the PR and don't stop."), "Merge the PR and don't stop.");
});

test("drops system tags, pasted blocks and code from a message", () => {
  assert.equal(
    cleanMessage('Fix this <pasted_content id="1">secret stuff</pasted_content> please'),
    "Fix this please",
  );
  assert.equal(cleanMessage("Look:\n```\nconst a = 1\n```\nIs it ok?"), "Look:\nIs it ok?");
  assert.equal(cleanMessage("<system-reminder>long text</system-reminder>"), null);
});

test("drops whole messages that hold secrets, links, emails, commands or attachments", () => {
  for (const text of [
    "my key is sk_live_abcdefghijklmnop1234",
    "see https://example.com/page",
    "write to someone@example.com",
    "/clear",
    "Attached: file.png",
    "open /Users/me/thing.txt now",
    "",
  ]) {
    assert.equal(cleanMessage(text), null, text);
  }
});

test("drops messages over 150 words", () => {
  assert.equal(cleanMessage("word ".repeat(151)), null);
  assert.notEqual(cleanMessage("word ".repeat(150)), null);
});
