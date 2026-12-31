/** "do not" -> "don't". The verb is matched in lower case. */
export const NEGATIVE_CONTRACTIONS: Readonly<Record<string, string>> = {
  is: "isn't", are: "aren't", was: "wasn't", were: "weren't",
  do: "don't", does: "doesn't", did: "didn't",
  has: "hasn't", have: "haven't", had: "hadn't",
  will: "won't", would: "wouldn't", can: "can't", could: "couldn't", should: "shouldn't",
};

/** Pronoun + verb pairs that contract safely. "she has" and "he had" are left out: 's and 'd are ambiguous. */
export const PRONOUN_CONTRACTIONS: Readonly<Record<string, Readonly<Record<string, string>>>> = {
  i: { am: "'m", have: "'ve", will: "'ll" },
  you: { are: "'re", have: "'ve", will: "'ll" },
  we: { are: "'re", have: "'ve", will: "'ll" },
  they: { are: "'re", have: "'ve", will: "'ll" },
  he: { is: "'s", will: "'ll" },
  she: { is: "'s", will: "'ll" },
  it: { is: "'s", will: "'ll" },
  that: { is: "'s" },
  there: { is: "'s" },
  what: { is: "'s" },
};

/** Words already contracted. Possessives such as "team's" do not count. */
export const CONTRACTED =
  /^(?:(?:i|you|we|they|he|she|it)'(?:m|re|ve|ll|s|d)|(?:that|there|what|who|here|where|how|let)'s|(?:is|are|was|were|do|does|did|has|have|had|wo|would|ca|could|should|must|ai|need)n't)$/;
