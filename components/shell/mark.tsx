import { MARK_BARS } from "@/lib/mark";

/** Takes currentColor, so it inverts with whatever holds it. */
export function Mark({ size = 20 }: { size?: number }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 20 20"
      width={size}
      height={size}
      className="shrink-0"
      fill="currentColor"
    >
      {MARK_BARS.map(({ x, w, h }) => (
        <rect key={x} x={x} width={w} height={h} />
      ))}
    </svg>
  );
}

export function Wordmark() {
  return (
    <span className="inline-flex items-center gap-2.5">
      <Mark size={18} />
      <span className="text-[17px] leading-none font-semibold tracking-[-0.03em]">TLKit</span>
    </span>
  );
}
