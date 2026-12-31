# TLKit v1: design

Build order and checks: [phased plan](../plans/2026-12-31-tlkit-v1.md).

## Context
TLKit is a free toolkit replacing things companies charge for. More modules will follow; the first is a text humanizer. The folder is empty and not yet a git repo.

Research: paid humanizers are often an LLM plus a prompt, and they commonly damage facts (11 of 11 tools changed or dropped a number, name, date or quote in 35-65% of documents containing one, arXiv 2611.00359).

**Outcome:** paste text, get an edited version that sounds like Atharva by default, or like the person using it once they add their own samples, with facts intact and every change visible. The app is public: anyone can use every tool free, with no account.

## Decisions
Chosen by the user:
- No AI model in this tool. Rules plus statistics learned from real writing.
- Public and free. Sign-in is optional and only syncs the voice profile across devices.
- Used for posts/scripts, emails/outreach, articles/docs and college writing.
- Atharva's voice is the built-in default that anyone can use. It comes from their local Claude Code chats for now.
- No `src` directory: `app/`, `modules/`, `mcp/` and `components/` sit at the repo root.
- An MCP server so their agents can use TLKit's tools.
- The look follows their Datamatics design direction (Google Drive, `design-direction.md`). Its rules are hard constraints.

My calls (correct any of these):
- Next.js App Router, TypeScript, Tailwind v4, shadcn/ui (Base UI), Motion, next-themes, lucide-react, pnpm (the UI stack the design direction names). There are no automated tests: `pnpm lint` and `pnpm build` are the only gates, and finished work is tried in the real app. The website runs the engine in the browser. The only server route is the MCP endpoint. No database.
- MCP uses `@modelcontextprotocol/server` v2 and `mcp-handler`, both checked against current docs.
- Clerk for sign-in. The synced profile lives in Clerk's `unsafeMetadata`, which the browser can write (8KB limit per Clerk docs; we cap the profile at 6KB).
- If Clerk keys are missing or Clerk is down, every tool still works and sign-in is simply hidden.
- `compromise` (rule-based, not a neural model) handles verb forms and parts of speech.
- English only. Input is plain text or Markdown.
- The voice profile holds only aggregate numbers and common short phrases, never messages or samples. Because Atharva's is public, its phrases come only from a fixed list of ordinary openers and connectors, so no names, projects or private wording can appear. They review the file before it is committed.

**Non-goals:** detector scores or "undetectable" claims, paragraph-level rethinking, inventing details, document upload, saved history of texts, analytics. Deployment is a separate step after they approve the working app.

## Approaches considered
- **A. Rules + personal statistics (chosen):** instant, predictable, private. Cannot restructure ideas, so it flags what it can't fix.
- **B. Rules now, collect edits for later training:** rejected for v1; adds storage nobody needs yet.
- **C. Train a rewriter now:** is an AI model, lacks data (~14k words) and risks changing facts.

## Structure
```
app/page.tsx                    toolkit home, lists modules
app/tools/humanizer/page.tsx    humanizer screen
modules/registry.ts             one entry per module (slug, name, description)
modules/humanizer/
  engine/index.ts                   humanize(text, {preset, profile}) -> {output, edits, flags, stats}
  engine/protect.ts                 locks facts and non-prose
  engine/rules/*.ts                 one file per rule family
  engine/select.ts                  picks edits using the profile
  engine/verify.ts                  fact check, reverts unsafe edits
  profile/{types,default,presets}.ts
  profile/learn.ts                  writing samples -> profile (shared by app and script)
  profile/store.ts                  localStorage, import/export, optional Clerk sync
  components/
  mcp.ts                            this module's agent tools
mcp/register.ts                 collects every module's tools onto one server
mcp/stdio.ts                    local server
app/api/mcp/route.ts            hosted server
scripts/build-voice-profile.ts      Atharva's chats -> the committed default profile
```
Adding a module later means one folder, one route and one registry entry; its `mcp.ts` makes it available to agents too. The engine must not import React or browser APIs, so the site and MCP share it.

## How the engine works
1. **Protect:** lock numbers, units, dates, names, quotes, citations, URLs, code and Markdown syntax.
2. **Find candidates:** each rule returns `{range, replacements[], reason, confidence}`, or a flag with no replacement. Families:
   - filler openers and wrap-ups ("it is important to note that")
   - inflated vocabulary with correct inflection (leverages -> uses)
   - "not just X but Y", and trailing "-ing" clauses
   - em dash overuse
   - contractions
   - phrasing: spoken wording for written ("noticed no app" -> "didn't see an app"); never in College
   - rhythm: split long sentences at safe conjunctions, join short neighbours; outside College, also give ", though ...", "with no ..." and "a developer who ..." their own sentence
   - vague claims, unnamed sources, rule-of-three lists: **flag only**
