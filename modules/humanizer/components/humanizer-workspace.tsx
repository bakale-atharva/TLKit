"use client";

import { useState } from "react";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Hint } from "@/components/ui/kbd";
import { padCount } from "@/lib/format";
import {
  applyEdits,
  humanize,
  keepsFacts,
  MAX_CHARACTERS,
  review,
  type Edit,
  type Flag,
  type Placed,
  type Preset,
} from "@/modules/humanizer/engine";
import { PRESETS } from "@/modules/humanizer/profile/presets";
import { FigureStrip } from "./figure-strip";
import { FlagRows } from "./flag-rows";
import { PresetControl } from "./preset-control";
import { ResultPane } from "./result-pane";
import { SignalBand } from "./signal-band";

type RunState = {
  source: string;
  preset: Preset;
  edits: Edit[];
  placed: Placed[];
  output: string;
  flags: Flag[];
  sentencesBefore: number[];
  sentencesAfter: number[];
  facts: number;
  factsKept: boolean;
};

export function HumanizerWorkspace() {
  const [text, setText] = useState("");
  const [preset, setPreset] = useState<Preset>("posts");
  const [run, setRun] = useState<RunState | null>(null);
  const [selectedId, setSelectedId] = useState<number | null>(null);

  const overLimit = text.length > MAX_CHARACTERS;
  const current = run !== null && run.source === text ? run : null;
  const sentenceCount = current?.sentencesAfter.length ?? 0;
  const editCount = current?.placed.length ?? 0;
  const note = PRESETS[preset].note;

  function runHumanize(nextPreset: Preset = preset) {
    if (text.trim().length === 0 || text.length > MAX_CHARACTERS) return;
    const result = humanize(text, { preset: nextPreset });
    const applied = applyEdits(text, result.edits);
    setRun({
      source: text,
      preset: nextPreset,
      edits: result.edits,
      placed: applied.edits,
      output: result.output,
      flags: result.flags,
      sentencesBefore: result.stats.sentencesBefore,
      sentencesAfter: result.stats.sentencesAfter,
      facts: result.stats.facts,
      factsKept: result.stats.factsKept,
    });
    setSelectedId(null);
  }

  function onPresetChange(next: Preset) {
    setPreset(next);
    if (text.trim().length > 0 && text.length <= MAX_CHARACTERS && run !== null) {
      runHumanize(next);
    }
  }

  function stepEdit(step: 1 | -1) {
    if (current === null || current.placed.length === 0) return;
    const list = current.placed;
    const index = list.findIndex((edit) => edit.id === selectedId);
    if (index === -1) {
      setSelectedId(step === 1 ? list[0].id : list[list.length - 1].id);
      return;
    }
    const nextIndex = (index + step + list.length) % list.length;
    setSelectedId(list[nextIndex].id);
  }

  function undoEdit(id: number) {
    if (current === null) return;
    const oldIndex = current.placed.findIndex((edit) => edit.id === id);
    const nextEdits = current.edits.filter((edit) => edit.id !== id);
    const applied = applyEdits(current.source, nextEdits);
    const after = review(applied.text);
    const kept = keepsFacts(current.source, applied.text);

    setRun({
      ...current,
      edits: nextEdits,
      placed: applied.edits,
      output: applied.text,
      flags: after.flags,
      sentencesAfter: after.sentenceWords,
      factsKept: kept,
    });

    if (selectedId === id) {
      const replacement = applied.edits[Math.min(oldIndex, applied.edits.length - 1)];
      setSelectedId(replacement?.id ?? null);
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
        before={current?.sentencesBefore ?? []}
        after={current?.sentencesAfter ?? []}
      />

      <div className="mt-4">
        <FigureStrip
          sentences={sentenceCount}
          edits={editCount}
          flags={current?.flags.length ?? 0}
          facts={current?.facts ?? 0}
          factsKept={current?.factsKept ?? true}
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

        <ResultPane
          output={current?.output ?? null}
          edits={current?.placed ?? []}
          selectedId={selectedId}
          onSelect={setSelectedId}
          onStep={stepEdit}
          onUndo={undoEdit}
          emptyContent={
            <p className="text-muted-foreground">
              Paste text on the left and press Humanize to see edits and flags.
            </p>
          }
        />
      </div>

      <FlagRows flags={current?.flags ?? []} hasRun={current !== null} />
    </div>
  );
}
