import { NEGATIONS, QUALIFIERS, SAME_MEANING } from "./lexicon/facts.ts";
import type { Lock } from "./protect.ts";

function normalise(text: string): string {
  return SAME_MEANING.reduce((result, [from, to]) => result.replace(from, to), text);
}

/** Every number, negation and qualifier, in a form that can be compared. */
function signals(text: string): string {
  const plain = normalise(text);
  return [/\d+(?:[.,:]\d+)*/g, NEGATIONS, QUALIFIERS]
    .map((pattern) => (plain.match(pattern) ?? []).map((word) => word.toLowerCase()).sort().join(" "))
    .join("|");
}

function count(text: string, item: string): number {
  let total = 0;
  for (let at = text.indexOf(item); at !== -1; at = text.indexOf(item, at + item.length)) {
    const before = text.charAt(at - 1);
    const after = text.charAt(at + item.length);
    const joined =
      (/\w$/.test(item) && /[\p{L}\p{N}]/u.test(after)) ||
      (/^\w/.test(item) && /[\p{L}\p{N}]/u.test(before));
    if (!joined) total += 1;
  }
  return total;
}

/** True when `after` says nothing the original did not, and drops none of its facts. */
export function sameFacts(before: string, after: string, locks: Lock[]): boolean {
  if (signals(before) !== signals(after)) return false;
  return [...new Set(locks.map((lock) => lock.text))].every(
    (item) => count(before, item) === count(after, item),
  );
}
