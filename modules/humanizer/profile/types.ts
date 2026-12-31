import type { Opener, PlainWord } from "../engine/lexicon/voice-words.ts";

/** How someone writes, as totals only. It never holds their text. */
export type VoiceProfile = {
  version: 1;
  /** Size of the sample the numbers come from. */
  words: number;
  sentences: number;
  sentenceLength: { mean: number; sd: number };
  /** Of the places a contraction would fit, the share where one was used. 0 to 1. */
  contractionRate: number;
  /** Dashes used as punctuation, per sentence. */
  dashRate: number;
  /** Share of sentences that start this way. */
  openers: Partial<Record<Opener, number>>;
  /** Uses per 1,000 words. */
  plainWords: Partial<Record<PlainWord, number>>;
};
