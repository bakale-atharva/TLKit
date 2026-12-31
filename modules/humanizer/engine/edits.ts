import type { Edit, Family, Range } from "./types.ts";

/** A replacement in the text of one pass. */
export type Change = { range: Range; after: string; reason: string; family: Family };

export type Placed = Edit & {
  /** Where the replacement sits in the edited text. */
  placed: Range;
};

/** Applies edits that do not overlap, and says where each one landed. */
export function applyEdits(input: string, edits: readonly Edit[]): { text: string; edits: Placed[] } {
  let text = "";
  let at = 0;
  const placed = [...edits]
    .sort((a, b) => a.range.start - b.range.start)
    .map((edit) => {
      text += input.slice(at, edit.range.start);
      const start = text.length;
      text += edit.after;
      at = edit.range.end;
      return { ...edit, placed: { start, end: text.length } };
    });
  return { text: text + input.slice(at), edits: placed };
}

const touches = (a: Range, b: Range) => a.start <= b.end && b.start <= a.end;

/**
 * Adds a later pass's changes to the edits so far, so that every edit still
 * points at the original text. Changes that touch an earlier edit join it.
 */
export function mergeChanges(input: string, edits: readonly Edit[], changes: readonly Change[]): Edit[] {
  const { text, edits: placed } = applyEdits(input, edits);

  /** Maps a position in the edited text, outside every edit, back to the original. */
  const toInput = (position: number) => {
    let shift = 0;
    for (const edit of placed) {
      if (edit.placed.end > position) break;
      shift = edit.range.end - edit.placed.end;
    }
    return position + shift;
  };

  const groups: { range: Range; edits: Placed[]; changes: Change[] }[] = [];
  const parts = [
    ...placed.map((edit) => ({ range: edit.placed, edit, change: undefined })),
    ...changes.map((change) => ({ range: change.range, edit: undefined, change })),
  ].sort((a, b) => a.range.start - b.range.start || a.range.end - b.range.end);

  for (const { range, edit, change } of parts) {
    let group = groups.at(-1);
    if (group === undefined || !touches(group.range, range)) {
      group = { range: { ...range }, edits: [], changes: [] };
      groups.push(group);
    }
    group.range.end = Math.max(group.range.end, range.end);
    if (edit !== undefined) group.edits.push(edit);
    if (change !== undefined) group.changes.push(change);
  }

  return groups
    .map(({ range, edits: own, changes: added }) => {
      let after = "";
      let at = range.start;
      for (const change of added) {
        after += text.slice(at, change.range.start) + change.after;
        at = change.range.end;
      }
      after += text.slice(at, range.end);

      const first = own[0];
      const last = own.at(-1);
      const start =
        first !== undefined && first.placed.start === range.start ? first.range.start : toInput(range.start);
      const end = last !== undefined && last.placed.end === range.end ? last.range.end : toInput(range.end);
      return {
        id: 0,
        range: { start, end },
        before: input.slice(start, end),
        after,
        reasons: [...new Set([...own.flatMap((edit) => edit.reasons), ...added.map((change) => change.reason)])],
        families: [...new Set([...own.flatMap((edit) => edit.families), ...added.map((change) => change.family)])],
      };
    })
    .filter((edit) => edit.before !== edit.after)
    .map((edit, index) => ({ ...edit, id: index + 1 }));
}
