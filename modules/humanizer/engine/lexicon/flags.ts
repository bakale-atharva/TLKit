/** Praise with no fact behind it. */
export const VAGUE_CLAIM =
  /\b(?:cutting[- ]edge|state[- ]of[- ]the[- ]art|game[- ]chang(?:er|ing)|revolutionary|revolutioni[sz](?:e|es|ed|ing)|world[- ]class|best[- ]in[- ]class|next[- ]generation|next[- ]level|groundbreaking|ground-breaking|transformative|innovative|unparalleled|unprecedented|unlock(?:s|ing)? the (?:full )?potential|rich tapestry|ever[- ]evolving|vibrant)\b/gi;

/** A claim handed to someone the reader cannot check. */
export const UNNAMED_SOURCE =
  /\b(?:(?:many |some |most )?(?:studies|research|experts?|reports?|critics|observers|analysts|scientists|researchers|surveys)(?: (?:have|has))? (?:show|shows|shown|say|says|suggest|suggests|suggested|believe|believes|agree|agrees|indicate|indicates|indicated|argue|argues|found|find|claim|claims)|it is (?:widely|commonly|generally) (?:known|believed|accepted|thought|agreed)|(?:many|some) (?:people )?(?:believe|argue|say|think))\b/gi;

/** Left over from a chat assistant. */
export const CHAT_LEFTOVER =
  /\b(?:i hope this helps|let me know if you(?:'d| would) like|feel free to (?:ask|reach out)|as an ai(?: language model)?|certainly! here|here(?:'s| is) (?:a|the|your) (?:revised|rewritten|polished) version)\b/gi;

/** "It's not a tool. It's a movement." and its relatives. */
export const CONTRAST_SETUP =
  /\b(?:(?:it|this|that)(?:'s| is) not (?:just |only |merely |simply )?|(?:it|this|that) isn't (?:just |only |merely |simply )?)[^.;,!?—]{2,50}[.;,—]\s*(?:it|this|that)(?:'s| is)\b|\bnot only (?:do|does|did|is|are|was|were|can|will|has|have)\b/gi;

/** Three matched single words: "fast, simple, and reliable". */
export const TRIAD = /\b([\p{L}-]+), ([\p{L}-]+),? and ([\p{L}-]+)\b/gu;

/** One set of three is ordinary writing; several start to sound like a pattern. */
export const TRIADS_BEFORE_FLAGGING = 2;
