import data from "./default.json" with { type: "json" };
import type { VoiceProfile } from "./types.ts";

/** Atharva's voice, built by scripts/build-voice-profile.ts. Everyone starts with it. */
export const DEFAULT_VOICE = data as VoiceProfile;
