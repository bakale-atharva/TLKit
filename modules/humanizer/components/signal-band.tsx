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
          <svg
            aria-hidden
            viewBox={`0 0 ${slots} 100`}
            preserveAspectRatio="none"
            className="absolute inset-0 size-full text-foreground"
          >
            {before.map((words, index) => {
              const height = Math.max(8, Math.round((words / peak) * 92));
              return (
                <rect
                  key={`b-${index}`}
                  x={index + 0.08}
                  y={100 - height}
                  width={0.38}
                  height={height}
                  fill="currentColor"
                  opacity={0.55}
                />
              );
            })}
            {after.map((words, index) => {
              const height = Math.max(8, Math.round((words / peak) * 92));
              return (
                <rect
                  key={`a-${index}`}
                  x={index + 0.52}
                  y={100 - height}
                  width={0.38}
                  height={height}
                  fill="currentColor"
                />
              );
            })}
          </svg>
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