3. **Select:** apply only high-confidence edits. Where several are valid, choose the one closest to the profile (sentence length mean and spread, contraction rate, word frequency). Ties resolve in a fixed order, so output is deterministic.
4. **Verify:** compare locked items before and after. Revert any edit that changes a fact, a negation or a qualifier such as "may" or "only".

## Voice profile
**For everyone:** a Voice panel where people paste samples of their writing. `learn.ts` turns them into a profile in the browser, then discards the samples. Below about 300 words it says the sample is too short and leans on the default voice. Profiles can be exported, imported and reset to the default.

**Sync (signed in only):** the panel states that the profile, not their text, is stored with their account. If the browser and account both have one, ask which to keep. Imported and synced profiles are validated before use, since users can edit them.

**The default voice:** `build-voice-profile.ts` runs only on Atharva's Mac and writes `profile/default.json`. It reads `~/.claude/projects/*/*.jsonl` read-only. It keeps only typed user messages, using the filters already tested in planning: no tool results, pasted blocks, system text, code, attachment lines or messages over 150 words. It also drops duplicates, secrets, URLs and emails.

Baseline from 460 messages: sentences average 9.3 words (SD 6.9), contractions in 32% of messages, em dashes in 1%, no exclamation marks.

Chat is not essay writing, so presets control how strongly it applies:

| Preset | Voice strength | Contractions | Notes |
|---|---|---|---|
| Posts | high | yes | casual openers kept, never inserted |
| Emails | high | yes | keeps greetings and politeness |
| Articles | medium | yes | headings and lists untouched |
| College | low | no | formal; citations locked; reminder to follow the college's AI rules |

Typos, swearing and missing punctuation are never copied into output.

## MCP server
One set of tools, two ways to connect:

| | Local (stdio) | Hosted (`/api/mcp`) |
|---|---|---|
| For | Atharva's agents on this Mac | anyone, and cloud agents, once deployed |
| Voice | Atharva's default, or a `profile` passed in the call | same |
| Text | stays on the Mac | processed on the server, never stored or logged |
| Access | whoever can run it | open, no account |

**Tools** (read-only, same input gives same output):
- `humanizer_rewrite({text, preset, profile?})` returns the text, edits with reasons, flags and the fact-check result.
- `humanizer_check({text, preset})` returns flags and suggested edits without changing anything.

Flags are useful here: the rules point out what they can't fix, and the calling agent can fix it and check again. TLKit itself still contains no AI.

Input is capped at 50,000 characters per call so nobody can tie up the hosted server. Errors say what to fix. The site gets a "Use with agents" page with copyable setup. Adding the server to Atharva's own agent configs happens only with their go-ahead. Account-linked voice over MCP (OAuth) is left for later.

## Interface (Datamatics)
Copy the Drive file into the repo as `docs/design-direction.md`, link it from `AGENTS.md` with its section 19 prompt block, and paste its section 5 tokens into `globals.css` unchanged. Dark by default, light is the exact inversion.

**TLKit's own choices** (section 16 of the direction):
- **Mark:** a "T" drawn in vertical bars on the 20x20 grid; also the favicon.
- **Signal band:** one bar per sentence, height = word count, from the user's real text. Before at 55% opacity, after in full ink, so flat rhythm visibly becomes varied. Empty input shows scan lines only.
- **Key block:** module code beside the title, e.g. `HUM`.
- **Figure strip:** sentences, edits, flags, facts kept.

**Shell:** 240px sidebar listing modules, 48px top strip with theme toggle and Commands (`Cmd+K`). Home lists modules as full-width rows, not cards.

**Humanizer screen**
```
Humanizer [HUM]                    12 SENTENCES / 07 EDITS
| || ||| | || |||| | ||| |  signal band: before / after
[POSTS|EMAILS|ARTICLES|COLLEGE]        [Copy] [Humanize]
---------------------------+----------------------------
YOUR TEXT                  | RESULT
(paste here)               | edits underlined 1px
---------------------------+----------------------------
FLAGS / 02
S04  Vague claim   "cutting-edge": what does it do?
```
- Edits carry a 1px underline. Only the *selected* edit inverts, showing its reason and Undo. No coloured highlights.
- Flags are 40px rows (44px on touch). Shortcuts: `Cmd+Enter` humanize, `J`/`K` move between edits, `U` undo, `?` list.
- Layout uses container queries; the two panes stack on narrow widths.

