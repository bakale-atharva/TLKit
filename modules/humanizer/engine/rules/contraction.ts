import { countContracted, findContractions } from "../contractions.ts";
import { isLocked, type Rule } from "./shared.ts";

/** Adds contractions until the text uses them about as often as the voice does. */
export const contraction: Rule = ({ sentences, locks, preset, voice }) => {
  if (!preset.contractions) return [];
  const open = sentences.flatMap(findContractions).filter(({ range }) => !isLocked(range, locks));
  const used = sentences.reduce((sum, sentence) => sum + countContracted(sentence), 0);
  const needed = Math.min(
    open.length,
    Math.round(voice.contractionRate * (open.length + used)) - used,
  );
  // Spread evenly, so they do not all land in the first paragraph.
  return Array.from({ length: Math.max(0, needed) }, (_, i) => {
    const { range, replacement } = open[Math.floor((i * open.length) / needed)];
    return {
      family: "contraction",
      range,
      replacements: [replacement],
      reason: "Contracted, as people do when they speak",
      confidence: 0.8,
    };
  });
};
