"use client";

import { useMounted } from "@/lib/use-mounted";
import { cn } from "@/lib/utils";

/** A quiet shortcut hint. Hidden from screen readers; its control carries `aria-keyshortcuts`. */
export function Hint({
  className,
  children,
}: {
  /** On muted text pass `opacity-100`: 60% of muted falls below AA contrast. */
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <kbd
      aria-hidden
      className={cn("data ml-auto pl-2 text-[11px] opacity-60 pointer-coarse:hidden", className)}
    >
      {children}
    </kbd>
  );
}

function isApple(mounted: boolean): boolean {
  return !mounted || /Mac|iPhone|iPad/.test(navigator.userAgent);
}

/** `⌘K` on Apple devices, `Ctrl K` elsewhere. */
export function CommandKeys() {
  const mounted = useMounted();
  return isApple(mounted) ? "⌘K" : "Ctrl K";
}

/** `⌘↵` on Apple devices, `Ctrl ↵` elsewhere. */
export function HumanizeKeys() {
  const mounted = useMounted();
  return isApple(mounted) ? "⌘↵" : "Ctrl ↵";
}
