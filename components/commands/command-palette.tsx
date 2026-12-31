"use client";

import { Command } from "cmdk";
import {
  HouseIcon,
  KeyboardIcon,
  type LucideIcon,
  MonitorIcon,
  MoonIcon,
  ShieldCheckIcon,
  SunIcon,
  TerminalIcon,
  WrenchIcon,
} from "lucide-react";
import { useTheme } from "next-themes";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Hint } from "@/components/ui/kbd";
import { Overlay, OverlayContent } from "@/components/ui/overlay";
import { moduleHref, MODULES } from "@/modules/registry";

type Item = { label: string; icon: LucideIcon; hint?: string; run: () => void };

function Group({ heading, items }: { heading: string; items: Item[] }) {
  return (
    <Command.Group
      heading={heading}
      className="py-2 [&_[cmdk-group-heading]]:signal-label [&_[cmdk-group-heading]]:px-4 [&_[cmdk-group-heading]]:py-2"
    >
      {items.map(({ label, icon: Icon, hint, run }) => (
        <Command.Item
          key={label}
          value={label}
          onSelect={run}
          className="group flex h-11 cursor-default items-center gap-3 px-4 text-[14px] select-none data-[selected=true]:inverted md:h-9"
        >
          <Icon
            aria-hidden
            className="size-4 text-muted-foreground group-data-[selected=true]:text-background"
          />
          {label}
          {hint !== undefined && <Hint>{hint}</Hint>}
        </Command.Item>
      ))}
    </Command.Group>
  );
}

/** Mounted only while open, so each opening starts with an empty search. */
function PaletteBody({
  close,
  onShowShortcuts,
}: {
  close: () => void;
  onShowShortcuts: () => void;
}) {
  const router = useRouter();
  const { setTheme } = useTheme();
  const [query, setQuery] = useState("");

  const go = (href: string) => () => {
    close();
    router.push(href);
  };
  const theme = (value: string) => () => {
    close();
    setTheme(value);
  };

  return (
    <Command label="Commands" loop className="flex min-h-0 flex-col">
      <Command.Input
        value={query}
        onValueChange={setQuery}
        placeholder="Type a command"
        // 16px on touch stops iOS zooming into the field.
        className="h-12 w-full shrink-0 border-b border-border bg-transparent px-4 text-[15px] outline-none placeholder:text-muted-foreground focus:border-foreground pointer-coarse:text-[16px]"
      />
      <Command.List className="min-h-0 overflow-y-auto">
        <Command.Empty className="px-4 py-6 text-[14px] text-muted-foreground">
          No matches for “{query}”
        </Command.Empty>
        <Group
          heading="Go to"
          items={[
            { label: "Home", icon: HouseIcon, hint: "G H", run: go("/") },
            ...MODULES.map((entry, index) => ({
              label: entry.name,
              icon: WrenchIcon,
              hint: index < 9 ? `G ${index + 1}` : undefined,
              run: go(moduleHref(entry)),
            })),
            { label: "Use with agents", icon: TerminalIcon, hint: "G A", run: go("/agents") },
            { label: "Privacy", icon: ShieldCheckIcon, hint: "G P", run: go("/privacy") },
          ]}
        />
        <Group
          heading="Theme"
          items={[
            { label: "Use dark theme", icon: MoonIcon, run: theme("dark") },
            { label: "Use light theme", icon: SunIcon, run: theme("light") },
            { label: "Match system theme", icon: MonitorIcon, run: theme("system") },
          ]}
        />
        <Group
          heading="Help"
          items={[
            { label: "Keyboard shortcuts", icon: KeyboardIcon, hint: "?", run: onShowShortcuts },
          ]}
        />
      </Command.List>
    </Command>
  );
}

export function CommandPalette({
  open,
  onOpenChange,
  onShowShortcuts,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onShowShortcuts: () => void;
}) {
  return (
    <Overlay open={open} onOpenChange={onOpenChange}>
      <OverlayContent side="dialog" title="Commands" hideTitle>
        <PaletteBody close={() => onOpenChange(false)} onShowShortcuts={onShowShortcuts} />
      </OverlayContent>
    </Overlay>
  );
}
