import { SignUp } from "@clerk/nextjs";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { EmptyState } from "@/components/empty-state";
import { Wordmark } from "@/components/shell/mark";
import { buttonVariants } from "@/components/ui/button";
import { CLERK_ENABLED } from "@/lib/clerk";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Create account" };

export function generateStaticParams() {
  return [{ "sign-up": [] }];
}

export default function SignUpPage() {
  if (!CLERK_ENABLED) {
    return (
      <div className="px-3 py-12 @3xl/main:px-6">
        <EmptyState
          title="Sign-in is not configured"
          body="This instance runs without accounts. Every tool and local voice profile works without signing in."
          action={
            <Link
              href="/tools/humanizer"
              className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
            >
              Open Humanizer
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <div className="mx-auto flex w-full max-w-[420px] flex-col items-start px-3 py-10 @3xl/main:px-6">
      <Wordmark />
      <p className="mt-3 text-[14px] leading-6 text-muted-foreground">
        Optional account for syncing your voice profile across devices.
      </p>
      <div className="mt-6 w-full">
        <Suspense fallback={<div className="h-80 border border-rule bg-muted animate-pulse" />}>
          <SignUp
            path="/sign-up"
            routing="path"
            signInUrl="/sign-in"
            fallbackRedirectUrl="/tools/humanizer"
          />
        </Suspense>
      </div>
    </div>
  );
}
