"use client";

import { useState } from "react";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Hint } from "@/components/ui/kbd";
import { padCount } from "@/lib/format";
import {
  humanize,
  MAX_CHARACTERS,
  type HumanizeResult,
  type Preset,
} from "@/modules/humanizer/engine";
import { PRESETS } from "@/modules/humanizer/profile/presets";
import { FigureStrip } from "./figure-strip";
import { PresetControl } from "./preset-control";
import { SignalBand } from "./signal-band";

type RunState = {
  source: string;
  preset: Preset;
  output: HumanizeResult;
};

export function HumanizerWorkspace() {
  const [text, setText] = useState("");
  const [preset, setPreset] = useState<Preset>("posts");
  const [run, setRun] = useState<RunState | null>(null);

  const overLimit = text.length > MAX_CHARACTERS;
  const current = run !== null && run.source === text ? run.output : null;
  const sentenceCount = current?.stats.sentencesAfter.length ?? 0;
  const editCount = current?.edits.length ?? 0;
  const note = PRESETS[preset].note;

  function runHumanize(nextPreset: Preset = preset) {
    if (text.trim().length === 0 || text.length > MAX_CHARACTERS) return;
    const output = humanize(text, { preset: nextPreset });
    setRun({ source: text, preset: nextPreset, output });
  }

  function onPresetChange(next: Preset) {
    setPreset(next);
    if (text.trim().length > 0 && text.length <= MAX_CHARACTERS && run !== null) {
      runHumanize(next);
    }
  }

  return (
    <div className="pb-12">
      <PageHeader
        title="Humanizer"
        code="HUM"
        meta={`${padCount(sentenceCount)} SENTENCES · ${padCount(editCount)} EDITS`}
      />

      <SignalBand
        before={current?.stats.sentencesBefore ?? []}
        after={current?.stats.sentencesAfter ?? []}
      />

      <div className="mt-4">
        <FigureStrip
          sentences={sentenceCount}
          edits={editCount}
          flags={current?.flags.length ?? 0}
          facts={current?.stats.facts ?? 0}
          factsKept={current?.stats.factsKept ?? true}
          hasRun={current !== null}
        />
      </div>

      <div className="px-3 @3xl/main:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3 py-4">
          <div className="flex flex-wrap items-center gap-4">
            <PresetControl value={preset} onChange={onPresetChange} />
            {note !== undefined && (
              <p className="text-[13px] text-muted-foreground">{note}</p>
            )}
          </div>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              onClick={() => runHumanize()}
              disabled={text.trim().length === 0 || overLimit}
            >
              Humanize
              <Hint>⌘↵</Hint>
            </Button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 border-y border-rule @3xl/main:grid-cols-2">
        <section className="flex min-w-0 flex-col">
          <div className="flex h-10 items-center justify-between border-b border-border px-3 @3xl/main:px-6">
            <label htmlFor="humanizer-input" className="signal-label cursor-pointer">
              Your text
            </label>
            <span
              className={`data text-[11px] ${
                overLimit ? "text-destructive" : "text-muted-foreground"
              }`}
            >
              {text.length.toLocaleString("en-US")} / {MAX_CHARACTERS.toLocaleString("en-US")}
            </span>
          </div>
          <textarea
            id="humanizer-input"
            value={text}
            onChange={(event) => setText(event.target.value)}
            placeholder="Paste your draft here. Facts, numbers, quotes and links stay untouched."
            rows={14}
            aria-invalid={overLimit || undefined}
            className="min-h-72 w-full flex-1 resize-y bg-transparent px-3 py-4 text-[14px] leading-6 outline-none placeholder:text-muted-foreground focus-visible:bg-tile/50 pointer-coarse:text-[16px] @3xl/main:px-6"
          />
        </section>

        <section className="flex min-w-0 flex-col border-t border-rule @3xl/main:border-t-0 @3xl/main:border-l">
          <div className="flex h-10 items-center justify-between border-b border-border px-3 @3xl/main:px-6">
            <h2 className="signal-label">Result</h2>
            {current !== null && (
              <span className="data text-[11px] text-muted-foreground">
                {padCount(editCount)} EDITS
              </span>
            )}
          </div>
          <div
            aria-live="polite"
            className="min-h-72 flex-1 px-3 py-4 text-[14px] leading-6 whitespace-pre-wrap @3xl/main:px-6"
          >
            {current !== null ? (
              current.output
            ) : (
              <p className="text-muted-foreground">
                Paste text on the left and press Humanize to see edits and flags.
              </p>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
