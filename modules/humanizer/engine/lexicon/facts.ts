const UNITS =
  "%|percent|per cent|pts?|x|k|m|bn|mn|million|billion|trillion|thousand|hundred|lakh|crore|km|kms|kilometres?|kilometers?|miles?|metres?|meters?|cm|mm|kg|kgs|g|grams?|lbs?|pounds?|litres?|liters?|ml|gb|mb|kb|tb|ghz|mhz|hz|kwh|mw|kw|ms|seconds?|minutes?|hours?|days?|weeks?|months?|years?|am|pm|a\\.m\\.|p\\.m\\.|°c|°f|degrees";

const MONTHS =
  "Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|June?|July?|Aug(?:ust)?|Sept?(?:ember)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?";

/** Everything that must come through an edit exactly as it was, found by shape. */
export const FACT_PATTERNS: readonly { kind: LockKind; pattern: RegExp }[] = [
  { kind: "code", pattern: /`[^`\n]+`/g },
  { kind: "link", pattern: /(?:https?:\/\/|www\.)[^\s<>"”)]+[^\s<>"”).,;:!?]/g },
  { kind: "link", pattern: /[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g },
  { kind: "link", pattern: /\]\([^)\n]*\)|\]\[[^\]\n]*\]/g },
  { kind: "link", pattern: /(?<![\w&])[@#][A-Za-z_]\w*/g },
  { kind: "markup", pattern: /<\/?[a-zA-Z][^>\n]*>/g },
  { kind: "markup", pattern: /\*{1,3}|_{2,3}|~~|(?<![\p{L}\p{N}])_(?=\S)|(?<=\S)_(?![\p{L}\p{N}])/gu },
  { kind: "citation", pattern: /\[\^?\d+(?:\s*[,–-]\s*\d+)*\]/g },
  { kind: "citation", pattern: /\([^()\n]*\b(?:1[5-9]|20)\d{2}[a-z]?\b[^()\n]*\)/g },
  { kind: "quote", pattern: /“[^”\n]*”|"[^"\n]*"|‘[^’\n]*’(?![\p{L}])|(?<![\p{L}\p{N}])'[^'\n]+'(?![\p{L}\p{N}])/gu },
  { kind: "date", pattern: new RegExp(`\\b\\d{1,2}(?:st|nd|rd|th)?\\s+(?:${MONTHS})\\b(?:,?\\s+\\d{4})?`, "g") },
  { kind: "date", pattern: new RegExp(`\\b(?:${MONTHS})\\s+\\d{1,4}(?:st|nd|rd|th)?\\b(?:,\\s*\\d{4})?`, "g") },
  { kind: "number", pattern: new RegExp(`[$£€₹¥]?\\s?\\d[\\d,.:/–-]*(?<![,.:/–-])(?:\\s?(?:${UNITS})(?![\\p{L}]))?`, "giu") },
  { kind: "number", pattern: /\b(?:two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|(?:thir|four|fif|six|seven|eigh|nine)teen|(?:twen|thir|for|fif|six|seven|eigh|nine)ty|dozens?|hundreds?|thousands?|millions?|billions?|half|twice|double[ds]?|tripled?|quarter)\b/gi },
];

export type LockKind =
  | "code" | "link" | "markup" | "citation" | "quote" | "date" | "number" | "name";

/** Words that limit or soften a claim. Dropping one changes what the sentence says. */
export const QUALIFIERS =
  /\b(?:may|might|could|should|must|would|only|almost|nearly|approximately|roughly|at least|at most|up to|some|most|few|fewer|less|more than|often|usually|sometimes|rarely|seldom|generally|typically|likely|unlikely|possibly|probably|perhaps|maybe|seems?|seemed|appears?|appeared|suggests?|suggested|partly|partially|mostly|all|every|each|always|if|unless|except|until|alleged|allegedly|reportedly|(?:about|around|over|under|above|below|before|after|since)(?=\s+[$£€₹]?\d))\b/gi;

export const NEGATIONS =
  /\b(?:not|no|never|none|nobody|nothing|nowhere|neither|nor|without|hardly|barely|cannot)\b/gi;

/**
 * Wordings that mean the same with or without their negation or qualifier.
 * Both sides of an edit are read this way before they are compared.
 */
export const SAME_MEANING: readonly (readonly [RegExp, string])[] = [
  [/[’]/g, "'"],
  [/\bcan't\b|\bcannot\b/gi, "can not"],
  [/\bwon't\b/gi, "will not"],
  [/n't\b/gi, " not"],
  [/\bnot\s+(?:only|just|merely|simply)\b/gi, " "],
  [/\bit should (?:also )?be noted that\b/gi, " "],
  [/\blast but not least\b/gi, " "],
  [/\bin the event that\b/gi, "if"],
  [/\bdid not see (?:an?|any)\b/gi, "no"],
  [/\b(no [^.,;:?!]{2,80}?),? (?:and|or) no\b/gi, "$1 or"],
];
