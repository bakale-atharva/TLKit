import { FACT_PATTERNS, type LockKind } from "./lexicon/facts.ts";
import type { Range, Sentence, Term } from "./types.ts";

export type Lock = { kind: LockKind; range: Range; text: string };

const NAME_TAGS = ["Person", "Place", "Organization", "ProperNoun", "Acronym"];

function isName(term: Term, first: boolean): boolean {
  if (/^I(?:['’]\w+)?$/.test(term.text)) return false;
  // Mixed shapes such as iPhone, OpenAI, v2 or NASA.
  if (/\p{Ll}\p{Lu}|\p{Lu}{2}|\p{L}\d|\d\p{L}/u.test(term.text)) return true;
  if (!/^\p{Lu}/u.test(term.text)) return false;
  return !first || NAME_TAGS.some((tag) => term.tags.has(tag));
}

/** Facts and non-prose that every edit must carry through unchanged. Sorted, never overlapping. */
export function findLocks(text: string, sentences: Sentence[]): Lock[] {
  const found: Lock[] = [];
  for (const { kind, pattern } of FACT_PATTERNS) {
    for (const match of text.matchAll(pattern)) {
      const lead = match[0].length - match[0].trimStart().length;
      const range = { start: match.index + lead, end: match.index + match[0].length };
      found.push({ kind, range, text: text.slice(range.start, range.end) });
    }
  }
  for (const { terms } of sentences) {
    terms.forEach((term, i) => {
      if (isName(term, i === 0)) found.push({ kind: "name", range: term.range, text: term.text });
    });
  }

  // Where two overlap, the earlier and longer one covers the other.
  found.sort((a, b) => a.range.start - b.range.start || b.range.end - a.range.end);
  const locks: Lock[] = [];
  for (const lock of found) {
    const last = locks.at(-1);
    if (last === undefined || lock.range.start >= last.range.end) {
      locks.push(lock);
    } else if (lock.range.end > last.range.end) {
      last.range = { start: last.range.start, end: lock.range.end };
      last.text = text.slice(last.range.start, last.range.end);
    }
  }
  return locks;
}
