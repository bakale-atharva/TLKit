import type { VoiceProfile } from "../profile/types.ts";
import type { Change } from "./edits.ts";
import { PROSE_FAMILIES } from "./lexicon/families.ts";
import { OPENERS, PLAIN_WORDS } from "./lexicon/voice-words.ts";
import type { Lock } from "./protect.ts";
import type { Candidate, Range } from "./types.ts";
import { sameFacts } from "./verify.ts";

/** Candidates below this are never applied. */
const MIN_CONFIDENCE = 0.7;

/** How often this voice uses a wording. */
function familiarity(replacement: string, voice: VoiceProfile): number {
  const words = replacement.toLowerCase().replace(/[^\p{L}\s'-]/gu, "").trim();
  const opener = OPENERS.find((item) => item === words);
  if (opener !== undefined) return voice.openers[opener] ?? 0;
  return Math.max(
    0,
    ...words.split(/\s+/).map((word) => {
      const plain = PLAIN_WORDS.find(
        (item) => word === item || (word.startsWith(item.replace(/e$/, "")) && word.length <= item.length + 3),
      );
      return plain === undefined ? 0 : (voice.plainWords[plain] ?? 0);
    }),
  );
}

/** The wording nearest the voice. The first listed wins a tie, so the result never varies. */
function choose(replacements: string[], voice: VoiceProfile): string | undefined {
  let best: { text: string; score: number } | undefined;
  for (const text of replacements) {
    const score = familiarity(text, voice);
    if (best === undefined || score > best.score) best = { text, score };
  }
  return best?.text;
}

const overlaps = (a: Range, b: Range) => a.start < b.end && b.start < a.end;

/** A locked item may sit inside a change only if the new wording carries it through whole. */
function respectsLocks(range: Range, after: string, locks: Lock[]): boolean {
  let at = 0;
  for (const lock of locks) {
    if (!overlaps(lock.range, range)) continue;
    if (lock.range.start < range.start || lock.range.end > range.end) return false;
    const found = after.indexOf(lock.text, at);
    if (found === -1) return false;
    at = found + lock.text.length;
  }
  return true;
}

/** The changes to make in this pass: confident, not overlapping, and checked against the facts. */
export function selectChanges(
  text: string,
  candidates: Candidate[],
  locks: Lock[],
  voice: VoiceProfile,
): Change[] {
  const ranked = candidates
    .filter(({ confidence }) => confidence >= MIN_CONFIDENCE)
    .sort(
      (a, b) =>
        b.confidence - a.confidence ||
        a.range.start - b.range.start ||
        PROSE_FAMILIES.indexOf(a.family) - PROSE_FAMILIES.indexOf(b.family),
    );

  const chosen: Change[] = [];
  for (const { range, replacements, reason, family } of ranked) {
    if (chosen.some((change) => overlaps(change.range, range))) continue;
    const after = choose(replacements, voice);
    const before = text.slice(range.start, range.end);
    if (after === undefined || after === before) continue;
    if (!respectsLocks(range, after, locks)) continue;

    // Read the change in its line, so facts that straddle its edges are checked too.
    const from = text.lastIndexOf("\n", range.start - 1) + 1;
    const newline = text.indexOf("\n", range.end);
    const to = newline === -1 ? text.length : newline;
    const nearby = locks.filter((lock) => lock.range.start >= from && lock.range.end <= to);
    const edited = text.slice(from, range.start) + after + text.slice(range.end, to);
    if (!sameFacts(text.slice(from, to), edited, nearby)) continue;

    chosen.push({ range, after, reason, family });
  }
  return chosen.sort((a, b) => a.range.start - b.range.start);
}
