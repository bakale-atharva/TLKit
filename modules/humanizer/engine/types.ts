import type { PROSE_FAMILIES } from "./lexicon/families.ts";

/** Character positions in the text being read. `end` is exclusive. */
export type Range = { start: number; end: number };

export type Preset = "posts" | "emails" | "articles" | "college";

export type Family = (typeof PROSE_FAMILIES)[number];

/** One possible change. Several replacements mean several valid wordings; the profile picks one. */
export type Candidate = {
  family: Family;
  range: Range;
  replacements: string[];
  reason: string;
  /** 0 to 1. Only high-confidence candidates are ever applied. */
  confidence: number;
};

/** Something the rules noticed but cannot fix. */
export type Flag = {
  range: Range;
  /** 1-based, matching the bars in the signal band. */
  sentence: number;
  label: string;
  quote: string;
  advice: string;
};

/** A change that was made. Ranges in the original text never overlap, so each can be undone alone. */
export type Edit = {
  id: number;
  range: Range;
  before: string;
  after: string;
  reasons: string[];
  families: Family[];
};

export type Term = {
  text: string;
  lower: string;
  range: Range;
  tags: ReadonlySet<string>;
};

export type BlockKind = "paragraph" | "list";

export type Sentence = {
  /** 1-based position in the text. */
  number: number;
  block: number;
  blockKind: BlockKind;
  range: Range;
  text: string;
  terms: Term[];
  words: number;
};
