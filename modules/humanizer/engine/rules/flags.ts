import {
  CHAT_LEFTOVER, CONTRAST_SETUP, TRIAD, TRIADS_BEFORE_FLAGGING, UNNAMED_SOURCE, VAGUE_CLAIM,
} from "../lexicon/flags.ts";
import type { Lock } from "../protect.ts";
import type { Flag, Range, Sentence } from "../types.ts";
import { isLocked } from "./shared.ts";

/** Problems only the writer can fix, because the fix needs a fact or a decision. */
export function findFlags(text: string, sentences: Sentence[], locks: Lock[]): Flag[] {
  const flags: Flag[] = [];
  const quotes = locks.filter(({ kind }) => kind === "quote" || kind === "code" || kind === "link");

  const add = (sentence: Sentence, at: number, length: number, label: string, advice: string) => {
    const range: Range = { start: sentence.range.start + at, end: sentence.range.start + at + length };
    if (isLocked(range, quotes)) return;
    flags.push({
      range,
      sentence: sentence.number,
      label,
      quote: text.slice(range.start, range.end),
      advice,
    });
  };

  const triads: { sentence: Sentence; at: number; length: number }[] = [];

  sentences.forEach((sentence, index) => {
    const plain = sentence.text.replaceAll("’", "'");
    for (const match of plain.matchAll(VAGUE_CLAIM)) {
      add(sentence, match.index, match[0].length, "Vague claim", "Say what it does, or cut it.");
    }

    const cited = locks.some(
      ({ kind, range }) =>
        kind === "citation" && range.start >= sentence.range.start && range.end <= sentence.range.end,
    );
    if (!cited) {
      for (const match of plain.matchAll(UNNAMED_SOURCE)) {
        add(sentence, match.index, match[0].length, "Unnamed source", "Name who said it, or link to it.");
      }
    }

    for (const match of plain.matchAll(CHAT_LEFTOVER)) {
      add(sentence, match.index, match[0].length, "Chat leftover", "Cut it unless you mean it.");
    }

    // The set-up can run into the next sentence, so read both but report it here.
    const next = sentences[index + 1];
    const pair = next?.block === sentence.block ? `${plain} ${next.text.replaceAll("’", "'")}` : plain;
    for (const match of pair.matchAll(CONTRAST_SETUP)) {
      if (match.index >= plain.length) continue;
      const length = Math.min(match[0].length, plain.length - match.index);
      add(sentence, match.index, length, "Contrast set-up", "Drop what it is not. Say what it is.");
    }

    for (const match of sentence.text.matchAll(TRIAD)) {
      triads.push({ sentence, at: match.index, length: match[0].length });
    }
  });

  if (triads.length >= TRIADS_BEFORE_FLAGGING) {
    for (const { sentence, at, length } of triads) {
      add(sentence, at, length, "List of three", "Keep the ones that matter.");
    }
  }
  return flags.sort((a, b) => a.range.start - b.range.start);
}
