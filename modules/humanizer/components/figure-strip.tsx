import { padCount } from "@/lib/format";

type Cell = {
  label: string;
  value: string;
  alert?: boolean;
};

export function FigureStrip({
  sentences,
  edits,
  flags,
  facts,
  factsKept,
  hasRun,
}: {
  sentences: number;
  edits: number;
  flags: number;
  facts: number;
  factsKept: boolean;
  hasRun: boolean;
}) {
  const cells: Cell[] = [
    { label: "Sentences", value: hasRun ? padCount(sentences) : "—" },
    { label: "Edits", value: hasRun ? padCount(edits) : "—" },
    { label: "Flags", value: hasRun ? padCount(flags) : "—" },
    {
      label: "Facts kept",
      value: !hasRun
        ? "—"
        : factsKept
          ? `${padCount(facts)}/${padCount(facts)}`
          : `00/${padCount(facts)}`,
      alert: hasRun && !factsKept,
    },
  ];

  return (
    <dl className="grid grid-cols-2 border-y border-rule @3xl/main:grid-cols-4">
      {cells.map((cell, index) => (
        <div
          key={cell.label}
          className={`px-3 py-4 @3xl/main:px-6 ${
            index % 2 === 0 ? "border-r border-rule" : "@3xl/main:border-r"
          } ${index < 2 ? "border-b border-rule @3xl/main:border-b-0" : ""} ${
            index === 3 ? "@3xl/main:border-r-0" : ""
          }`}
        >
          <dt className="signal-label">{cell.label}</dt>
          <dd
            className={`data mt-3 text-[28px] leading-none tracking-[-0.02em] ${
              cell.alert ? "text-destructive" : ""
            }`}
          >
            {cell.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}
