/** Never end a sentence, whatever follows. */
export const ALWAYS_CONTINUES = new Set([
  "dr", "mr", "mrs", "ms", "prof", "st", "vs", "e.g", "i.e", "cf", "al", "fig", "eq", "vol", "pp",
  "approx", "dept", "gen", "sen", "rep", "gov", "capt", "lt", "col", "sgt", "rev", "hon", "eds",
]);

/** End a sentence only when a capital letter follows. */
export const SOMETIMES_ENDS = new Set([
  "etc", "a.m", "p.m", "u.s", "u.k", "e.u", "inc", "ltd", "co", "corp", "jr", "sr", "b.c", "a.d",
  "jan", "feb", "mar", "apr", "jun", "jul", "aug", "sept", "sep", "oct", "nov", "dec",
]);

/** Abbreviations only in front of a number: "No. 5", "p. 12". */
export const BEFORE_NUMBER = new Set(["no", "p", "ch", "sec", "art", "nos"]);
