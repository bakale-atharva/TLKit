"use client";

import { MoonIcon, SunIcon } from "lucide-react";
import { useTheme } from "next-themes";
import { useMounted } from "@/lib/use-mounted";

const THEMES = [
  { value: "dark", label: "Dark theme", icon: MoonIcon },
  { value: "light", label: "Light theme", icon: SunIcon },
] as const;

/** The theme on screen is the inverted cell. */
export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const mounted = useMounted();
  return (
    <div role="group" aria-label="Theme" className="flex border border-rule">
      {THEMES.map(({ value, label, icon: Icon }) => {
        const active = mounted && resolvedTheme === value;
        return (
          <button
            key={value}
            type="button"
            aria-label={label}
            aria-pressed={active}
            title={label}
            onClick={() => setTheme(value)}
            className={`grid size-9 place-items-center md:size-[30px] ${
              active ? "inverted" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <Icon aria-hidden className="size-3.5" />
          </button>
        );
      })}
    </div>
  );
}
