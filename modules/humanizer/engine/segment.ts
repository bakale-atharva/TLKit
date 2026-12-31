import nlp from "compromise/two";
import { ALWAYS_CONTINUES, BEFORE_NUMBER, SOMETIMES_ENDS } from "./lexicon/abbreviations.ts";
import type { BlockKind, Range, Sentence, Term } from "./types.ts";

export type Block = { kind: BlockKind; range: Range };

const FENCE = /^\s*(```+|~~~+)/;
const LIST_MARKER = /^\s*(?:[-*+•]|\d{1,3}[.)])\s+(?:\[[ xX]\]\s+)?/;
const RULE_OR_UNDERLINE = /^\s*(?:=+|-{2,}|\*{3,}|_{3,}|(?:[-*_]\s+){2,}[-*_])\s*$/;
const NOT_PROSE = /^\s*(?:#{1,6}\s|>|\||<\/?[a-zA-Z!])/;
const CODE_LIKE = /^(?: {4}|\t).*(?:[{};]|=>|\(\)|\s=\s)/;

/** The parts of the text that are prose. Headings, code, tables, quotes and HTML are left out. */
export function findBlocks(text: string): Block[] {
  const lines: Range[] = [];
  for (const match of text.matchAll(/[^\r\n]*(?:\r\n|\n|\r|$)/g)) {
    if (match[0] === "" && match.index === text.length) break;
    const content = match[0].replace(/[\r\n]+$/, "");
    lines.push({ start: match.index, end: match.index + content.length });
  }
  const read = (line: Range | undefined) =>
    line === undefined ? "" : text.slice(line.start, line.end);

  const blocks: Block[] = [];
  let fence: string | null = null;
  let previousJoins = false;

  let first = 0;
  if (read(lines[0]).trim() === "---") {
    const close = lines.findIndex((line, i) => i > 0 && read(line).trim() === "---");
    if (close !== -1) first = close + 1;
  }

  for (let i = first; i < lines.length; i++) {
    const line = read(lines[i]);
    const marker = line.match(FENCE)?.[1];
    if (fence !== null) {
      if (marker !== undefined && marker.startsWith(fence)) fence = null;
      continue;
    }
    if (marker !== undefined) {
      fence = marker;
      previousJoins = false;
      continue;
    }

    const underlined = line.trim() !== "" && /^\s*(?:=+|-{2,})\s*$/.test(read(lines[i + 1]));
    if (
      line.trim() === "" ||
      underlined ||
      RULE_OR_UNDERLINE.test(line) ||
      NOT_PROSE.test(line) ||
      CODE_LIKE.test(line)
    ) {
      previousJoins = false;
      continue;
    }

    const bullet = line.match(LIST_MARKER)?.[0];
    const lead = bullet?.length ?? line.length - line.trimStart().length;
    const range = { start: lines[i].start + lead, end: lines[i].start + line.trimEnd().length };
    if (range.start >= range.end) continue;

    // A wrapped line continues in lower case; anything else starts afresh.
    const last = blocks.at(-1);
    if (bullet === undefined && previousJoins && last !== undefined && /^[a-z(]/.test(line.trimStart())) {
      last.range.end = range.end;
    } else {
      blocks.push({ kind: bullet === undefined ? "paragraph" : "list", range });
    }
    previousJoins = !/[.!?:,;]["'”’)*_]*$/.test(line.trimEnd());
  }
  return blocks;
}

const SENTENCE_END = /(?:[.!?]+|…)["'”’)\]*_]*(?=\s|$)/g;

export function splitSentences(text: string, within: Range): Range[] {
  const part = text.slice(within.start, within.end);
  const ranges: Range[] = [];
  let start = 0;

  const push = (end: number) => {
    const raw = part.slice(start, end);
    const lead = raw.length - raw.trimStart().length;
    if (raw.trim() !== "") {
      ranges.push({
        start: within.start + start + lead,
        end: within.start + start + raw.trimEnd().length,
      });
    }
    start = end;
  };

  for (const match of part.matchAll(SENTENCE_END)) {
    const end = match.index + match[0].length;
    const next = part.slice(end).trimStart().charAt(0);
    if (/\p{Ll}/u.test(next)) continue;

    if (/^\.(?!\.)/.test(match[0])) {
      const word = part.slice(start, match.index).match(/[\p{L}.]+$/u)?.[0] ?? "";
      const lower = word.toLowerCase();
      if (ALWAYS_CONTINUES.has(lower)) continue;
      if (/^\p{Lu}$/u.test(word) && word !== "I" && next !== "") continue;
      if (BEFORE_NUMBER.has(lower) && /\d/.test(next)) continue;
      if (SOMETIMES_ENDS.has(lower) && next !== "" && !/[\p{Lu}"“]/u.test(next)) continue;
    }
    push(end);
  }
  push(part.length);
  return ranges;
}

function readTerms(text: string, offset: number): Term[] {
  const parsed = nlp(text).json() as {
    terms: { text: string; pre: string; post: string; tags: string[] }[];
  }[];
  const terms: Term[] = [];
  let at = offset;
  for (const { terms: words } of parsed) {
    for (const word of words) {
      const start = at + word.pre.length;
      const end = start + word.text.length;
      at = end + word.post.length;
      if (word.text !== "") {
        const lower = word.text.toLowerCase().replaceAll("’", "'");
        terms.push({ text: word.text, lower, range: { start, end }, tags: new Set(word.tags) });
      } else if (terms.length > 0) {
        // The silent half of a contraction: "can't" is read as "can" + "not".
        const previous = terms[terms.length - 1];
        previous.tags = new Set([...previous.tags, ...word.tags]);
      }
    }
  }
  return terms;
}

export function readSentences(text: string): Sentence[] {
  return findBlocks(text).flatMap(({ kind, range }, block) =>
    splitSentences(text, range).map((sentence) => ({ kind, block, sentence })),
  ).map(({ kind, block, sentence }, index) => {
    const content = text.slice(sentence.start, sentence.end);
    const terms = readTerms(content, sentence.start);
    return {
      number: index + 1,
      block,
      blockKind: kind,
      range: sentence,
      text: content,
      terms,
      words: countWords(content),
    };
  });
}

/** Counts what a person would call words: "don't", "e-mail" and "3.5" are one each. */
export function countWords(text: string): number {
  return text.match(/[\p{L}\p{N}]+(?:['’.,/-][\p{L}\p{N}]+)*/gu)?.length ?? 0;
}
