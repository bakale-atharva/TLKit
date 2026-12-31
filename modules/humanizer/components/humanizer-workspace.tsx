"use client";

import { CheckIcon, CopyIcon } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { EmptyState } from "@/components/empty-state";
import { ErrorState } from "@/components/error-state";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Hint, HumanizeKeys } from "@/components/ui/kbd";
import { padCount } from "@/lib/format";
import { useSingleKeys } from "@/lib/single-keys";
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
import { DEFAULT_VOICE } from "@/modules/humanizer/profile/default";
import type { VoiceProfile } from "@/modules/humanizer/profile/types";
import { leanOn } from "@/modules/humanizer/profile/learn";
import { useVoiceProfile, type StoredVoice } from "@/modules/humanizer/profile/store";
import { FigureStrip } from "./figure-strip";
import { FlagRows } from "./flag-rows";
import { PresetControl } from "./preset-control";
import { ResultPane } from "./result-pane";
import { SignalBand } from "./signal-band";
import { VoicePanel } from "./voice-panel";
import { VoiceSyncProvider } from "./voice-sync";

const SAMPLE_TEXT =
  "In today's world, it is important to note that our toolkit is not just fast but also reliable. Moreover, teams are leveraging cutting-edge scripts in order to streamline their builds and foster better habits. The release processed 1,240 checks on 3 May 2026, highlighting the pivotal role of plain rules.\n\nStudies show that teams who utilize simple defaults do not miss deadlines as often. It is a testament to restraint.";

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

type ErrorInfo = {
  title: string;
  body: string;
  code: string;
};

const SEQUENCE_MS = 1000;

function isTyping(target: EventTarget | null): boolean {
  return (
    target instanceof HTMLElement &&
    (target.isContentEditable || target.matches("input, textarea, select"))
  );
}

