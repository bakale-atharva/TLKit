import { useSyncExternalStore } from "react";
import { DEFAULT_VOICE } from "./default.ts";
import type { VoiceProfile } from "./types.ts";
import { parseVoiceProfileJson, type ProfileValidationResult } from "./validate.ts";

export const VOICE_STORAGE_KEY = "tlkit:voice-profile";
const VOICE_CHANGED_EVENT = "tlkit:voice-profile-changed";

export type StoredVoice = {
  profile: VoiceProfile;
  source: "default" | "custom";
};

const DEFAULT_ENTRY: StoredVoice = { profile: DEFAULT_VOICE, source: "default" };

let fallbackRaw: string | null = null;
let cachedRaw: string | null | undefined;
let cachedEntry: StoredVoice = DEFAULT_ENTRY;

function readRaw(): string | null {
  try {
    return localStorage.getItem(VOICE_STORAGE_KEY);
  } catch {
    return fallbackRaw;
  }
}

export function readStoredVoice(): StoredVoice {
  const raw = readRaw();
  if (raw === cachedRaw) return cachedEntry;
  cachedRaw = raw;
  if (raw === null) {
    cachedEntry = DEFAULT_ENTRY;
    return cachedEntry;
  }
  const checked = parseVoiceProfileJson(raw);
  cachedEntry = checked.ok ? { profile: checked.profile, source: "custom" } : DEFAULT_ENTRY;
  return cachedEntry;
}

export function saveVoiceProfile(profile: VoiceProfile): void {
  const raw = JSON.stringify(profile);
  fallbackRaw = raw;
  try {
    localStorage.setItem(VOICE_STORAGE_KEY, raw);
  } catch {
    // `fallbackRaw` keeps the profile for this session.
  }
  cachedRaw = raw;
  cachedEntry = { profile, source: "custom" };
  window.dispatchEvent(new Event(VOICE_CHANGED_EVENT));
}

export function importVoiceProfile(raw: string): ProfileValidationResult {
  const checked = parseVoiceProfileJson(raw);
  if (checked.ok) saveVoiceProfile(checked.profile);
  return checked;
}

export function resetVoiceProfile(): void {
  fallbackRaw = null;
  try {
    localStorage.removeItem(VOICE_STORAGE_KEY);
  } catch {
    // Ignore storage errors on reset.
  }
  cachedRaw = null;
  cachedEntry = DEFAULT_ENTRY;
  window.dispatchEvent(new Event(VOICE_CHANGED_EVENT));
}

function subscribe(notify: () => void): () => void {
  window.addEventListener("storage", notify);
  window.addEventListener(VOICE_CHANGED_EVENT, notify);
  return () => {
    window.removeEventListener("storage", notify);
    window.removeEventListener(VOICE_CHANGED_EVENT, notify);
  };
}

export function useVoiceProfile(): StoredVoice {
  return useSyncExternalStore(subscribe, readStoredVoice, () => DEFAULT_ENTRY);
}
