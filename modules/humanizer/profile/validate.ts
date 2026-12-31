import { OPENERS, PLAIN_WORDS, type Opener, type PlainWord } from "../engine/lexicon/voice-words.ts";
import type { VoiceProfile } from "./types.ts";

/** Synced and imported profiles stay under 6 KB (Clerk unsafeMetadata cap is 8 KB). */
export const MAX_PROFILE_BYTES = 6 * 1024;

const ALLOWED_OPENERS = new Set<string>(OPENERS);
const ALLOWED_PLAIN_WORDS = new Set<string>(PLAIN_WORDS);
const TOP_KEYS = new Set([
  "version",
  "words",
  "sentences",
  "sentenceLength",
  "contractionRate",
  "dashRate",
  "openers",
  "plainWords",
]);

export type ProfileValidationResult =
  | { ok: true; profile: VoiceProfile }
  | { ok: false; error: string };

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function isFiniteIn(value: unknown, min: number, max: number): value is number {
  return typeof value === "number" && Number.isFinite(value) && value >= min && value <= max;
}

function byteLength(text: string): number {
  return new TextEncoder().encode(text).length;
}

/** Validates an untrusted object (from JSON import, Clerk metadata, or MCP) into a safe VoiceProfile. */
export function validateVoiceProfile(value: unknown): ProfileValidationResult {
  if (!isRecord(value)) {
    return { ok: false, error: "Profile must be a JSON object." };
  }

  for (const key of Object.keys(value)) {
    if (!TOP_KEYS.has(key)) {
      return { ok: false, error: `Unknown profile field: "${key}".` };
    }
  }

  if (value.version !== 1) {
    return { ok: false, error: "Unsupported profile version. Expected version 1." };
  }
  if (!isFiniteIn(value.words, 0, 10_000_000) || !Number.isInteger(value.words)) {
    return { ok: false, error: "Profile word count must be a non-negative integer." };
  }
  if (!isFiniteIn(value.sentences, 0, 1_000_000) || !Number.isInteger(value.sentences)) {
    return { ok: false, error: "Profile sentence count must be a non-negative integer." };
  }

  const length = value.sentenceLength;
  if (!isRecord(length)) {
    return { ok: false, error: "Missing sentenceLength stats." };
  }
  for (const key of Object.keys(length)) {
    if (key !== "mean" && key !== "sd") {
      return { ok: false, error: `Unknown sentenceLength field: "${key}".` };
    }
  }
  if (!isFiniteIn(length.mean, 0, 200) || !isFiniteIn(length.sd, 0, 200)) {
    return { ok: false, error: "Sentence length mean and sd must be numbers between 0 and 200." };
  }

  if (!isFiniteIn(value.contractionRate, 0, 1)) {
    return { ok: false, error: "contractionRate must be a number between 0 and 1." };
  }
  if (!isFiniteIn(value.dashRate, 0, 10)) {
    return { ok: false, error: "dashRate must be a number between 0 and 10." };
  }

  if (!isRecord(value.openers)) {
    return { ok: false, error: "Missing openers table." };
  }
  const openers: Partial<Record<Opener, number>> = {};
  for (const [key, count] of Object.entries(value.openers)) {
    if (!ALLOWED_OPENERS.has(key)) {
      return { ok: false, error: `Opener "${key}" is not on the allowed list.` };
    }
    if (!isFiniteIn(count, 0, 1)) {
      return { ok: false, error: `Opener "${key}" must be between 0 and 1.` };
    }
    if (count > 0) openers[key as Opener] = count;
  }

  if (!isRecord(value.plainWords)) {
    return { ok: false, error: "Missing plainWords table." };
  }
  const plainWords: Partial<Record<PlainWord, number>> = {};
  for (const [key, count] of Object.entries(value.plainWords)) {
    if (!ALLOWED_PLAIN_WORDS.has(key)) {
      return { ok: false, error: `Plain word "${key}" is not on the allowed list.` };
    }
    if (!isFiniteIn(count, 0, 1000)) {
      return { ok: false, error: `Plain word "${key}" must be between 0 and 1000.` };
    }
    if (count > 0) plainWords[key as PlainWord] = count;
  }

  const profile: VoiceProfile = {
    version: 1,
    words: value.words,
    sentences: value.sentences,
    sentenceLength: { mean: length.mean, sd: length.sd },
    contractionRate: value.contractionRate,
    dashRate: value.dashRate,
    openers,
    plainWords,
  };

  if (byteLength(JSON.stringify(profile)) > MAX_PROFILE_BYTES) {
    return { ok: false, error: "Profile exceeds the 6 KB limit." };
  }

  return { ok: true, profile };
}

export function parseVoiceProfileJson(raw: string): ProfileValidationResult {
  if (byteLength(raw) > MAX_PROFILE_BYTES * 2) {
    return { ok: false, error: "Profile file is too large." };
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return { ok: false, error: "Could not read JSON. Check the file format." };
  }
  return validateVoiceProfile(parsed);
}

export function exportVoiceProfile(profile: VoiceProfile): string {
  return `${JSON.stringify(profile, null, 2)}\n`;
}
