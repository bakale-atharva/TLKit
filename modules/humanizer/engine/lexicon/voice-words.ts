/**
 * The only words and phrases a voice profile may hold. Atharva's profile is
 * public, so nothing outside these ordinary lists can ever be stored in one.
 */
export const OPENERS = [
  "also", "and", "anyway", "because", "but", "first", "finally", "for example", "however", "if",
  "in short", "instead", "maybe", "meanwhile", "now", "ok", "okay", "plus", "right now", "so",
  "sometimes", "still", "then", "though", "when", "while", "yeah", "yes", "yet",
] as const;

export type Opener = (typeof OPENERS)[number];

/** Plain words the engine chooses between when several would do. */
export const PLAIN_WORDS = [
  "ability", "about", "all", "big", "boost", "build", "careful", "clear", "complete", "complex",
  "deal", "detailed", "easy", "encourage", "explain", "find", "full", "get", "give", "good",
  "grow", "handle", "help", "huge", "important", "improve", "keep", "key", "large", "lead",
  "look", "lots", "main", "make", "many", "mix", "need", "new", "raise", "show", "simple",
  "simplify", "smooth", "solid", "start", "strengthen", "strong", "support", "try", "use", "win",
  "work",
] as const;

export type PlainWord = (typeof PLAIN_WORDS)[number];
