/** The large title, with at most one inverted key block, and mono facts on the right. */
export function PageHeader({
  title,
  code,
  meta,
}: {
  title: string;
  code?: string;
  meta?: React.ReactNode;
}) {
  return (
    <header className="px-3 pt-6 pb-6 @3xl/main:px-6 @3xl/main:pt-8">
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
        <div className="flex min-w-0 items-end gap-4">
          {/* The padding keeps descenders inside the box that truncate clips. */}
          <h1 className="min-w-0 truncate pb-1 text-[36px] leading-[0.95] font-semibold tracking-[-0.04em] @md/main:text-[44px] @3xl/main:text-[64px]">
            {title}
          </h1>
          {code !== undefined && (
            <span className="inverted data mb-1.5 inline-flex h-6 shrink-0 items-center px-2 text-[12px] font-medium">
              {code}
            </span>
          )}
        </div>
        {meta !== undefined && (
          <p className="data text-[11px] leading-5 tracking-[0.14em] text-muted-foreground uppercase">
            {meta}
          </p>
        )}
      </div>
    </header>
  );
}
