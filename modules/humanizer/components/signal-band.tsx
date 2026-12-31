import { padCount } from "@/lib/format";

export function SignalBand({
  before,
  after,
}: {
  before: readonly number[];
  after: readonly number[];
}) {
  const slots = Math.max(before.length, after.length);
  const peak = Math.max(12, ...before, ...after);
  const hasData = slots > 0;

  const summary = hasData
    ? `Sentence length signal: ${before.length} sentences before, ${after.length} sentences after.`
    : "Sentence length signal: waiting for text.";

  return (
    <figure aria-label={summary} className="px-3 @3xl/main:px-6">
      <div className="relative h-16 overflow-hidden border-y border-rule">
        <div
          aria-hidden
          className="absolute inset-0 opacity-40"
          style={{
            background: "repeating-linear-gradient(90deg, var(--border) 0 1px, transparent 1px 6px)",
          }}
        />
        {hasData && (
          <div
            aria-hidden
            className={`relative flex size-full items-end gap-0.5 ${
              slots > 1 ? "justify-between" : "justify-start"
            }`}
          >
            {Array.from({ length: slots }, (_, index) => {
              const b = before[index];
              const a = after[index];
              return (
                <span key={index} className="flex h-full items-end gap-[2px]">
                  {b !== undefined && (
                    <span
                      className="w-[3px] bg-foreground opacity-55"
                      style={{ height: `${Math.max(8, Math.round((b / peak) * 94))}%` }}
                    />
                  )}
                  {a !== undefined && (
                    <span
                      className="w-[3px] bg-foreground"
                      style={{ height: `${Math.max(8, Math.round((a / peak) * 94))}%` }}
                    />
                  )}
                </span>
              );
            })}
          </div>
        )}
      </div>
      <figcaption className="signal-label flex justify-between pt-2 text-[10px]">
        <span>{hasData ? "S01" : "NO SIGNAL"}</span>
        <span className="text-foreground">
          {hasData ? "BEFORE 55% · AFTER 100%" : "PASTE TEXT TO MEASURE"}
        </span>
        <span>{hasData ? `S${padCount(slots)}` : "00"}</span>
      </figcaption>
    </figure>
  );
}
