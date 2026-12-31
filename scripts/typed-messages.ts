type UserRecord = {
  type?: string;
  promptSource?: string;
  isMeta?: boolean;
  isSidechain?: boolean;
  isCompactSummary?: boolean;
  mayNotBeTyped?: boolean;
  toolUseResult?: unknown;
  origin?: { kind?: string };
  message?: { content?: string | { type: string; text?: string }[] };
};

/** The text of one chat log line, or null when a person did not type it. */
export function typedText(line: string): string | null {
  let record: UserRecord;
  try {
    record = JSON.parse(line) as UserRecord;
  } catch {
    return null;
  }
  if (
    record.type !== "user" ||
    record.promptSource !== "sdk" ||
    record.isMeta ||
    record.isSidechain ||
    record.isCompactSummary ||
    record.mayNotBeTyped ||
    record.toolUseResult !== undefined ||
    (record.origin?.kind !== undefined && record.origin.kind !== "human")
  ) {
    return null;
  }
  const content = record.message?.content;
  if (typeof content === "string") return content;
  if (!Array.isArray(content) || content.some((part) => part.type === "tool_result")) return null;
  const text = content.flatMap((part) => (part.type === "text" ? [part.text ?? ""] : [])).join("\n");
  return text === "" ? null : text;
}

const MAX_WORDS = 150;

/** A message holding any of these is dropped whole. */
const UNSAFE = [
  /https?:\/\/|www\./i,
  /[\w.+-]+@[\w-]+\.\w+/,
  // Long unbroken strings with a digit: keys, tokens, hashes, ids.
  /(?=[\w-]*\d)[\w-]{20,}/,
  /(?:^|\s)[~.]?\/[\w.-]+\/[\w./-]*/,
  /^\s*\//,
  /^\s*attached\b|\[(?:image|file|attachment)\b/im,
];

/** The prose in a message, or null when none of it is safe to count. */
export function cleanMessage(message: string): string | null {
  const text = message
    .replace(/<([\w-]+)\b[^>]*>[\s\S]*?<\/\1>/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/```[\s\S]*?(?:```|$)/g, "")
    .replace(/`[^`\n]*`/g, " ")
    .replace(/[ \t]+/g, " ")
    .replace(/\s*\n\s*/g, "\n")
    .trim();
  if (text === "" || UNSAFE.some((pattern) => pattern.test(text))) return null;
  if (text.split(/\s+/).length > MAX_WORDS) return null;
  return text;
}
