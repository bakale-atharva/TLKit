import type { McpServer } from "@modelcontextprotocol/server";
import { z } from "zod";
import { humanize, MAX_CHARACTERS, review } from "./engine/index.ts";
import { DEFAULT_VOICE } from "./profile/default.ts";
import { leanOn } from "./profile/learn.ts";
import { PRESET_NAMES } from "./profile/presets.ts";
import type { VoiceProfile } from "./profile/types.ts";
import { validateVoiceProfile } from "./profile/validate.ts";

function resolveProfile(raw: unknown): { ok: true; profile: VoiceProfile } | { ok: false; error: string } {
  if (raw === undefined) return { ok: true, profile: DEFAULT_VOICE };
  const checked = validateVoiceProfile(raw);
  if (!checked.ok) return checked;
  return { ok: true, profile: leanOn(checked.profile, DEFAULT_VOICE) };
}

function validateText(text: string): string | null {
  if (text.trim().length === 0) return "Input text cannot be empty.";
  if (text.length > MAX_CHARACTERS) {
    return `Input text exceeds the ${MAX_CHARACTERS.toLocaleString("en-US")} character limit (received ${text.length.toLocaleString("en-US")}).`;
  }
  return null;
}

const READ_ONLY_ANNOTATIONS = {
  readOnlyHint: true,
  destructiveHint: false,
  idempotentHint: true,
  openWorldHint: false,
} as const;

export function registerHumanizerTools(server: McpServer): void {
  server.registerTool(
    "humanizer_rewrite",
    {
      title: "Humanize text",
      description:
        "Rewrite stiff prose into natural writing using deterministic rules and a voice profile while keeping every number, name, date, quote, citation, negation, and qualifier intact. Returns JSON with output, edits (with reasons), remaining flags, and fact-check stats. Use humanizer_check to inspect without rewriting. Maximum 50,000 characters.",
      inputSchema: z.object({
        text: z.string().describe("Plain text or Markdown to rewrite (1 to 50,000 characters)."),
        preset: z
          .enum(PRESET_NAMES)
          .default("posts")
          .describe("Writing preset: posts, emails, articles, or college."),
        profile: z
          .unknown()
          .optional()
          .describe("Optional VoiceProfile JSON object. Defaults to Atharva's public voice."),
      }),
      annotations: READ_ONLY_ANNOTATIONS,
    },
    async ({ text, preset, profile }) => {
      const textError = validateText(text);
      if (textError !== null) {
        return { isError: true, content: [{ type: "text", text: textError }] };
      }
      const resolved = resolveProfile(profile);
      if (!resolved.ok) {
        return { isError: true, content: [{ type: "text", text: `Invalid profile: ${resolved.error}` }] };
      }
      const result = humanize(text, { preset, profile: resolved.profile });
      return { content: [{ type: "text", text: JSON.stringify(result, null, 2) }] };
    },
  );

  server.registerTool(
    "humanizer_check",
    {
      title: "Check prose for AI patterns",
      description:
        "Inspect plain text or Markdown for flags (vague claims, unnamed sources, chat leftovers, contrast set-ups, lists of three) and suggested edits without rewriting the text. Returns JSON with flags, suggestedEdits, sentenceWords, and facts. Use humanizer_rewrite to produce rewritten text. Maximum 50,000 characters.",
      inputSchema: z.object({
        text: z.string().describe("Plain text or Markdown to inspect (1 to 50,000 characters)."),
        preset: z
          .enum(PRESET_NAMES)
          .default("posts")
          .describe("Writing preset used to evaluate suggested edits."),
        profile: z
          .unknown()
          .optional()
          .describe("Optional VoiceProfile JSON object. Defaults to Atharva's public voice."),
      }),
      annotations: READ_ONLY_ANNOTATIONS,
    },
    async ({ text, preset, profile }) => {
      const textError = validateText(text);
      if (textError !== null) {
        return { isError: true, content: [{ type: "text", text: textError }] };
      }
      const resolved = resolveProfile(profile);
      if (!resolved.ok) {
        return { isError: true, content: [{ type: "text", text: `Invalid profile: ${resolved.error}` }] };
      }
      const inspected = review(text);
      const { edits } = humanize(text, { preset, profile: resolved.profile });
      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(
              {
                flags: inspected.flags,
                suggestedEdits: edits,
                sentenceWords: inspected.sentenceWords,
                facts: inspected.facts,
              },
              null,
              2,
            ),
          },
        ],
      };
    },
  );
}
