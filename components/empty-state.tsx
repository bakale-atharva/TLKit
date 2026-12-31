/** A ruled frame topped by a signal band with nothing on it. */
export function EmptyState({
  title,
  body,
  action,
}: {
  title: string;
  body: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="max-w-xl border border-rule">
      <div
        aria-hidden
        className="h-8 border-b border-rule opacity-60"
        style={{
          background: "repeating-linear-gradient(90deg, var(--border) 0 1px, transparent 1px 6px)",
        }}
      />
      <div className="p-6">
        <h2 className="text-[20px] leading-7 font-semibold tracking-[-0.02em]">{title}</h2>
        <p className="mt-2 max-w-[60ch] text-[14px] leading-6 text-muted-foreground">{body}</p>
        {action !== undefined && <div className="mt-5">{action}</div>}
      </div>
    </div>
  );
}
