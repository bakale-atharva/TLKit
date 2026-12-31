/** Base, "-s", "-ing", past, and past participle. */
export type VerbForms = readonly [string, string, string, string, string];

export const PLAIN_VERBS = {
  use: ["use", "uses", "using", "used", "used"],
  show: ["show", "shows", "showing", "showed", "shown"],
  improve: ["improve", "improves", "improving", "improved", "improved"],
  raise: ["raise", "raises", "raising", "raised", "raised"],
  build: ["build", "builds", "building", "built", "built"],
  encourage: ["encourage", "encourages", "encouraging", "encouraged", "encouraged"],
  support: ["support", "supports", "supporting", "supported", "supported"],
  strengthen: ["strengthen", "strengthens", "strengthening", "strengthened", "strengthened"],
  simplify: ["simplify", "simplifies", "simplifying", "simplified", "simplified"],
  start: ["start", "starts", "starting", "started", "started"],
  try: ["try", "tries", "trying", "tried", "tried"],
  explain: ["explain", "explains", "explaining", "explained", "explained"],
  get: ["get", "gets", "getting", "got", "got"],
  win: ["win", "wins", "winning", "won", "won"],
  "find out": ["find out", "finds out", "finding out", "found out", "found out"],
  "look into": ["look into", "looks into", "looking into", "looked into", "looked into"],
  "help with": ["help with", "helps with", "helping with", "helped with", "helped with"],
} satisfies Record<string, VerbForms>;

export type PlainVerb = keyof typeof PLAIN_VERBS;

const regular = (base: string): VerbForms => {
  const stem = base.endsWith("e") ? base.slice(0, -1) : base;
  const past = `${stem}ed`;
  return [base, `${base}s`, `${stem}ing`, past, past];
};

/** Showy verbs. `after` holds the words that must follow, which are replaced too. */
export const SHOWY_VERBS: readonly {
  forms: VerbForms;
  after?: string;
  replacements: readonly PlainVerb[];
}[] = [
  { forms: regular("leverage"), replacements: ["use"] },
  { forms: regular("utilize"), replacements: ["use"] },
  { forms: regular("utilise"), replacements: ["use"] },
  { forms: regular("harness"), replacements: ["use"] },
  { forms: regular("facilitate"), replacements: ["help with", "support"] },
  { forms: regular("underscore"), replacements: ["show"] },
  { forms: regular("showcase"), replacements: ["show"] },
  { forms: regular("foster"), replacements: ["encourage", "build"] },
  { forms: regular("bolster"), replacements: ["strengthen", "support"] },
  { forms: regular("enhance"), replacements: ["improve"] },
  { forms: regular("elevate"), replacements: ["improve", "raise"] },
  { forms: regular("streamline"), replacements: ["simplify"] },
  { forms: regular("garner"), replacements: ["get", "win"] },
  { forms: ["commence", "commences", "commencing", "commenced", "commenced"], replacements: ["start"] },
  { forms: regular("endeavor"), replacements: ["try"] },
  { forms: regular("endeavour"), replacements: ["try"] },
  { forms: regular("ascertain"), replacements: ["find out"] },
  { forms: regular("elucidate"), replacements: ["explain"] },
  { forms: regular("delve"), after: "into", replacements: ["look into"] },
  { forms: regular("embark"), after: "on", replacements: ["start"] },
];

/** Showy adjectives, adverbs and nouns. */
export const SHOWY_WORDS: Readonly<Record<string, readonly string[]>> = {
  pivotal: ["key", "important"],
  crucial: ["important", "key"],
  robust: ["strong", "solid"],
  seamless: ["smooth", "easy"],
  seamlessly: ["smoothly", "easily"],
  comprehensive: ["full", "complete", "detailed"],
  multifaceted: ["complex"],
  intricate: ["complex", "detailed"],
  meticulous: ["careful"],
  meticulously: ["carefully"],
  myriad: ["many"],
  numerous: ["many"],
  utilization: ["use"],
  utilisation: ["use"],
};

/** Set terms where the showy word is the correct one. */
export const TERMS_OF_ART: Readonly<Record<string, ReadonlySet<string>>> = {
  robust: new Set(["standard", "regression", "estimator", "estimators", "estimation", "statistics"]),
  comprehensive: new Set(["school", "schools", "insurance", "income", "cover"]),
  numerous: new Set([]),
};

/** Too casual for college writing. */
export const CASUAL = new Set(["get", "win", "big", "easy", "easily"]);
