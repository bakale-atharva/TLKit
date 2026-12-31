"use client";

import { ChevronLeftIcon, ChevronRightIcon, Undo2Icon } from "lucide-react";
import { useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Hint } from "@/components/ui/kbd";
import { padCount } from "@/lib/format";
import type { Placed } from "@/modules/humanizer/engine";

export function ResultPane({
  output,
  edits,
  selectedId,
  onSelect,
  onStep,
  onUndo,
  emptyContent,
}: {
  output: string | null;
  edits: readonly Placed[];
  selectedId: number | null;
  onSelect: (id: number | null) => void;
  onStep: (step: 1 | -1) => void;
  onUndo: (id: number) => void;
  emptyContent: React.ReactNode;
}) {
  const buttonRefs = useRef(new Map<number, HTMLButtonElement>());
  const selectedIndex = edits.findIndex((edit) => edit.id === selectedId);
  const selected = selectedIndex >= 0 ? edits[selectedIndex] : null;

  useEffect(() => {
    if (selectedId === null) return;
    const node = buttonRefs.current.get(selectedId);
    if (node !== undefined) {
      node.scrollIntoView({ block: "nearest" });
    }
  }, [selectedId]);

  const segments: React.ReactNode[] = [];
  if (output !== null) {
    let cursor = 0;
    edits.forEach((edit, index) => {
      if (edit.placed.start > cursor) {
        segments.push(
          <span key={`t-${cursor}`}>{output.slice(cursor, edit.placed.start)}</span>,
        );
      }
      const isSelected = edit.id === selectedId;
      const snippet = output.slice(edit.placed.start, edit.placed.end) || "[cut]";
      segments.push(
        <button
          key={`e-${edit.id}`}
          ref={(element) => {
            if (element === null) buttonRefs.current.delete(edit.id);
            else buttonRefs.current.set(edit.id, element);
          }}
          type="button"
          data-edit-id={edit.id}
          aria-pressed={isSelected}
          aria-label={`Edit ${index + 1} of ${edits.length}: ${snippet}, was ${edit.before}. ${edit.reasons.join("; ")}`}
          onClick={() => onSelect(isSelected ? null : edit.id)}
          className={`inline cursor-pointer text-left align-baseline underline decoration-1 underline-offset-4 focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-ring ${
            isSelected
              ? "bg-foreground px-0.5 text-background no-underline"
              : "decoration-foreground hover:bg-tile"
          }`}
        >
          {snippet}
        </button>,
      );
      cursor = edit.placed.end;
    });
    if (cursor < output.length) {
      segments.push(<span key={`t-${cursor}`}>{output.slice(cursor)}</span>);
    }
  }

  return (
    <section className="flex min-w-0 flex-col border-t border-rule @3xl/main:border-t-0 @3xl/main:border-l">
      <div className="flex h-10 items-center justify-between border-b border-border px-3 @3xl/main:px-6">
        <h2 className="signal-label">Result</h2>
        {output !== null && (
          <span className="data text-[11px] text-muted-foreground">
            {padCount(edits.length)} EDITS
          </span>
        )}
      </div>

      {output !== null && edits.length === 0 && (
        <div className="border-b border-border px-3 py-2.5 text-[13px] text-muted-foreground @3xl/main:px-6">
          No edits made. This prose already reads cleanly under this preset.
        </div>
      )}

      {output !== null && edits.length > 0 && (
        <div
          aria-live="polite"
          className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-3 py-2.5 @3xl/main:px-6"
        >
          {selected !== null ? (
            <>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1 text-[13px]">
                  <span className="data text-[11px] text-muted-foreground">
                    EDIT {padCount(selectedIndex + 1)}/{padCount(edits.length)}
                  </span>
                  <span className="text-muted-foreground line-through">
                    {selected.before}
                  </span>
                  <span aria-hidden className="data text-muted-foreground">
                    -&gt;
                  </span>
                  <span className="font-medium">{selected.after}</span>
                </div>
                <p className="mt-1 text-[13px] text-muted-foreground">
                  {selected.reasons.join(" · ")}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-1.5">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  aria-label="Previous edit"
                  aria-keyshortcuts="k"
                  onClick={() => onStep(-1)}
                >
                  <ChevronLeftIcon aria-hidden />
                  <Hint>K</Hint>
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  aria-label="Next edit"
                  aria-keyshortcuts="j"
                  onClick={() => onStep(1)}
                >
                  <ChevronRightIcon aria-hidden />
                  <Hint>J</Hint>
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  aria-keyshortcuts="u"
                  onClick={() => onUndo(selected.id)}
                >
                  <Undo2Icon aria-hidden />
                  Undo
                  <Hint>U</Hint>
                </Button>
              </div>
            </>
          ) : (
            <div className="flex w-full items-center justify-between gap-3">
              <p className="text-[13px] text-muted-foreground">
                Select an underlined edit to see why it changed or undo it.
              </p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => onStep(1)}
              >
                Inspect edits
                <Hint>J</Hint>
              </Button>
            </div>
          )}
        </div>
      )}

      <div
        aria-live="polite"
        className="min-h-72 flex-1 px-3 py-4 text-[14px] leading-6 whitespace-pre-wrap @3xl/main:px-6"
      >
        {output !== null ? segments : emptyContent}
      </div>
    </section>
  );
}
