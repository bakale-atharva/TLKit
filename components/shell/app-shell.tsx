import { Suspense } from "react";
import { CommandCenter } from "@/components/commands/command-center";
import { SidebarContent } from "./sidebar";
import { TopStrip } from "./top-strip";

/** A flush sidebar ruled off from the work field, with the top strip above the work. */
export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <CommandCenter>
      <div className="flex min-h-dvh">
        <a
          href="#main"
          className="inverted fixed top-2 left-2 z-50 -translate-y-16 px-3 py-2 text-[14px] font-medium focus:translate-y-0"
        >
          Skip to content
        </a>
        <aside className="sticky top-0 hidden h-dvh w-60 shrink-0 flex-col border-r border-sidebar-border bg-sidebar md:flex">
          <Suspense fallback={<div className="flex-1" />}>
            <SidebarContent />
          </Suspense>
        </aside>
        <div className="flex min-w-0 flex-1 flex-col">
          <Suspense fallback={<header className="h-12 shrink-0 border-b border-rule bg-background" />}>
            <TopStrip />
          </Suspense>
          {/* Layout inside responds to this field's width (`@3xl/main:`), not the viewport's. */}
          <main id="main" tabIndex={-1} className="@container/main min-w-0 flex-1 outline-none">
            {children}
          </main>
        </div>
      </div>
    </CommandCenter>
  );
}
