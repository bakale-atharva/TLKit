import { useSyncExternalStore } from "react";

// WCAG 2.1.4: people who dictate or press keys by accident need to turn single-key shortcuts off.
const STORAGE_KEY = "tlkit:single-keys";
const CHANGED = "tlkit:single-keys-changed";

// Holds the choice for this visit when the browser blocks storage.
let fallback = true;

function read(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEY) !== "off";
  } catch {
    return fallback;
  }
}

function subscribe(notify: () => void): () => void {
  window.addEventListener("storage", notify);
  window.addEventListener(CHANGED, notify);
  return () => {
    window.removeEventListener("storage", notify);
    window.removeEventListener(CHANGED, notify);
  };
}

export function setSingleKeys(on: boolean): void {
  fallback = on;
  try {
    localStorage.setItem(STORAGE_KEY, on ? "on" : "off");
  } catch {
    // `fallback` already has it.
  }
  window.dispatchEvent(new Event(CHANGED));
}

export function useSingleKeys(): boolean {
  return useSyncExternalStore(subscribe, read, () => true);
}
