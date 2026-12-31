import { DASH } from "../patterns.ts";
import type { Candidate, Range } from "../types.ts";
import { capitalise, isClause, isLocked, type Rule, termsWithin } from "./shared.ts";

const JOINING_WORD = /^(?:and|but|so|or|yet|because|which|especially|including|even|not|with|if|when|while|though|although)\b/i;

/** Swaps dashes for ordinary punctuation once a text has more than the voice would use. */
export const dash: Rule = ({ text, sentences, locks, preset, voice }) => {
  const all = sentences.flatMap((sentence) =>
    [...sentence.text.matchAll(DASH)]
      .map((match) => {
        const start = sentence.range.start + match.index;
        return { sentence, range: { start, end: start + match[0].length } };
      })
      .filter(
        ({ range }) =>
          range.start > sentence.range.start &&
          range.end < sentence.range.end &&
          !isLocked(range, locks) &&
          // "Blue Door - Tours" is one name.
          !(text.slice(range.start, range.end).trim() === "-" &&
            /\p{Lu}[\p{L}'’]*$/u.test(text.slice(sentence.range.start, range.start)) &&
            /^\p{Lu}/u.test(text.slice(range.end))) &&
          // "5 - 3" is arithmetic, and "Wait! - no" already has its punctuation.
          /[\p{L}\p{N}"”’)*_`]/u.test(text.charAt(range.start - 1)) &&
          !(/\d/.test(text.charAt(range.start - 1)) && /\d/.test(text.charAt(range.end))),
      ),
  );

  const allowed = Math.max(preset.spareDashes, Math.floor(voice.dashRate * sentences.length));
  const candidates: Candidate[] = [];
  const replace = (range: Range, replacement: string, reason: string) =>
    candidates.push({ family: "dash", range, replacements: [replacement], reason, confidence: 0.85 });

  // Never break a pair of dashes in the same sentence: if the first skipped dash closes an kept opening one, replace the pair.
  let startAt = allowed;
  if (startAt > 0 && startAt < all.length) {
    const { sentence } = all[startAt];
    let priorInSentence = 0;
    for (let j = startAt - 1; j >= 0 && all[j].sentence === sentence; j--) priorInSentence++;
    if (priorInSentence % 2 === 1) startAt--;
  }

  for (let i = startAt; i < all.length; i++) {
    const { sentence, range } = all[i];
    const next = all[i + 1]?.sentence === sentence ? all[i + 1] : undefined;
    const last = sentence.range.end - (/[.!?]$/.test(sentence.text) ? 1 : 0);

    if (next !== undefined) {
      const aside = { start: range.end, end: next.range.start };
      const words = text.slice(aside.start, aside.end);
      const bracketed = words.includes(",") || isClause(termsWithin(sentence, aside));
      replace(
        { start: range.start, end: next.range.end },
        bracketed ? ` (${words}) ` : `, ${words}, `,
        bracketed ? "Brackets instead of a pair of dashes" : "Commas instead of a pair of dashes",
      );
      i += 1;
      continue;
    }

    const rest = text.slice(range.end, last);
    const word = rest.match(/^\p{L}[\p{L}'’-]*/u)?.[0];
    if (
      word !== undefined &&
      !JOINING_WORD.test(rest) &&
      isClause(termsWithin(sentence, { start: range.end, end: last })) &&
      isClause(termsWithin(sentence, { start: sentence.range.start, end: range.start }))
    ) {
      replace(
        { start: range.start, end: range.end + word.length },
        `. ${capitalise(word)}`,
        "A full stop instead of a dash",
      );
    } else if (rest.includes(",") && !JOINING_WORD.test(rest)) {
      replace(range, ": ", "A colon instead of a dash");
    } else {
      replace(range, ", ", "A comma instead of a dash");
    }
  }
  return candidates;
};