export function HumanizerWorkspace() {
  const singleKeys = useSingleKeys();
  const storedVoice = useVoiceProfile();
  const effectiveVoice =
    storedVoice.source === "custom" ? leanOn(storedVoice.profile, DEFAULT_VOICE) : DEFAULT_VOICE;
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const copyTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastG = useRef(-Infinity);

  const [text, setText] = useState("");
  const [preset, setPreset] = useState<Preset>("posts");
  const [run, setRun] = useState<RunState | null>(null);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [copied, setCopied] = useState(false);
  const [emptyError, setEmptyError] = useState(false);
  const [runtimeError, setRuntimeError] = useState<ErrorInfo | null>(null);
  const [announcement, setAnnouncement] = useState("");

  const overLimit = text.length > MAX_CHARACTERS;
  const current = run !== null && run.source === text ? run : null;
  const sentenceCount = current?.sentencesAfter.length ?? 0;
  const editCount = current?.placed.length ?? 0;
  const note = PRESETS[preset].note;

  const activeError: ErrorInfo | null = overLimit
    ? {
        title: `Text exceeds ${MAX_CHARACTERS.toLocaleString("en-US")} characters`,
        body: "Shorten the draft to 50,000 characters or run it in smaller sections. No text leaves your browser.",
        code: "ERR_INPUT_LIMIT",
      }
    : runtimeError;

  const runHumanize = useCallback(
    (
      source: string = text,
      nextPreset: Preset = preset,
      nextVoice: VoiceProfile = effectiveVoice,
    ) => {
      if (source.trim().length === 0) {
        setEmptyError(true);
        setAnnouncement("Paste text first before running humanizer.");
        inputRef.current?.focus();
        return;
      }
      setEmptyError(false);
      if (source.length > MAX_CHARACTERS) {
        setAnnouncement("Text exceeds the 50,000 character limit.");
        return;
      }
      try {
        const result = humanize(source, { preset: nextPreset, profile: nextVoice });
        const applied = applyEdits(source, result.edits);
        setRuntimeError(null);
        setRun({
          source,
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
        setCopied(false);
        setAnnouncement(
          `Humanized with ${applied.edits.length} edits and ${result.flags.length} flags.`,
        );
      } catch {
        setRuntimeError({
          title: "Could not process this text",
          body: "Try removing unusual control characters or running a shorter section.",
          code: "ERR_HUMANIZE",
        });
      }
    },
    [effectiveVoice, preset, text],
  );

  function onPresetChange(next: Preset) {
    setPreset(next);
    if (text.trim().length > 0 && text.length <= MAX_CHARACTERS && run !== null) {
      runHumanize(text, next);
    }
  }

  function onVoiceChange(nextStored: StoredVoice) {
    if (text.trim().length > 0 && text.length <= MAX_CHARACTERS && run !== null) {
      const nextVoice =
        nextStored.source === "custom" ? leanOn(nextStored.profile, DEFAULT_VOICE) : DEFAULT_VOICE;
      runHumanize(text, preset, nextVoice);
    }
  }

  const stepEdit = useCallback(
    (step: 1 | -1) => {
      if (current === null || current.placed.length === 0) return;
      const list = current.placed;
      const index = list.findIndex((edit) => edit.id === selectedId);
      if (index === -1) {
        setSelectedId(step === 1 ? list[0].id : list[list.length - 1].id);
        return;
      }
      const nextIndex = (index + step + list.length) % list.length;
      setSelectedId(list[nextIndex].id);
    },
    [current, selectedId],
  );

  const undoEdit = useCallback(
    (id: number) => {
      if (current === null) return;
      const oldIndex = current.placed.findIndex((edit) => edit.id === id);
      const removed = current.placed[oldIndex];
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
      setCopied(false);

      if (removed !== undefined) {
        setAnnouncement(`Undid edit: restored ${removed.before}.`);
      }

      if (selectedId === id) {
        const replacement = applied.edits[Math.min(oldIndex, applied.edits.length - 1)];
        setSelectedId(replacement?.id ?? null);
      }
    },
    [current, selectedId],
  );

  async function copyOutput() {
    if (current === null) return;
    try {
      await navigator.clipboard.writeText(current.output);
      setCopied(true);
      setAnnouncement("Copied humanized text.");
      if (copyTimer.current !== null) clearTimeout(copyTimer.current);
      copyTimer.current = setTimeout(() => setCopied(false), 1600);
    } catch {
      setRuntimeError({
        title: "Clipboard access was blocked",
        body: "Select the result text and copy it manually with Cmd+C or Ctrl+C.",
        code: "ERR_CLIPBOARD",
      });
    }
  }

  function loadSample() {
    setText(SAMPLE_TEXT);
    setEmptyError(false);
    setRuntimeError(null);
    runHumanize(SAMPLE_TEXT, preset);
  }

  useEffect(() => {
    return () => {
      if (copyTimer.current !== null) clearTimeout(copyTimer.current);
    };
  }, []);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.defaultPrevented || event.repeat || event.isComposing || event.altKey) return;
      if (document.querySelector('[role="dialog"]') !== null) return;

      const key = event.key.toLowerCase();
      const mod = event.metaKey || event.ctrlKey;

      if (mod && event.key === "Enter") {
        event.preventDefault();
        runHumanize();
        return;
      }

      if (mod || isTyping(event.target) || !singleKeys) {
        if (event.key !== "Shift") lastG.current = -Infinity;
        return;
      }

      const afterG = event.timeStamp - lastG.current < SEQUENCE_MS;
      if (key === "g" && !afterG) {
        lastG.current = event.timeStamp;
        return;
      }
      if (event.key !== "Shift") lastG.current = -Infinity;
      if (afterG) return;

      if (current !== null && current.placed.length > 0 && (key === "j" || key === "k")) {
        event.preventDefault();
        stepEdit(key === "j" ? 1 : -1);
        return;
      }

      if (key === "u" && selectedId !== null) {
        event.preventDefault();
        undoEdit(selectedId);
      }
    }

    document.addEventListener("keydown", onKeyDown, { capture: true });
    return () => document.removeEventListener("keydown", onKeyDown, { capture: true });
  }, [current, runHumanize, selectedId, singleKeys, stepEdit, undoEdit]);

  return (
    <div className="pb-12">
      <div role="status" aria-live="polite" className="sr-only">
        {announcement}
      </div>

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
          <div className="flex flex-wrap items-center gap-2">
            <VoiceSyncProvider onVoiceChange={onVoiceChange}>
              <VoicePanel stored={storedVoice} onVoiceChange={onVoiceChange} />
            </VoiceSyncProvider>
            <Button
              type="button"
              variant="outline"
              disabled={current === null}
              onClick={copyOutput}
            >
              {copied && current !== null ? (
                <>
                  <CheckIcon aria-hidden />
                  Copied
                </>
              ) : (
                <>
                  <CopyIcon aria-hidden />
                  Copy
                </>
              )}
            </Button>
            <Button
              type="button"
              aria-keyshortcuts="Meta+Enter Control+Enter"
              onClick={() => runHumanize()}
            >
              Humanize
              <Hint>
                <HumanizeKeys />
              </Hint>
            </Button>
          </div>
        </div>
      </div>

      {activeError !== null && (
        <div className="px-3 pb-4 @3xl/main:px-6">
          <ErrorState
            title={activeError.title}
            body={activeError.body}
            code={activeError.code}
            action={
              overLimit ? (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setText((prev) => prev.slice(0, MAX_CHARACTERS))}
                >
                  Trim to 50,000 characters
                </Button>
              ) : (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setRuntimeError(null)}
                >
                  Dismiss
                </Button>
              )
            }
          />
        </div>
      )}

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
            ref={inputRef}
            id="humanizer-input"
            value={text}
            onChange={(event) => {
              setText(event.target.value);
              if (emptyError && event.target.value.trim().length > 0) setEmptyError(false);
            }}
            placeholder="Paste your draft here. Facts, numbers, quotes and links stay untouched."
            rows={14}
            aria-invalid={overLimit || emptyError || undefined}
            aria-describedby={emptyError ? "humanizer-input-error" : undefined}
            className="min-h-72 w-full flex-1 resize-y bg-transparent px-3 py-4 text-[14px] leading-6 outline-none placeholder:text-muted-foreground focus-visible:bg-tile/50 pointer-coarse:text-[16px] @3xl/main:px-6"
          />
          {emptyError && (
            <p
              id="humanizer-input-error"
              role="alert"
              className="border-t border-destructive/50 px-3 py-2 text-[13px] text-destructive @3xl/main:px-6"
            >
              Paste or load text first before running Humanize.
            </p>
          )}
        </section>

        <ResultPane
          output={current?.output ?? null}
          edits={current?.placed ?? []}
          selectedId={selectedId}
          onSelect={setSelectedId}
          onStep={stepEdit}
          onUndo={undoEdit}
          emptyContent={
            <EmptyState
              title="No result yet"
              body="Paste text on the left and press Humanize, or load a sample to inspect edits and flags."
              action={
                <Button type="button" variant="outline" size="sm" onClick={loadSample}>
                  Load sample
                </Button>
              }
            />
          }
        />
      </div>

      <FlagRows flags={current?.flags ?? []} hasRun={current !== null} />
    </div>
  );
}
