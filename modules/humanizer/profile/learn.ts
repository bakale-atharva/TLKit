import { countContracted, findContractions } from "../engine/contractions.ts";
import { OPENERS, PLAIN_WORDS } from "../engine/lexicon/voice-words.ts";
import { DASH } from "../engine/patterns.ts";
import { readSentences } from "../engine/segment.ts";
import type { VoiceProfile } from "./types.ts";

/** Below this a sample says too little, so the profile leans on another voice. */
export const MIN_SAMPLE_WORDS = 300;

/** Longest first, so "right now" is not counted as "now". */
const OPENER_PATTERNS = [...OPENERS]
  .sort((a, b) => b.length - a.length)
  .map((opener) => [opener, new RegExp(`^${opener}\\b`, "i")] as const);

/** "use" also counts "uses", "used" and "using". */
const WORD_PATTERNS = PLAIN_WORDS.map((word) => {
  const stem = word.endsWith("e") ? `${word.slice(0, -1)}(?:e|es|ed|ing)` : `${word}(?:s|es|ed|ing)?`;
  return [word, new RegExp(`(?<![\\w'-])${stem}(?![\\w'-])`, "gi")] as const;
});

const round = (value: number, places: number) => Number(value.toFixed(places));

/** Turns writing samples into totals. The samples themselves are not kept. */
export function learnVoice(samples: string): VoiceProfile {
  const sentences = readSentences(samples).filter((sentence) => sentence.words > 0);
  const count = sentences.length;
  const words = sentences.reduce((sum, sentence) => sum + sentence.words, 0);
  const mean = count === 0 ? 0 : words / count;
  const variance =
    count === 0 ? 0 : sentences.reduce((sum, s) => sum + (s.words - mean) ** 2, 0) / count;

  const contracted = sentences.reduce((sum, s) => sum + countContracted(s), 0);
  const missed = sentences.reduce((sum, s) => sum + findContractions(s).length, 0);
  const dashes = sentences.reduce((sum, s) => sum + (s.text.match(DASH)?.length ?? 0), 0);

  const openers: VoiceProfile["openers"] = {};
  for (const { text } of sentences) {
    const opener = OPENER_PATTERNS.find(([, pattern]) => pattern.test(text))?.[0];
    if (opener !== undefined) openers[opener] = (openers[opener] ?? 0) + 1;
  }
  for (const opener of OPENERS) {
    const uses = openers[opener];
    if (uses !== undefined) openers[opener] = round(uses / count, 3);
  }

  const plainWords: VoiceProfile["plainWords"] = {};
  for (const [word, pattern] of WORD_PATTERNS) {
    const uses = sentences.reduce((sum, s) => sum + (s.text.match(pattern)?.length ?? 0), 0);
    if (uses > 0) plainWords[word] = round((uses / words) * 1000, 2);
  }

  return {
    version: 1,
    words,
    sentences: count,
    sentenceLength: { mean: round(mean, 2), sd: round(Math.sqrt(variance), 2) },
    contractionRate: contracted + missed === 0 ? 0 : round(contracted / (contracted + missed), 3),
    dashRate: count === 0 ? 0 : round(dashes / count, 3),
    openers,
    plainWords,
  };
}

/** Mixes two voices. `share` is how much of `own` to keep, 0 to 1. */
export function mixVoices(own: VoiceProfile, other: VoiceProfile, share: number): VoiceProfile {
  const mix = (a: number, b: number) => round(a * share + b * (1 - share), 3);
  const mixAll = <K extends string>(
    keys: readonly K[],
    a: Partial<Record<K, number>>,
    b: Partial<Record<K, number>>,
  ) => {
    const result: Partial<Record<K, number>> = {};
    for (const key of keys) {
      const value = mix(a[key] ?? 0, b[key] ?? 0);
      if (value > 0) result[key] = value;
    }
    return result;
  };
  return {
    version: 1,
    words: own.words,
    sentences: own.sentences,
    sentenceLength: {
      mean: mix(own.sentenceLength.mean, other.sentenceLength.mean),
      sd: mix(own.sentenceLength.sd, other.sentenceLength.sd),
    },
    contractionRate: mix(own.contractionRate, other.contractionRate),
    dashRate: mix(own.dashRate, other.dashRate),
    openers: mixAll(OPENERS, own.openers, other.openers),
    plainWords: mixAll(PLAIN_WORDS, own.plainWords, other.plainWords),
  };
}

/** A small sample keeps only as much weight as it has earned. */
export function leanOn(own: VoiceProfile, fallback: VoiceProfile): VoiceProfile {
  if (own.words >= MIN_SAMPLE_WORDS) return own;
  return mixVoices(own, fallback, own.words / MIN_SAMPLE_WORDS);
}
