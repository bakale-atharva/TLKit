import { ArrowRightIcon } from "lucide-react";
import Link from "next/link";
import { PageHeader } from "@/components/page-header";
import { padCount } from "@/lib/format";
import { moduleHref, MODULES } from "@/modules/registry";

const COLUMNS =
  "grid grid-cols-[36px_minmax(0,1fr)_auto] gap-3 @3xl/main:grid-cols-[36px_160px_minmax(0,1fr)_96px_16px] @3xl/main:gap-4";
const MUTED = "text-muted-foreground group-focus-visible:text-background";

export default function HomePage() {
  return (
    <>
      <PageHeader title="Tools" meta="Free / no account" />
      <section aria-labelledby="tools-heading" className="mb-12 border-t border-rule">
        <h2 id="tools-heading" className="signal-label px-3 pt-4 pb-3 @3xl/main:px-6">
          <span className="text-foreground">Tools</span>{" "}
          <span aria-hidden>/ {padCount(MODULES.length)}</span>
        </h2>
        <ul className="border-t border-border">
          {MODULES.map((entry) => (
            <li key={entry.slug}>
              <Link
                href={moduleHref(entry)}
                data-row
                className={`group min-h-11 items-center border-b border-border px-3 py-2.5 text-[14px] leading-6 hover:bg-tile focus-visible:bg-foreground focus-visible:text-background focus-visible:outline-none @3xl/main:min-h-10 @3xl/main:px-6 @3xl/main:py-2 ${COLUMNS}`}
              >
                <span className={`data text-[12px] ${MUTED}`}>{entry.code}</span>
                <span className="font-medium">{entry.name}</span>
                <span
                  className={`data text-[11px] tracking-[0.14em] uppercase @3xl/main:order-1 ${MUTED}`}
                >
                  {entry.status}
                </span>
                <span
                  className={`col-span-2 col-start-2 @3xl/main:col-span-1 @3xl/main:col-start-auto @3xl/main:truncate ${MUTED}`}
                >
                  {entry.description}
                </span>
                <ArrowRightIcon
                  aria-hidden
                  className={`hidden size-4 @3xl/main:order-2 @3xl/main:block ${MUTED}`}
                />
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
