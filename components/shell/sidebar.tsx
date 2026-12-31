"use client";

import { HouseIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { MODULES, moduleHref } from "@/modules/registry";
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
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex h-12 shrink-0 items-center px-3">
        <Link href="/" onClick={onNavigate} aria-label="TLKit home" className="px-1 py-2">
          <Wordmark />
        </Link>
      </div>
      <nav aria-label="Main" className="min-h-0 flex-1 overflow-y-auto px-2 py-2">
        <ul className="grid gap-px">
          <NavItem href="/" current={pathname === "/"} onNavigate={onNavigate}>
            <HouseIcon
              aria-hidden
              className={`size-4 ${pathname === "/" ? "" : "text-muted-foreground"}`}
            />
            Home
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
      </nav>
    </div>
  );
}
