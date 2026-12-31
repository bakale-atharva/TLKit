import {
  CASUAL, PLAIN_VERBS, SHOWY_VERBS, SHOWY_WORDS, TERMS_OF_ART, type VerbForms,
} from "../lexicon/vocabulary.ts";
import type { Candidate, Range, Term } from "../types.ts";
import { matchCase, type Rule } from "./shared.ts";

const HELPERS = new Set([
  "have", "has", "had", "having", "been", "be", "being", "is", "are", "was", "were", "get", "gets", "got",
]);

/** Every form of every showy verb, pointing at its verb and which form it is. */
const VERB_INDEX = new Map(
  SHOWY_VERBS.flatMap((verb) => verb.forms.map((form, slot) => [form, { verb, slot }] as const)),
);

/** Past and participle look alike in the showy verb, so the words before decide: "has shown", "showed". */
function formFor(forms: VerbForms, slot: number, before: Term[]): string {
  if (slot < 3) return forms[slot];
  const helped = before.slice(-3).some(({ lower }) => HELPERS.has(lower) || /'(?:ve|s|re)$/.test(lower));
  return helped ? forms[4] : forms[3];
}

function isUsedAsVerb(
  term: Term,
  slot: number,
  before: Term | undefined,
  after: Term | undefined,
  twoBefore: Term | undefined,
) {
  if (before?.lower === "to" || before?.lower === "who" || before?.tags.has("Modal")) return true;
  const isRelativeClause =
    (before?.lower === "that" || before?.lower === "which") && twoBefore?.tags.has("Noun");
  if (
    !isRelativeClause &&
    ["Determiner", "Possessive", "Adjective", "Preposition"].some((tag) => before?.tags.has(tag))
  ) {
    return slot === 2 && before?.tags.has("Preposition") === true;
  }
  // The tagger reads "fosters" in "the company fosters growth" as a noun; what follows settles it.
  const takesObject =
    after !== undefined &&
    !after.tags.has("Preposition") &&
    !after.tags.has("Conjunction") &&
    !after.tags.has("Copula") &&
    !after.tags.has("Auxiliary");
  return takesObject && (term.tags.has("Verb") || slot === 1 || slot === 3);
}

export const vocabulary: Rule = ({ text, sentences, preset }) => {
  const candidates: Candidate[] = [];
  const allowed = (word: string) => !preset.formal || !CASUAL.has(word);

  /** Adds the change, turning "a robust" into "a strong" but "an intricate" into "a complex". */
  const add = (range: Range, replacements: string[], before: Term | undefined) => {
    const original = text.slice(range.start, range.end);
    const article = before !== undefined && /^an?$/.test(before.lower) ? before : undefined;
    const adjacent = article !== undefined && text.slice(article.range.end, range.start) === " ";
    candidates.push({
      family: "vocabulary",
      range: adjacent ? { start: article.range.start, end: range.end } : range,
      replacements: replacements.map((words) => {
        const cased = matchCase(original, words);
        if (!adjacent) return cased;
        const fitting = /^[aeio]|^u(?!s)/i.test(words) ? "an" : "a";
        return `${matchCase(article.text, fitting)} ${cased}`;
      }),
      reason: `Plainer than “${original.toLowerCase()}”`,
      confidence: 0.9,
    });
  };

  for (const { terms } of sentences) {
    terms.forEach((term, i) => {
      const before = terms[i - 1];
      const after = terms[i + 1];
      if (term.text.length > 1 && term.text === term.text.toUpperCase()) return;

      const known = VERB_INDEX.get(term.lower);
      if (known !== undefined) {
        const { verb, slot } = known;
        if (verb.after !== undefined) {
          if (after?.lower !== verb.after) return;
        } else if (!isUsedAsVerb(term, slot, before, after, terms[i - 2])) {
          return;
        }
        const end = verb.after === undefined ? term.range.end : after.range.end;
        const options = verb.replacements
          .filter(allowed)
          .map((plain) => formFor(PLAIN_VERBS[plain], slot, terms.slice(0, i)));
        if (options.length > 0) add({ start: term.range.start, end }, options, before);
        return;
      }

      if (!Object.hasOwn(SHOWY_WORDS, term.lower)) return;
      if (after !== undefined && TERMS_OF_ART[term.lower]?.has(after.lower)) return;
      // "a myriad of" belongs to the wordy phrases, and "a myriad" alone cannot become "a many".
      if (["many"].includes(SHOWY_WORDS[term.lower][0]) && /^(?:an?|the)$/.test(before?.lower ?? "")) return;
      add(term.range, SHOWY_WORDS[term.lower].filter(allowed), before);
    });
  }
  return candidates;
};
