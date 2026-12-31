import type { Lock } from "../protect.ts";
import type { PresetSettings } from "../../profile/presets.ts";
import type { VoiceProfile } from "../../profile/types.ts";
import type { Candidate, Range, Sentence, Term } from "../types.ts";

/** What every rule gets to see. */
export type RuleInput = {
  text: string;
  sentences: Sentence[];
  locks: Lock[];
  preset: PresetSettings;
  /** The voice to aim for, already softened by the preset. */
  voice: VoiceProfile;
};

export type Rule = (input: RuleInput) => Candidate[];

export function capitalise(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** Gives `replacement` the same leading case as the words it replaces. */
export function matchCase(original: string, replacement: string): string {
  return /^\p{Lu}/u.test(original) ? capitalise(replacement) : replacement;
}

export function isLocked(range: Range, locks: Lock[]): boolean {
  return locks.some((lock) => lock.range.start < range.end && range.start < lock.range.end);
}

/**
 * The first word after `at`, capitalised to open a sentence. Null when the
 * next thing is not a plain word, so the caller leaves the sentence alone.
 */
export function nextWordAsOpener(text: string, at: number): { end: number; word: string } | null {
  const word = text.slice(at).match(/^\p{L}[\p{L}'’-]*/u)?.[0];
  return word === undefined ? null : { end: at + word.length, word: capitalise(word) };
}

const SUBJECT = ["Pronoun", "Determiner", "Noun", "Possessive"];
const NOT_A_SUBJECT = new Set([
  "which", "who", "whom", "whose", "where", "when", "what", "me", "him", "them", "us", "myself",
  "itself", "themselves",
]);

export function isFiniteVerb(term: Term): boolean {
  // The tagger reads "help content" as a verb.
  if (term.lower === "content") return false;
  if (term.tags.has("Copula") || term.tags.has("Modal") || term.tags.has("Auxiliary")) return true;
  if (term.tags.has("Gerund") || term.tags.has("Participle")) return false;
  return term.tags.has("PastTense") || term.tags.has("PresentTense");
}

/** Whether these words could stand as a sentence: a subject first, then a real verb close by. */
export function isClause(terms: Term[]): boolean {
  const first = terms[0];
  if (first === undefined || NOT_A_SUBJECT.has(first.lower)) return false;
  if (isFiniteVerb(first) && !first.tags.has("Pronoun")) return false;
  if (!SUBJECT.some((tag) => first.tags.has(tag))) return false;
  for (let i = 0; i < Math.min(terms.length, 7); i++) {
    if (i > 0 && ["that", "which", "who", "to"].includes(terms[i].lower)) return false;
    // "the report written by" is not a clause; "written" there is no real verb.
    if (isFiniteVerb(terms[i]) && terms[i + 1]?.lower !== "by") return true;
  }
  return false;
}

/** Whether the words since the last comma hold a verb, so what follows is not the end of a list. */
export function endsInClause(terms: Term[], text: string): boolean {
  const last = terms.at(-1);
  if (last === undefined) return false;
  const comma = text.slice(terms[0].range.start, last.range.end).lastIndexOf(", ");
  if (comma === -1) return terms.some(isFiniteVerb);
  const part = terms.filter((term) => term.range.start > terms[0].range.start + comma);
  return part.length > 2 && part.some(isFiniteVerb);
}

/** The noun a phrase starting at `from` is about: "tool" in "online booking tool on the site". */
export function headNoun(terms: Term[], from: number): Term | null {
  let last: Term | null = null;
  for (const term of terms.slice(from)) {
    if (term.tags.has("Noun")) last = term;
    else if (last !== null || !(term.tags.has("Adjective") || term.tags.has("Gerund"))) break;
  }
  return last;
}

export function termsWithin(sentence: Sentence, range: Range): Term[] {
  return sentence.terms.filter(
    (term) => term.range.start >= range.start && term.range.end <= range.end,
  );
}
