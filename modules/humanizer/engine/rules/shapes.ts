import { FIRST_PERSON } from "../lexicon/phrasing.ts";
import type { Candidate, Sentence, Term } from "../types.ts";
import { capitalise, endsInClause, headNoun, isClause, isFiniteVerb, type Rule } from "./shared.ts";

/** Longest remark that can still end in ", though." */
const SHORT_REMARK = 8;
const MIN_LEFT_WORDS = 4;
const SHORTEST_TO_SPLIT = 10;

function firstPerson(verb: string): string {
  if (Object.hasOwn(FIRST_PERSON, verb)) return FIRST_PERSON[verb];
  if (/ies$/.test(verb)) return `${verb.slice(0, -3)}y`;
  if (/(?:ss|sh|ch|x|zz)es$/.test(verb)) return verb.slice(0, -2);
  return verb.replace(/s$/, "");
}

const isThirdPerson = (term: Term) => term.tags.has("PresentTense") && /[^s]s$/.test(term.lower);

/** Breaks up the long sentence shapes that written English likes and speech avoids. */
export const shapes: Rule = ({ text, sentences, preset }) => {
  if (preset.formal) return [];
  const candidates: Candidate[] = [];
  const between = (a: Term, b: Term) => text.slice(a.range.end, b.range.start);
  const add = (start: number, end: number, after: string, reason: string) =>
    candidates.push({ family: "rhythm", range: { start, end }, replacements: [after], reason, confidence: 0.82 });

  const remark = (sentence: Sentence, i: number) => {
    const { terms, range } = sentence;
    const tail = terms.slice(i + 1);
    if (i < MIN_LEFT_WORDS || between(terms[i - 1], terms[i]) !== ", " || !isClause(tail)) return;
    if (text.slice(tail[0].range.start, range.end).includes(":")) return;
    if (!terms.slice(0, i).some(isFiniteVerb)) return;
    const start = terms[i - 1].range.end;
    const rest = text.slice(tail[0].range.start, range.end - 1);
    const short = tail.length <= SHORT_REMARK && !rest.includes(",");
    add(start, range.end, short ? `. ${capitalise(rest)}, though.` : `. But ${rest}.`, "Gives the second thought its own sentence");
  };

  for (const sentence of sentences) {
    const { terms, range, words } = sentence;
    if (sentence.blockKind !== "paragraph" || !/[^.]\.$/.test(sentence.text)) continue;

    // "Because X, Y." -> "X, so Y."
    if (/^(?:because|since)$/.test(terms[0].lower) && sentence.text.split(",").length === 2) {
      const i = terms.findIndex((term, at) => at > 0 && between(terms[at - 1], term) === ", ");
      if (i > 3 && !/\bso\b/.test(sentence.text) && isClause(terms.slice(1, i)) && isClause(terms.slice(i)) && terms.slice(1, i).some((term) => term.tags.has("PresentTense"))) {
        const first = text.slice(terms[1].range.start, terms[i - 1].range.end);
        add(range.start, terms[i].range.start, `${capitalise(first)}, so `, "Puts the reason first, the way people talk");
        continue;
      }
    }

    if (words < SHORTEST_TO_SPLIT) continue;
    for (let i = MIN_LEFT_WORDS; i < terms.length - 2; i++) {
      const term = terms[i];
      if (term.lower === "though" || term.lower === "although") remark(sentence, i);

      // "I'm Sam, a developer who builds apps." -> "I'm Sam, a developer. I build apps."
      if (term.lower === "who" && /^I(?:['’]m| am) /.test(sentence.text) && isThirdPerson(terms[i + 1])) {
        const left = text.slice(range.start, term.range.start);
        const alone = !/\b(?:for|with|to|of) /.test(left) && !terms.some((other, at) => at > i + 1 && isThirdPerson(other) && /^(?:and|also|then)$/.test(terms[at - 1].lower));
        if (alone && between(terms[i - 1], term) === " ") {
          add(terms[i - 1].range.end, terms[i + 1].range.end, `. I ${firstPerson(terms[i + 1].lower)}`, "Says what you do in its own sentence");
        }
      }

      // "... a web form with no booking tool." -> "... a web form. There's no booking tool."
      if (term.lower === "with" && terms[i + 1].lower === "no" && terms[i - 1].lower !== "along" && endsInClause(terms.slice(0, i), text)) {
        const tail = text.slice(terms[i + 1].range.end, range.end);
        if (/,|\b(?:and|but|found)\b/.test(tail) || terms.slice(i + 2, -1).some(isFiniteVerb)) continue;
        if (!/^,? $/.test(between(terms[i - 1], term))) continue;
        add(terms[i - 1].range.end, terms[i + 1].range.end, headNoun(terms, i + 2)?.tags.has("Plural") ? ". There are no" : ". There's no", "Gives the missing thing its own sentence");
      }
    }
  }
  return candidates;
};
