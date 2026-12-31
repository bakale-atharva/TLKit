# TLKit

A free, public toolkit replacing utilities companies charge for. Each tool is a self-contained module sharing the Datamatics interface and an MCP server for agents.

## What it does

- **Humanizer (`/tools/humanizer`, `HUM`):** Rewrites stiff prose using deterministic rules and a voice profile — no AI model involved. Every number, unit, date, name, quote, citation, URL, code span, negation, and qualifier is locked before editing and verified afterward. Every edit is underlined with its reason and individual undo.
- **Voice profiles:** Runs on Atharva's public default profile out of the box, or learns from samples you paste in your browser and immediately discards the sample text. Supports JSON export, strict schema import, and reset.
- **MCP server:** Exposes `humanizer_rewrite` and `humanizer_check` over local stdio (`mcp/stdio.ts`) and hosted Streamable HTTP (`/api/mcp`). See `/agents` inside the app for copyable client configs.
- **Optional sign-in:** Works completely signed out and even when Clerk keys are absent. When Clerk is configured and you sign in, only your validated voice profile JSON (6 KB max) syncs across browsers.

## Limits

- **English plain text or Markdown only**, capped at **50,000 characters** per run.
- **No paragraph-level rewriting or fact invention.** Rules simplify wording, contractions, dashes, trailing clauses, and sentence rhythm; vague claims, unnamed sources, chat leftovers, contrast set-ups, and repeated triads are flagged for you to fix.
- **No detector claims.** TLKit does not promise to bypass AI detectors.
- **Short voice samples (< 300 words)** lean proportionally on the built-in default voice until you provide more writing.
- **Hosted MCP sends text to the server.** While the website runs humanization and voice learning entirely in your browser, calling `/api/mcp` sends the tool's input text to the server (processed in memory with logging/telemetry disabled). Use the browser app or `node mcp/stdio.ts` if you want drafts to stay on your machine.
- **Account sync cap:** Synced voice profiles are strictly validated against the fixed allowlist and capped at **6 KB**.

## Local development

```bash
pnpm install
pnpm dev
```

Open `http://localhost:3000`.

### Checks

```bash
pnpm lint
pnpm build
```

### Local MCP (stdio)

```bash
pnpm mcp:stdio
# or: node mcp/stdio.ts
```

## Optional Clerk sync

TLKit runs without any environment variables; sign-in controls stay hidden unless Clerk keys are set:

```bash
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=...
CLERK_SECRET_KEY=...
```

## How to add a module

1. **Create the module folder** at `modules/<slug>/` with your engine/components and, if applicable, `modules/<slug>/mcp.ts` exporting `register<Name>Tools(server)`. Files imported by `mcp/` or `scripts/` must use relative `.ts` imports (no `@/` alias) and no JSX so Node can run them directly.
2. **Register it** in `modules/registry.ts` (`slug`, `code`, `name`, `description`, `status`). The home page, sidebar, and command palette (`Cmd+K`) read from this list automatically.
3. **Add the route** at `app/tools/<slug>/page.tsx` using the Datamatics tokens and rules in `docs/design-direction.md`.
4. **Wire MCP tools** (if any) into `mcp/register.ts` so both `mcp/stdio.ts` and `/api/mcp` expose them.
