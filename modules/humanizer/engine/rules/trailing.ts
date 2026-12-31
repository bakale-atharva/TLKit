import { TRAILING_VERBS } from "../lexicon/trailing.ts";
import type { Candidate } from "../types.ts";
import { isFiniteVerb, type Rule } from "./shared.ts";

/** ", highlighting the need for care." -> ". This shows the need for care." */
export const trailing: Rule = ({ text, sentences, preset }) => {
  const candidates: Candidate[] = [];
  for (const sentence of sentences) {
    if (sentence.blockKind === "list" && !preset.editsLists) continue;
    const { terms } = sentence;
    terms.forEach((term, i) => {
      if (!Object.hasOwn(TRAILING_VERBS, term.lower) || i < 4 || i > terms.length - 3) return;
      const before = terms[i - 1];
      if (text.slice(before.range.end, term.range.start) !== ", ") return;
      // Only the last clause can stand alone, and not one inside a list of "-ing" words.
      if (/[,;:]|—/.test(text.slice(term.range.end, sentence.range.end))) return;
      const main = terms.slice(0, i);
      if (main.some((word) => word.tags.has("Gerund")) || !main.some(isFiniteVerb)) return;
      // With a person as the subject, the remark is theirs: "she spoke, emphasizing the risk".
      if (main.slice(0, 3).some((word) => word.tags.has("Person") || PEOPLE.test(word.lower))) return;
      candidates.push({
        family: "trailing",
        range: { start: before.range.end, end: term.range.end },
        replacements: [`. This ${TRAILING_VERBS[term.lower]}`],
        reason: `Gives the trailing “${term.lower}” remark its own sentence`,
        confidence: 0.8,
      });
    });
  }
  return candidates;
};

const PEOPLE = /^(?:i|you|he|she|we|they|who)(?:'\w+)?$/;
