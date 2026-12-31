"use client";

import { CommandIcon, MenuIcon } from "lucide-react";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { useCommandCenter } from "@/components/commands/command-center";
import { Button } from "@/components/ui/button";
import { CommandKeys, Hint } from "@/components/ui/kbd";
import { Overlay, OverlayContent, OverlayTrigger } from "@/components/ui/overlay";
import { findModule } from "@/modules/registry";
import { AccountControls } from "./account-controls";
import { SidebarContent } from "./sidebar";
import { ThemeToggle } from "./theme-toggle";

/** Below the md viewport the sidebar lives in this sheet. */
function NavigationSheet() {
  const [open, setOpen] = useState(false);
  return (
    <Overlay open={open} onOpenChange={setOpen}>
      <OverlayTrigger
        aria-label="Open navigation"
        render={<Button variant="ghost" size="icon" className="-ml-1.5 md:hidden" />}
      >
        <MenuIcon aria-hidden />
      </OverlayTrigger>
      <OverlayContent side="left" title="Navigation" hideTitle className="md:hidden">
        <SidebarContent onNavigate={() => setOpen(false)} />
      </OverlayContent>
    </Overlay>
  );
}

export function TopStrip() {
  const { openCommands } = useCommandCenter();
  const pathname = usePathname();
  const place =
    pathname === "/"
      ? "Home"
      : pathname === "/agents"
        ? "Use with agents"
        : pathname === "/privacy"
          ? "Privacy"
          : pathname.startsWith("/sign-in")
          ? "Sign in"
          : pathname.startsWith("/sign-up")
            ? "Create account"
            : findModule(pathname)?.name;
  return (
    <header className="@container/top sticky top-0 z-40 shrink-0 border-b border-rule bg-background">
      <div className="flex h-12 items-center gap-2 px-3 @3xl/top:px-6">
        <NavigationSheet />
        <span className="signal-label hidden @md/top:inline">Toolkit</span>
        {place !== undefined && (
          <>
            <span aria-hidden className="data hidden text-[14px] text-faint @md/top:inline">
              /
            </span>
            <span className="truncate text-[13.5px] font-medium">{place}</span>
          </>
        )}
        <div className="ml-auto flex items-center gap-2">
          <ThemeToggle />
          <AccountControls variant="top" />
          <Button
            variant="outline"
            size="sm"
            onClick={openCommands}
            aria-keyshortcuts="Meta+K Control+K"
            className="h-[38px] rounded-none font-normal md:h-8"
          >
            <CommandIcon aria-hidden />
            <span className="sr-only @md/top:not-sr-only">Commands</span>
            <span className="hidden @xl/top:inline">
              <Hint>
                <CommandKeys />
              </Hint>
            </span>
          </Button>
        </div>
      </div>
    </header>
  );
}
