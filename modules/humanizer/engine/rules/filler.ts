import {
  BASIS, EMPTY_OPENERS, EMPTY_WRAP_UPS, STIFF_OPENERS, TESTAMENT, UNCOUNTABLE, WORDY,
} from "../lexicon/filler.ts";
import type { Candidate } from "../types.ts";
import { matchCase, nextWordAsOpener, type Rule } from "./shared.ts";

export const filler: Rule = ({ text, sentences, preset }) => {
  const candidates: Candidate[] = [];

  for (const { range, text: sentence } of sentences) {
    const plain = sentence.replaceAll("’", "'");

    const empty = [...EMPTY_OPENERS, ...(preset.formal ? [] : EMPTY_WRAP_UPS)]
      .map((pattern) => plain.match(pattern)?.[0])
      .find((match) => match !== undefined);
    if (empty !== undefined) {
      const next = nextWordAsOpener(text, range.start + empty.length);
      if (next !== null && next.end < range.end) {
        candidates.push({
          family: "filler",
          range: { start: range.start, end: next.end },
          replacements: [next.word],
          reason: `“${empty.trim().replace(/,$/, "")}” adds nothing`,
          confidence: 0.95,
        });
      }
    }

    if (!preset.formal) {
      for (const { pattern, replacements } of STIFF_OPENERS) {
        const opener = plain.match(pattern)?.[0];
        if (opener === undefined) continue;
        candidates.push({
          family: "filler",
          range: { start: range.start, end: range.start + opener.length },
          replacements,
          reason: `“${opener.trim().replace(/,$/, "")}” sounds stiff`,
          confidence: 0.85,
        });
      }
    }

    for (const { pattern, replacement } of WORDY) {
      for (const match of sentence.matchAll(pattern)) {
        const start = range.start + match.index;
        const end = start + match[0].length;
        if (replacement === "many" && UNCOUNTABLE.test(text.slice(end, range.end))) continue;
        const words =
          replacement === "$testament"
            ? TESTAMENT[match[1].toLowerCase()]
            : replacement === "$1"
              ? BASIS[match[1].toLowerCase()]
              : replacement;
        candidates.push({
          family: "filler",
          range: { start, end },
          replacements: [matchCase(match[0], words)],
          reason: `Shorter than “${match[0].toLowerCase()}”`,
          confidence: 0.9,
        });
      }
    }
  }
  return candidates;
};
