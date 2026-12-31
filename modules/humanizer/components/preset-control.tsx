"use client";

import { useRef } from "react";
import type { Preset } from "@/modules/humanizer/engine";
import { PRESET_NAMES, PRESETS } from "@/modules/humanizer/profile/presets";

export function PresetControl({
  value,
  onChange,
}: {
  value: Preset;
  onChange: (preset: Preset) => void;
}) {
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);

  function onKeyDown(index: number, event: React.KeyboardEvent<HTMLButtonElement>) {
    let next: number | null = null;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      next = (index + 1) % PRESET_NAMES.length;
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      next = (index - 1 + PRESET_NAMES.length) % PRESET_NAMES.length;
    } else if (event.key === "Home") {
      next = 0;
    } else if (event.key === "End") {
      next = PRESET_NAMES.length - 1;
    }
    if (next === null) return;
    event.preventDefault();
    onChange(PRESET_NAMES[next]);
    buttons.current[next]?.focus();
  }

  return (
    <div
      role="radiogroup"
      aria-label="Writing preset"
      className="grid grid-cols-2 border border-rule @xl/main:inline-flex"
    >
      {PRESET_NAMES.map((preset, index) => {
        const selected = value === preset;
        return (
          <button
            key={preset}
            ref={(element) => {
              buttons.current[index] = element;
            }}
            type="button"
            role="radio"
            aria-checked={selected}
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(preset)}
            onKeyDown={(event) => onKeyDown(index, event)}
            className={`data h-9 px-3 text-[12px] uppercase transition-colors focus-visible:outline-1 focus-visible:outline-offset-[-2px] focus-visible:outline-ring ${
              index > 0 ? "border-border @xl/main:border-l" : ""
            } ${index >= 2 ? "border-t border-border @xl/main:border-t-0" : ""} ${
              index % 2 === 1 ? "border-l border-border" : ""
            } ${
              selected
                ? "inverted"
                : "text-muted-foreground hover:bg-tile hover:text-foreground"
            }`}
          >
            {PRESETS[preset].label}
          </button>
        );
      })}
    </div>
  );
}
