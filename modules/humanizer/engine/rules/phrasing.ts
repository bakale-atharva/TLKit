import { NO_ARTICLE, NOT_A_THING, SPOKEN } from "../lexicon/phrasing.ts";
import type { Candidate, Term } from "../types.ts";
import { headNoun, isClause, matchCase, type Rule } from "./shared.ts";

/** "a", "an" or "any" for the thing that starts at `from`. Null when it is not a plain thing. */
function articleFor(terms: Term[], from: number): string | null {
  const first = terms[from];
  if (first === undefined || NOT_A_THING.test(first.lower)) return null;
  const last = headNoun(terms, from);
  if (last === null) return null;
  if (last.tags.has("Plural") || NO_ARTICLE.test(last.lower)) return "any";
  return /^[aeio]|^u(?!s)/i.test(first.text) ? "an" : "a";
}

/** Swaps written wording for the way people say it. */
export const phrasing: Rule = ({ sentences, preset }) => {
  if (preset.formal) return [];
  const candidates: Candidate[] = [];

  for (const { range, text, terms } of sentences) {
    for (const { pattern, replacement } of SPOKEN) {
      for (const match of text.matchAll(pattern)) {
        const start = range.start + match.index;
        candidates.push({
          family: "vocabulary",
          range: { start, end: start + match[0].length },
          replacements: [matchCase(match[0], replacement)],
          reason: `Plainer than “${match[0].trim().toLowerCase()}”`,
          confidence: 0.85,
        });
      }
    }

    // "noticed no chat assistant and no app" -> "didn't see a chat assistant or an app"
    for (const match of text.matchAll(/\b(?:noticed|saw|found) no ((?:[^,.;:?!]|, (?:and|or) no\b)+)/g)) {
      const rest = match[1];
      if (/\b(?:found|visible|shown|showing|listed|mentioned|appeared|is|are|was|were|has|had)\b/.test(rest)) continue;
      if (/\b(?:and|but|or)\b(?! no\b)/.test(rest)) continue;
      const at = range.start + match.index;
      // What follows a comma must stand alone, or it still hangs on "noticed".
      const after = text.slice(match.index + match[0].length);
      const joined = after.match(/^, and /)?.[0].length ?? 0;
      const alone = joined > 0 && isClause(terms.filter((term) => term.range.start >= at + match[0].length + joined));
      if (after.startsWith(",") && !alone && !/^, (?:though|although|even|but|so|because|since)\b/.test(after)) continue;
      if (/, (?:and|or) (?:that|no)\b/.test(after)) continue;
      const nos = terms.flatMap((term, i) =>
        term.lower === "no" && term.range.start >= at && term.range.end <= at + match[0].length ? [i] : [],
      );
      const articles = nos.map((i) => articleFor(terms, i + 1));
      if (articles.length === 0 || articles.includes(null)) continue;
      let next = 1;
      const others = rest.replace(/,? (?:and|or) no\b/g, () => ` or ${articles[next++]}`);
      candidates.push({
        family: "vocabulary",
        range: { start: at, end: at + match[0].length },
        replacements: [`didn't see ${articles[0]} ${others}`],
        reason: "Said the way people say it",
        confidence: 0.88,
      });
    }
  }
  return candidates;
};
