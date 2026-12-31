import type { Candidate, Sentence } from "../types.ts";
import { capitalise, endsInClause, isClause, isFiniteVerb, isLocked, type Rule } from "./shared.ts";

/** Opens a clause that the rest of the sentence depends on, so the sentence must stay whole. */
const DEPENDENT_START =
  /^(?:if|when|whenever|because|although|though|while|since|unless|until|as|after|before|whether|once|given|despite)\b/i;
/** Words that reach across an "and", tying both halves together. */
const TIES = /\b(?:both|either|neither|whether|between|so that|not only|that)\b/i;

const MIN_HALF_WORDS = 5;
const LONGEST_FORMAL_SENTENCE = 24;
const LONGEST_PLAIN_SENTENCE = 16;
const SHORT_SENTENCE = 6;

const SPLITS: Readonly<Record<string, { formal: string; plain: string }>> = {
  and: { formal: "", plain: "" },
  but: { formal: "However, ", plain: "But " },
  so: { formal: "As a result, ", plain: "So " },
};

/** Breaks up sentences much longer than the voice's, and joins runs of very short ones. */
export const rhythm: Rule = ({ text, sentences, locks, preset, voice }) => {
  const candidates: Candidate[] = [];
  const { mean, sd } = voice.sentenceLength;
  const longest = preset.formal
    ? Math.max(LONGEST_FORMAL_SENTENCE, Math.round(mean + 2 * sd))
    : Math.max(LONGEST_PLAIN_SENTENCE, Math.round(mean + sd));
  const prose = sentences.filter((sentence) => sentence.blockKind === "paragraph");

  for (const sentence of prose) {
    if (sentence.words <= longest || DEPENDENT_START.test(sentence.text)) continue;
    const { terms } = sentence;
    const middle = sentence.words / 2;
    let best: { at: number; distance: number } | null = null;

    for (let i = MIN_HALF_WORDS; i <= terms.length - MIN_HALF_WORDS - 1; i++) {
      const joint = terms[i];
      const previous = terms[i - 1];
      if (!Object.hasOwn(SPLITS, joint.lower)) continue;
      if (text.slice(previous.range.end, joint.range.start) !== ", ") continue;
      const left = text.slice(sentence.range.start, previous.range.end);
      if (TIES.test(left) || (left.match(/\(/g)?.length ?? 0) !== (left.match(/\)/g)?.length ?? 0)) continue;
      if (!isClause(terms.slice(i + 1)) || !endsInClause(terms.slice(0, i), text)) continue;
      // "It has no menu, so it is hard to use, and no search": the end still hangs on "has".
      const hangs = terms.some((term, at) =>
        at > i + 1 && term.lower === "and" && text.slice(terms[at - 1].range.end, term.range.start) === ", " &&
        endsInClause(terms.slice(i + 1, at), text) && !isClause(terms.slice(at + 1)));
      if (hangs) continue;
      // "I saw two things: this, and that" needs both halves.
      if (left.includes(":")) continue;
      // "I saw your post, and that you are hiring" still hangs on "saw".
      if (terms[i + 1].lower === "that" && (terms[i + 2].tags.has("Pronoun") || !isFiniteVerb(terms[i + 2]))) continue;
      const distance = Math.abs(i - middle);
      if (best === null || distance < best.distance) best = { at: i, distance };
    }
    if (best === null) continue;

    const joint = terms[best.at];
    const next = terms[best.at + 1];
    const { formal, plain } = SPLITS[joint.lower];
    const opener = preset.formal ? formal : plain;
    // A name keeps its shape; an ordinary word only needs a capital when it opens the sentence.
    const word = opener === "" ? capitalise(next.text) : next.text;
    candidates.push({
      family: "rhythm",
      range: { start: terms[best.at - 1].range.end, end: next.range.end },
      replacements: [`. ${opener}${word}`],
      reason: `Splits a ${sentence.words}-word sentence`,
      confidence: 0.8,
    });
  }

  if (preset.formal) return candidates;
  const average = prose.reduce((sum, { words }) => sum + words, 0) / Math.max(1, prose.length);
  if (average >= mean * 0.7) return candidates;

  const isShort = (sentence: Sentence | undefined) =>
    sentence !== undefined &&
    sentence.words <= SHORT_SENTENCE &&
    /[^.]\.$/.test(sentence.text) &&
    isClause(sentence.terms);

  for (let i = 0; i + 2 < prose.length; i++) {
    const [a, b, c] = prose.slice(i, i + 3);
    if (a.block !== c.block || ![a, b, c].every(isShort)) continue;
    const first = b.terms[0];
    const word = isLocked(first.range, locks) || /^I\b/.test(first.text) ? first.text : first.text.toLowerCase();
    candidates.push({
      family: "rhythm",
      range: { start: a.range.end - 1, end: first.range.end },
      replacements: [`, and ${word}`],
      reason: "Joins two very short sentences",
      confidence: 0.75,
    });
    i += 2;
  }
  return candidates;
};
