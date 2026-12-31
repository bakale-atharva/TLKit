# TLKit

A free, public toolkit. Each tool is a module. See [the design](docs/superpowers/specs/2026-12-31-tlkit-design.md) and [the phased plan](docs/superpowers/plans/2026-12-31-tlkit-v1.md).

## Conventions

- No `src` directory: `app/`, `components/`, `lib/`, `modules/` and `mcp/` sit at the repo root.
- Tests use Node's built-in runner (`node:test`, `node:assert/strict`), never Vitest. Put `name.test.ts` beside `name.ts`.
- Node runs those files directly, so any `.ts` file a test reaches imports other files by relative path with the extension (`./format.ts`), not through `@/`, and uses no JSX.
- Before a pull request: `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build`.
- Phase 0 is on `main`. Every later phase is its own branch and pull request, and every numbered pointer is its own commit.

## Design

The full reference is [docs/design-direction.md](docs/design-direction.md).

Design system: Datamatics (see docs/design-direction.md). Hard rules:
- Pure black/white. Greys only from the token scale. No accent hue, no gradients, no shadows, no blur.
- 1px hairlines separate everything: `border` between rows, `rule` around sections and frames.
- Corners: 2px max on controls, 0 on panels/dialogs/rows. Only people's avatars are round.
- Geist for words, Geist Mono (`data` utility) for every id, number, date, key and shortcut. Labels use `signal-label` (11px mono, 0.18em, uppercase).
- Page titles 64px / 0.95 / -0.04em / 600. Body 14px/24px.
- Emphasis = inversion (`inverted` utility) and only for the active path: focused/selected row, chosen segment, primary button, key block, tooltip, user's own chat message.
- Status tints are 7-9px marks only, always paired with a fill count or text. Destructive is the only warm colour and stays rare.
- Lists are full-width rows (40px, hover `tile`, focus inverts the whole row), grouped under `NAME / 04` labels. No cards for lists.
- Marks (gauges, priority bars, tick progress, activity bars) are rects in currentColor and come from real data only.
- Layout responds to `@container/main` widths, not viewport breakpoints.
- Motion: 120-200ms ease-out-expo, start from 60% opacity, never from 0. Live changes flash with the 480ms `animate-signal` difference-blend layer. Respect reduced motion.
- WCAG 2.2 AA in both themes; dark is default, light is the exact inversion.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
