/** Counts in labels are always at least two digits: `EDITS / 04`. */
export function padCount(count: number): string {
  return String(count).padStart(2, "0");
}
