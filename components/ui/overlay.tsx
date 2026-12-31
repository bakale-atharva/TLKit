"use client";

import { Dialog as DialogPrimitive } from "@base-ui/react/dialog";
import { XIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "./button";

export const Overlay = DialogPrimitive.Root;
export const OverlayTrigger = DialogPrimitive.Trigger;

const LAYOUT = {
  dialog:
    "top-[12dvh] left-1/2 max-h-[76dvh] w-[calc(100%-1.5rem)] max-w-[640px] -translate-x-1/2 border data-ending-style:translate-y-1 data-starting-style:translate-y-1",
  left: "inset-y-0 left-0 w-60 border-r data-ending-style:-translate-x-1 data-starting-style:-translate-x-1",
  right:
    "inset-y-0 right-0 w-full max-w-sm border-l data-ending-style:translate-x-1 data-starting-style:translate-x-1",
} as const;

/**
 * A dialog or an edge sheet. Focus is trapped inside and returns on close.
 * It enters from 60% opacity, so it is readable even if nothing animates.
 */
export function OverlayContent({
  side,
  title,
  description,
  hideTitle = false,
  className,
  children,
  ...props
}: Omit<DialogPrimitive.Popup.Props, "title"> & {
  side: keyof typeof LAYOUT;
  title: string;
  description?: string;
  /** Keep the title for screen readers only, when the content already opens with its own heading. */
  hideTitle?: boolean;
}) {
  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Backdrop className="fixed inset-0 z-50 bg-black/60" />
      <DialogPrimitive.Popup
        className={cn(
          "fixed z-50 flex flex-col border-rule bg-popover text-popover-foreground transition-[opacity,translate] duration-200 ease-out-expo outline-none data-ending-style:opacity-0 data-starting-style:opacity-60",
          LAYOUT[side],
          className,
        )}
        {...props}
      >
        <div
          className={
            hideTitle ? "sr-only" : "flex items-start justify-between gap-4 border-b border-rule p-4"
          }
        >
          <div>
            <DialogPrimitive.Title className="text-[17px] leading-6 font-semibold tracking-[-0.02em]">
              {title}
            </DialogPrimitive.Title>
            {description !== undefined && (
              <DialogPrimitive.Description className="mt-1 text-[14px] leading-6 text-muted-foreground">
                {description}
              </DialogPrimitive.Description>
            )}
          </div>
          {!hideTitle && (
            <DialogPrimitive.Close
              aria-label="Close"
              render={<Button variant="ghost" size="icon" className="-mt-1.5 -mr-1.5" />}
            >
              <XIcon aria-hidden />
            </DialogPrimitive.Close>
          )}
        </div>
        {children}
      </DialogPrimitive.Popup>
    </DialogPrimitive.Portal>
  );
}
