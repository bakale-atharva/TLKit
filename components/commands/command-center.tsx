"use client";

import { useRouter } from "next/navigation";
import { createContext, Suspense, use, useEffect, useMemo, useRef, useState } from "react";
import { readShortcut } from "@/lib/shortcuts";
import { useSingleKeys } from "@/lib/single-keys";
import { moduleHref, MODULES } from "@/modules/registry";
import { CommandPalette } from "./command-palette";
import { ShortcutsSheet } from "./shortcuts-sheet";

type Panel = "commands" | "shortcuts" | null;

const CommandCenterContext = createContext<{ openCommands: () => void } | null>(null);

export function useCommandCenter() {
  const value = use(CommandCenterContext);
  if (value === null) throw new Error("useCommandCenter needs a CommandCenter above it");
  return value;
}

/** How long G waits for its second key. */
const SEQUENCE_MS = 1000;

function isTyping(target: EventTarget | null): boolean {
  return (
    target instanceof HTMLElement &&
    (target.isContentEditable || target.matches("input, textarea, select"))
  );
}

/** Moves focus between the page's rows; the focused row is the inverted one. */
function moveRow(step: 1 | -1) {
  const rows = Array.from(document.querySelectorAll<HTMLElement>("[data-row]"));
  if (rows.length === 0) return;
  const current = rows.findIndex((row) => row === document.activeElement);
  const next = current === -1 ? (step === 1 ? 0 : rows.length - 1) : current + step;
  rows[Math.max(0, Math.min(rows.length - 1, next))].focus();
}

/** Owns the command palette, the shortcuts sheet and the page's keyboard shortcuts. */
export function CommandCenter({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const singleKeys = useSingleKeys();
  const [panel, setPanel] = useState<Panel>(null);
  const lastG = useRef(-Infinity);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.defaultPrevented || event.repeat || event.isComposing) return;
      const action = readShortcut({
        key: event.key,
        mod: event.metaKey || event.ctrlKey,
        alt: event.altKey,
        typing: isTyping(event.target),
        singleKeys,
        afterG: event.timeStamp - lastG.current < SEQUENCE_MS,
      });
      if (event.key !== "Shift") lastG.current = -Infinity;
      if (action === null) return;

      // While any dialog is open, only the keys that toggle a panel still work.
      const dialogOpen = document.querySelector('[role="dialog"]') !== null;
      if (dialogOpen && action.type !== "commands" && action.type !== "help") return;

      event.preventDefault();
      switch (action.type) {
        case "commands":
          setPanel((open) => (open === "commands" ? null : "commands"));
          break;
        case "help":
          setPanel((open) => (open === "shortcuts" ? null : "shortcuts"));
          break;
        case "prefix":
          lastG.current = event.timeStamp;
          break;
        case "home":
          router.push("/");
          break;
        case "agents":
          router.push("/agents");
          break;
        case "privacy":
          router.push("/privacy");
          break;
        case "tool": {
          const entry = MODULES[action.index];
          if (entry !== undefined) router.push(moduleHref(entry));
          break;
        }
        case "move":
          moveRow(action.step);
          break;
      }
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [router, singleKeys]);

  const value = useMemo(() => ({ openCommands: () => setPanel("commands") }), []);

  return (
    <CommandCenterContext value={value}>
      {children}
      <CommandPalette
        open={panel === "commands"}
        onOpenChange={(open) => setPanel(open ? "commands" : null)}
        onShowShortcuts={() => setPanel("shortcuts")}
      />
      <Suspense fallback={null}>
        <ShortcutsSheet
          open={panel === "shortcuts"}
          onOpenChange={(open) => setPanel(open ? "shortcuts" : null)}
        />
      </Suspense>
    </CommandCenterContext>
  );
}
