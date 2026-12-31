import type { Candidate } from "../types.ts";
import type { Rule } from "./shared.ts";

/**
 * "not just fast but also cheap" -> "fast and cheap".
 * Only after a form of "be": "does not just store" has no safe short form.
 */
const CONTRAST =
  /\b(is|are|was|were|be|been|it['’]s|that['’]s|they['’]re|we['’]re|you['’]re|he['’]s|she['’]s) not (?:just|only|merely|simply) ([^,;:.!?—]{2,60}?),? but (?:also |rather )?(?=\S)/gi;
const CONTRACTED_CONTRAST =
  /\b(is|are|was|were)n['’]t (?:just|only|merely|simply) ([^,;:.!?—]{2,60}?),? but (?:also |rather )?(?=\S)/gi;

export const contrast: Rule = ({ sentences }) => {
  const candidates: Candidate[] = [];
  for (const { range, text } of sentences) {
    for (const pattern of [CONTRAST, CONTRACTED_CONTRAST]) {
      for (const match of text.matchAll(pattern)) {
        const start = range.start + match.index;
        candidates.push({
          family: "contrast",
          range: { start, end: start + match[0].length },
          replacements: [`${match[1]} ${match[2]} and `],
          reason: "Says both things without the “not just” set-up",
          confidence: 0.85,
        });
      }
    }
  }
  return candidates;
};
