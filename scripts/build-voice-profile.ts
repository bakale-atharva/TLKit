/**
 * Builds the default voice from Atharva's own Claude Code chats.
 *
 *   node scripts/build-voice-profile.ts
 *
 * Runs only on Atharva's Mac. It reads the chats, never changes them, and
 * writes totals and words from a fixed list: no message text.
 */
import { createReadStream } from "node:fs";
import { glob, writeFile } from "node:fs/promises";
import { homedir } from "node:os";
import { join } from "node:path";
import { createInterface } from "node:readline";

import { learnVoice } from "../modules/humanizer/profile/learn.ts";
import { cleanMessage, typedText } from "./typed-messages.ts";

const OUTPUT = new URL("../modules/humanizer/profile/default.json", import.meta.url);

const messages = new Set<string>();
for await (const path of glob(join(homedir(), ".claude/projects/*/*.jsonl"))) {
  for await (const line of createInterface({ input: createReadStream(path) })) {
    const typed = typedText(line);
    const clean = typed === null ? null : cleanMessage(typed);
    if (clean !== null) messages.add(clean);
  }
}

if (messages.size === 0) {
  console.error("No typed messages found, so the profile was left as it was.");
  process.exit(1);
}

const voice = learnVoice([...messages].join("\n\n"));
await writeFile(OUTPUT, `${JSON.stringify(voice, null, 2)}\n`);
console.log(`Learned from ${messages.size} messages. Review modules/humanizer/profile/default.json.`);
