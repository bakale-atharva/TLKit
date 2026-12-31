"use client";

import { HouseIcon, SearchIcon, ShieldCheckIcon, TerminalIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCommandCenter } from "@/components/commands/command-center";
import { CommandKeys, Hint } from "@/components/ui/kbd";
import { MODULES, moduleHref } from "@/modules/registry";
import { AccountControls } from "./account-controls";
import { Wordmark } from "./mark";

function NavItem({
  href,
  current,
  onNavigate,
  children,
}: {
  href: string;
  current: boolean;
  onNavigate?: () => void;
  children: React.ReactNode;
}) {
  return (
    <li>
      <Link
        href={href}
        onClick={onNavigate}
        aria-current={current ? "page" : undefined}
        className={`flex h-11 items-center gap-2.5 rounded-sm px-2.5 text-[13.5px] md:h-8 ${
          current ? "inverted font-medium" : "hover:bg-sidebar-accent"
        }`}
      >
        {children}
      </Link>
    </li>
  );
}

/** Shared by the fixed sidebar and the narrow-width sheet, which passes `onNavigate` to close itself. */
export function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const { openCommands } = useCommandCenter();
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex h-12 shrink-0 items-center px-3">
        <Link href="/" onClick={onNavigate} aria-label="TLKit home" className="px-1 py-2">
          <Wordmark />
        </Link>
      </div>
      <div className="px-2 pt-1">
        <button
          type="button"
          onClick={() => {
            onNavigate?.();
            openCommands();
          }}
          aria-keyshortcuts="Meta+K Control+K"
          className="flex h-11 w-full items-center gap-2 border border-sidebar-border px-2.5 text-[13px] text-muted-foreground hover:border-input md:h-8"
        >
          <SearchIcon aria-hidden className="size-3.5" />
          Search
          <Hint className="opacity-100">
            <CommandKeys />
          </Hint>
        </button>
      </div>
      <nav aria-label="Main" className="min-h-0 flex-1 overflow-y-auto px-2 py-2">
        <ul className="grid gap-px">
          <NavItem href="/" current={pathname === "/"} onNavigate={onNavigate}>
            <HouseIcon
              aria-hidden
              className={`size-4 ${pathname === "/" ? "" : "text-muted-foreground"}`}
            />
            Home
            <Hint>G H</Hint>
          </NavItem>
        </ul>
        <h2 id="nav-tools" className="signal-label px-2.5 pt-6 pb-3">
          Tools
        </h2>
        <ul aria-labelledby="nav-tools" className="grid gap-px">
          {MODULES.map((entry) => {
            const href = moduleHref(entry);
            const current = pathname === href;
            return (
              <NavItem key={entry.slug} href={href} current={current} onNavigate={onNavigate}>
                {entry.name}
                <span
                  aria-hidden
                  className={`data ml-auto text-[11px] ${current ? "" : "text-muted-foreground"}`}
                >
                  {entry.code}
                </span>
              </NavItem>
            );
          })}
        </ul>
        <h2 id="nav-connect" className="signal-label px-2.5 pt-6 pb-3">
          Connect
        </h2>
        <ul aria-labelledby="nav-connect" className="grid gap-px">
          <NavItem href="/agents" current={pathname === "/agents"} onNavigate={onNavigate}>
            <TerminalIcon
              aria-hidden
              className={`size-4 ${pathname === "/agents" ? "" : "text-muted-foreground"}`}
            />
            Use with agents
            <Hint>G A</Hint>
          </NavItem>
          <NavItem href="/privacy" current={pathname === "/privacy"} onNavigate={onNavigate}>
            <ShieldCheckIcon
              aria-hidden
              className={`size-4 ${pathname === "/privacy" ? "" : "text-muted-foreground"}`}
            />
            Privacy
            <Hint>G P</Hint>
          </NavItem>
        </ul>
      </nav>
      <AccountControls variant="sidebar" />
    </div>
  );
}
