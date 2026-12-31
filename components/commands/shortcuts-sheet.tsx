"use client";

import { usePathname } from "next/navigation";
import { CommandKeys, HumanizeKeys } from "@/components/ui/kbd";
import { Overlay, OverlayContent } from "@/components/ui/overlay";
import { setSingleKeys, useSingleKeys } from "@/lib/single-keys";
import { MODULES } from "@/modules/registry";

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <tr className="border-b border-border">
      <th scope="row" className="h-10 text-left font-normal">
        {label}
      </th>
      <td className="text-right">
        <kbd className="data text-[12px]">{children}</kbd>
      </td>
    </tr>
  );
}

export function ShortcutsSheet({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const pathname = usePathname();
  const singleKeys = useSingleKeys();
  const onHumanizer = pathname === "/tools/humanizer";

  return (
    <Overlay open={open} onOpenChange={onOpenChange}>
      <OverlayContent
        side="right"
        title="Keyboard shortcuts"
        description="Single keys pause while you type in a field."
      >
        <div className="min-h-0 overflow-y-auto p-4 text-[14px]">
          <table className="w-full">
            <thead className="sr-only">
              <tr>
                <th scope="col">Action</th>
                <th scope="col">Keys</th>
              </tr>
            </thead>
            <tbody>
              <Row label="Open commands">
                <CommandKeys />
              </Row>
              <Row label="Show this list">?</Row>
              {onHumanizer ? (
                <>
                  <Row label="Humanize text">
                    <HumanizeKeys />
                  </Row>
                  <Row label="Next edit">J</Row>
                  <Row label="Previous edit">K</Row>
                  <Row label="Undo selected edit">U</Row>
                </>
              ) : (
                <>
                  <Row label="Next row">J</Row>
                  <Row label="Previous row">K</Row>
                </>
              )}
              <Row label="Go home">G H</Row>
              <Row label="Use with agents">G A</Row>
              <Row label="Privacy">G P</Row>
              {MODULES.slice(0, 9).map((entry, index) => (
                <Row key={entry.slug} label={`Open ${entry.name}`}>
                  G {index + 1}
                </Row>
              ))}
            </tbody>
          </table>
          <label className="mt-6 flex min-h-11 items-center gap-3">
            <input
              type="checkbox"
              checked={singleKeys}
              onChange={(event) => setSingleKeys(event.target.checked)}
              className="size-4 accent-foreground"
            />
            Use single-key shortcuts
          </label>
        </div>
      </OverlayContent>
    </Overlay>
  );
}
