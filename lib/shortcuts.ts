export type KeyPress = {
  key: string;
  /** Cmd on a Mac, Ctrl elsewhere. */
  mod: boolean;
  alt: boolean;
  /** Focus is in a field that takes text. */
  typing: boolean;
  /** The visitor's setting: shortcuts without Cmd or Ctrl can be turned off. */
  singleKeys: boolean;
  /** G was pressed just before this key. */
  afterG: boolean;
};

export type ShortcutAction =
  | { type: "commands" }
  | { type: "help" }
  | { type: "prefix" }
  | { type: "home" }
  | { type: "agents" }
  | { type: "privacy" }
  | { type: "tool"; index: number }
  | { type: "move"; step: 1 | -1 };

/** What a key press means, or null when it is not a shortcut. */
export function readShortcut(press: KeyPress): ShortcutAction | null {
  const key = press.key.toLowerCase();
  if (press.alt) return null;
  if (press.mod) return key === "k" ? { type: "commands" } : null;
  if (press.typing || !press.singleKeys) return null;

  if (press.afterG) {
    if (key === "h") return { type: "home" };
    if (key === "a") return { type: "agents" };
    if (key === "p") return { type: "privacy" };
    if (/^[1-9]$/.test(key)) return { type: "tool", index: Number(key) - 1 };
    return null;
  }

  switch (key) {
    case "g":
      return { type: "prefix" };
    case "?":
      return { type: "help" };
    case "j":
      return { type: "move", step: 1 };
    case "k":
      return { type: "move", step: -1 };
    default:
      return null;
  }
}
