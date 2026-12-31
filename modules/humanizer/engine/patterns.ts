/** A dash used as punctuation. Hyphens in words and number ranges such as 1990–2000 are not. */
export const DASH = /\s*—\s*|(?<=\S)\s+(?:–|--|-)\s+(?=\S)|(?<=[\p{L}\p{N}])--(?=\p{L})/gu;
