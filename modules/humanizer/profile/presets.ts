import type { Preset } from "../engine/types.ts";
import { mixVoices } from "./learn.ts";
import type { VoiceProfile } from "./types.ts";

export type PresetSettings = {
  label: string;
  /** How strongly the voice applies, 0 to 1. */
  strength: number;
  contractions: boolean;
  /** Formal writing keeps "Moreover" and "In conclusion", and avoids casual words. */
  formal: boolean;
  keepsGreetings: boolean;
  editsLists: boolean;
  /** Dashes allowed whatever the voice says. */
  spareDashes: number;
  note?: string;
};

export const PRESETS: Readonly<Record<Preset, PresetSettings>> = {
  posts: {
    label: "Posts",
    strength: 0.8,
    contractions: true,
    formal: false,
    keepsGreetings: false,
    editsLists: true,
    spareDashes: 0,
  },
  emails: {
    label: "Emails",
    strength: 0.8,
    contractions: true,
    formal: false,
    keepsGreetings: true,
    editsLists: true,
    spareDashes: 0,
  },
  articles: {
    label: "Articles",
    strength: 0.5,
    contractions: true,
    formal: false,
    keepsGreetings: false,
    editsLists: false,
    spareDashes: 1,
  },
  college: {
    label: "College",
    strength: 0.25,
    contractions: false,
    formal: true,
    keepsGreetings: false,
    editsLists: true,
    spareDashes: 1,
    note: "Follow your college's rules on AI and editing tools.",
  },
};

export const PRESET_NAMES = Object.keys(PRESETS) as [Preset, ...Preset[]];

/** Ordinary edited prose, which the voice is mixed into. */
const NEUTRAL: VoiceProfile = {
  version: 1,
  words: 0,
  sentences: 0,
  sentenceLength: { mean: 18, sd: 8 },
  contractionRate: 0.5,
  dashRate: 0.03,
  openers: {},
  plainWords: {},
};

export function voiceFor(profile: VoiceProfile, preset: PresetSettings): VoiceProfile {
  return mixVoices(profile, NEUTRAL, preset.strength);
}
