/** Openers that say nothing. The sentence starts at its next word instead. */
export const EMPTY_OPENERS: readonly RegExp[] = [
  /^it(?:'s| is) (?:also )?(?:important|worth|crucial|essential|vital|necessary|interesting) (?:to (?:note|mention|remember|recogni[sz]e|understand|highlight|emphasi[sz]e|point out|acknowledge)|noting|mentioning|remembering|pointing out|highlighting) that\s+/i,
  /^it should (?:also )?be noted that\s+/i,
  /^it goes without saying that\s+/i,
  /^needless to say,\s*/i,
  /^(?:please )?note that\s+/i,
  /^as (?:we all know|you may know|mentioned (?:earlier|above|before)),\s*/i,
  /^at the end of the day,\s*/i,
  /^when all is said and done,\s*/i,
  /^in (?:today's|this|our) (?:[\w-]+,? ){0,3}(?:world|age|era|landscape|environment|society),\s*/i,
  /^in the (?:ever-evolving|ever-changing|fast-paced|rapidly evolving) (?:world|landscape|realm) of [\w -]{2,30},\s*/i,
  /^as a matter of fact,\s*/i,
  /^the (?:fact|truth|reality) (?:of the matter )?is that\s+/i,
];

/** Wrap-ups that announce an ending. College writing keeps them. */
export const EMPTY_WRAP_UPS: readonly RegExp[] = [
  /^(?:in (?:conclusion|summary|closing)|to (?:summari[sz]e|sum up|conclude)|all in all|overall|ultimately),\s*/i,
];

/** Stiff openers and what a person might write. The voice picks between several. */
export const STIFF_OPENERS: readonly { pattern: RegExp; replacements: string[] }[] = [
  { pattern: /^(?:moreover|furthermore|additionally|in addition),\s+/i, replacements: ["Also, ", "Plus, "] },
  { pattern: /^(?:nevertheless|nonetheless|that being said|that said|with that being said|with that said|having said that),\s+/i, replacements: ["Still, ", "But "] },
  { pattern: /^(?:consequently|thus|hence|therefore|as a result),\s+/i, replacements: ["So "] },
  { pattern: /^first and foremost,\s+/i, replacements: ["First, "] },
  { pattern: /^last but not least,\s+/i, replacements: ["Finally, "] },
];

/** Wordy phrases anywhere in a sentence. */
export const WORDY: readonly { pattern: RegExp; replacement: string }[] = [
  { pattern: /\bin order to\b/gi, replacement: "to" },
  { pattern: /\b(?:due to|owing to|in light of) the fact that\b/gi, replacement: "because" },
  { pattern: /\b(?:in spite of|despite) the fact that\b/gi, replacement: "although" },
  { pattern: /\bat this (?:point|moment) in time\b/gi, replacement: "now" },
  { pattern: /\bin the event that\b/gi, replacement: "if" },
  { pattern: /\b(?:with (?:regard|respect) to|in regards? to|pertaining to)\b/gi, replacement: "about" },
  { pattern: /\b(?:has|have) the (?:ability|capability|capacity) to\b/gi, replacement: "can" },
  { pattern: /\b(?:is|are) able to\b/gi, replacement: "can" },
  { pattern: /\bin close proximity to\b/gi, replacement: "near" },
  { pattern: /\ba (?:wide|broad|diverse|vast) (?:range|array|variety|spectrum) of\b/gi, replacement: "many" },
  { pattern: /\ba (?:myriad|multitude|plethora) of\b/gi, replacement: "many" },
  { pattern: /\bin the realm of\b/gi, replacement: "in" },
  { pattern: /\bon a (daily|weekly|monthly|yearly|regular) basis\b/gi, replacement: "$1" },
  { pattern: /\b(is|are|was|were) a testament to\b/gi, replacement: "$testament" },
];

/** What "is a testament to" becomes in each tense. */
export const TESTAMENT: Readonly<Record<string, string>> = {
  is: "shows", are: "show", was: "showed", were: "showed",
};

/** What "on a daily basis" becomes. */
export const BASIS: Readonly<Record<string, string>> = {
  daily: "daily", weekly: "weekly", monthly: "monthly", yearly: "yearly", regular: "regularly",
};

/** "many" needs a plural noun after it, so these are left alone. */
export const UNCOUNTABLE =
  /^\s+(?:\w+\s+)?(?:information|data|knowledge|research|work|equipment|software|content|evidence|advice|feedback|progress|time|money|experience|support|help|training|traffic|music|food|expertise|energy)\b/i;
