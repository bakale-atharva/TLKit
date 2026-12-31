import { DEFAULT_VOICE } from "../profile/default.ts";
import { PRESETS, voiceFor } from "../profile/presets.ts";
import type { VoiceProfile } from "../profile/types.ts";
import { applyEdits, mergeChanges } from "./edits.ts";
import { findLocks } from "./protect.ts";
import { contraction } from "./rules/contraction.ts";
import { contrast } from "./rules/contrast.ts";
import { dash } from "./rules/dash.ts";
import { filler } from "./rules/filler.ts";
import { findFlags } from "./rules/flags.ts";
import { phrasing } from "./rules/phrasing.ts";
import { rhythm } from "./rules/rhythm.ts";
import { shapes } from "./rules/shapes.ts";
import type { Rule } from "./rules/shared.ts";
import { trailing } from "./rules/trailing.ts";
import { vocabulary } from "./rules/vocabulary.ts";
import { readSentences } from "./segment.ts";
import { selectChanges } from "./select.ts";
import type { Edit, Flag, Preset } from "./types.ts";
import { sameFacts } from "./verify.ts";

export { applyEdits, type Placed } from "./edits.ts";
export type { Edit, Flag, Preset } from "./types.ts";

/** The most text the engine takes at once. */
export const MAX_CHARACTERS = 50_000;

/** One edit can make room for another, so rules run until nothing changes. */
const MAX_PASSES = 12;

const RULES: readonly Rule[] = [filler, contrast, dash, trailing, vocabulary, phrasing, shapes, rhythm, contraction];

export type Review = {
  flags: Flag[];
  /** Words in each sentence, in order. */
  sentenceWords: number[];
  facts: number;
};

export type HumanizeResult = {
  output: string;
  edits: Edit[];
  flags: Flag[];
  stats: {
    sentencesBefore: number[];
    sentencesAfter: number[];
    facts: number;
    /** Whether every number, name, quote, negation and qualifier came through. */
    factsKept: boolean;
  };
};

/** Reads a text without changing it. */
export function review(text: string): Review {
  const sentences = readSentences(text);
  const locks = findLocks(text, sentences);
  return {
    flags: findFlags(text, sentences, locks),
    sentenceWords: sentences.map(({ words }) => words),
    facts: locks.filter(({ kind }) => kind !== "markup").length,
  };
}

/** Whether `output` keeps every fact in `input`. */
export function keepsFacts(input: string, output: string): boolean {
  return sameFacts(input, output, findLocks(input, readSentences(input)));
}

export function humanize(
  input: string,
  { preset, profile = DEFAULT_VOICE }: { preset: Preset; profile?: VoiceProfile },
): HumanizeResult {
  const settings = PRESETS[preset];
  const voice = voiceFor(profile, settings);

  let edits: Edit[] = [];
  let text = input;
  for (let pass = 0; pass < MAX_PASSES; pass++) {
    const sentences = readSentences(text);
    const locks = findLocks(text, sentences);
    const editable = settings.editsLists
      ? sentences
      : sentences.filter(({ blockKind }) => blockKind !== "list");
    const ruleInput = { text, sentences: editable, locks, preset: settings, voice };
    const changes = selectChanges(text, RULES.flatMap((rule) => rule(ruleInput)), locks, voice);
    if (changes.length === 0) break;
    edits = mergeChanges(input, edits, changes);
    text = applyEdits(input, edits).text;
  }

  // Each change was checked alone. If together they still lost a fact, none are safe to keep.
  const kept = keepsFacts(input, text);
  if (!kept) {
    edits = [];
    text = input;
  }

  const before = review(input);
  const after = review(text);
  return {
    output: text,
    edits,
    flags: after.flags,
    stats: {
      sentencesBefore: before.sentenceWords,
      sentencesAfter: after.sentenceWords,
      facts: before.facts,
      factsKept: keepsFacts(input, text),
    },
  };
}
