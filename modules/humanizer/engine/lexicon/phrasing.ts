/** Written wording and what a person would say. Never used in formal writing. */
export const SPOKEN: readonly { pattern: RegExp; replacement: string }[] = [
  { pattern: /(?<!\b(?:was|were|been|be|is|are|has|have|had|get|got) )\bnoticed (?!no\b|[^.]{0,40}\b(?:seem|appear|did not|didn['’]t|was not|wasn['’]t)\b)/gi, replacement: "saw " },
  { pattern: /\btook a look at\b/gi, replacement: "looked at" },
  { pattern: /\bsuch as\b/gi, replacement: "like" },
  { pattern: /\bregarding\b/gi, replacement: "about" },
  { pattern: /\bprior to\b/gi, replacement: "before" },
  { pattern: /\bvia\b/gi, replacement: "through" },
  { pattern: /\bone by one\b/gi, replacement: "one at a time" },
];

/** Nouns that take "any" rather than "a" after "didn't see". */
export const NO_ARTICLE = /^(?:content|information|help|support|access|software|pricing|evidence|data|sign)$/i;

/** "no longer" and its relatives are not about a missing thing. */
export const NOT_A_THING = /^(?:one|longer|doubt|idea|way|matter|more|less|reason|need)$/i;

/** Third person to first, where dropping the "s" is not enough. */
export const FIRST_PERSON: Readonly<Record<string, string>> = {
  is: "am", has: "have", does: "do", goes: "go", focuses: "focus",
};
