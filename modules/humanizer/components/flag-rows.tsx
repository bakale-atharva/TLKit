import { padCount } from "@/lib/format";
import type { Flag } from "@/modules/humanizer/engine";

export function FlagRows({
  flags,
  hasRun,
}: {
  flags: readonly Flag[];
  hasRun: boolean;
}) {
  if (!hasRun) return null;

  return (
    <section aria-labelledby="flags-heading" className="mt-8">
      <div className="border-b border-rule px-3 pb-3 @3xl/main:px-6">
        <h2 id="flags-heading" className="signal-label flex items-center gap-3">
          <span className="text-foreground">Flags</span>
          <span aria-label={`${flags.length} items`}>/ {padCount(flags.length)}</span>
        </h2>
      </div>

      {flags.length === 0 ? (
        <p className="border-b border-border px-3 py-3 text-[14px] text-muted-foreground @3xl/main:px-6">
          No flags found. Nothing here needs your judgment.
        </p>
      ) : (
        <ol className="flex flex-col">
          {flags.map((flag, index) => (
            <li
              key={`${flag.sentence}-${flag.range.start}-${index}`}
              className="grid min-h-11 grid-cols-[48px_minmax(0,1fr)] items-baseline gap-x-3 gap-y-1 border-b border-border px-3 py-2.5 text-[14px] hover:bg-tile @xl/main:min-h-10 @xl/main:grid-cols-[56px_148px_minmax(0,1fr)] @xl/main:gap-4 @3xl/main:px-6"
            >
              <span className="data text-[12px] text-muted-foreground">
                S{padCount(flag.sentence)}
              </span>
              <span className="font-medium">{flag.label}</span>
              <span className="col-start-2 min-w-0 text-muted-foreground @xl/main:col-start-auto">
                <span className="text-foreground">“{flag.quote}”</span>
                <span> — {flag.advice}</span>
              </span>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
