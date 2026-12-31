import { CONTRACTED, NEGATIVE_CONTRACTIONS, PRONOUN_CONTRACTIONS } from "./lexicon/contractions.ts";
import type { Range, Sentence } from "./types.ts";

export type Contraction = { range: Range; replacement: string };

/** Every place in a sentence where a contraction would read naturally. */
export function findContractions({ terms, text, range }: Sentence): Contraction[] {
  const found: Contraction[] = [];
  const gap = (from: number, to: number) => text.slice(from - range.start, to - range.start);

  for (let i = 0; i < terms.length; i++) {
    const first = terms[i];
    if (first.lower === "cannot") {
      found.push({ range: first.range, replacement: first.text[0] === "C" ? "Can't" : "can't" });
      continue;
    }

    const second = terms[i + 1];
    const third = terms[i + 2];
    // Something must follow: "I know what it is" cannot end in "it's".
    if (second === undefined || third === undefined) continue;
    if (gap(first.range.end, second.range.start) !== " ") continue;
    if (!/^\s+$/.test(gap(second.range.end, third.range.start))) continue;
    if (second.text !== second.lower) continue;

    const pair = { start: first.range.start, end: second.range.end };

    if (second.lower === "not") {
      // "do not just ..." belongs to the contrast rule.
      if (["only", "just", "merely", "simply"].includes(third.lower)) continue;
      const negative = NEGATIVE_CONTRACTIONS[first.lower];
      if (negative !== undefined) {
        const replacement = first.text === first.lower ? negative : capitalise(negative);
        found.push({ range: pair, replacement });
        i += 1;
      }
      continue;
    }

    const ending = PRONOUN_CONTRACTIONS[first.lower]?.[second.lower];
    if (ending === undefined) continue;
    // "it is not" becomes "it isn't", handled when the loop reaches "is not".
    if (third.lower === "not") continue;
    // "have" only contracts as a helper: "we've finished", never "we've a dog".
    if (second.lower === "have" && !(third.tags.has("PastTense") || third.tags.has("Participle"))) {
      continue;
    }
    found.push({ range: pair, replacement: first.text + ending });
    i += 1;
  }
  return found;
}

export function countContracted({ terms }: Sentence): number {
  return terms.filter((term) => CONTRACTED.test(term.lower)).length;
}

export function capitalise(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}
