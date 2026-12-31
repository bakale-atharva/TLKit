"use client";

import { Show, UserButton } from "@clerk/nextjs";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { CLERK_ENABLED } from "@/lib/clerk";
import { cn } from "@/lib/utils";

export function AccountControls({ variant }: { variant: "top" | "sidebar" }) {
  if (!CLERK_ENABLED) return null;

  if (variant === "top") {
    return (
      <div className="flex items-center">
        <Show when="signed-out">
          <Link
            href="/sign-in"
            className={cn(
              buttonVariants({ variant: "outline", size: "sm" }),
              "h-[38px] rounded-none font-normal md:h-8",
            )}
          >
            Sign in
          </Link>
        </Show>
        <Show when="signed-in">
          <div className="flex h-8 items-center">
            <UserButton />
          </div>
        </Show>
      </div>
    );
  }

  return (
    <div className="border-t border-sidebar-border p-2">
      <Show when="signed-out">
        <Link
          href="/sign-in"
          className={cn(buttonVariants({ variant: "outline", size: "sm" }), "w-full rounded-none")}
        >
          Sign in to sync voice
        </Link>
      </Show>
      <Show when="signed-in">
        <div className="flex min-h-10 items-center px-1">
          <UserButton showName />
        </div>
      </Show>
    </div>
  );
}
