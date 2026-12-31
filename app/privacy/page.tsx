import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/page-header";

export const metadata: Metadata = { title: "Privacy" };

export default function PrivacyPage() {
  return (
    <div className="pb-12">
      <PageHeader title="Privacy" code="PRV" meta="NO DATABASE · NO TRACKING" />

      <section className="grid grid-cols-1 gap-6 border-t border-rule px-3 py-8 @3xl/main:grid-cols-[260px_minmax(0,1fr)] @3xl/main:gap-8 @3xl/main:px-6">
        <div>
          <h2 className="text-[17px] leading-6 font-semibold tracking-[-0.02em]">
            Website (in your browser)
          </h2>
          <p className="mt-2 text-[14px] leading-6 text-muted-foreground">
            The Humanizer engine runs locally inside your browser tab.
          </p>
        </div>
        <div className="max-w-[68ch] space-y-3 text-[14px] leading-6 text-muted-foreground">
          <p className="text-foreground">
            When you humanize a draft or paste samples in the Voice panel on this site, TLKit sends
            zero network requests carrying your text.
          </p>
          <p>
            Sample text pasted into the Voice panel is turned into aggregate statistics in memory
            and discarded right away. Only the resulting numbers (mean sentence length, spread,
            contraction rate, dash rate, and counts from TLKit&apos;s fixed ordinary word list) are
            saved in browser <code className="data text-[12px] text-foreground">localStorage</code>.
          </p>
        </div>
      </section>

      <section className="grid grid-cols-1 gap-6 border-t border-rule px-3 py-8 @3xl/main:grid-cols-[260px_minmax(0,1fr)] @3xl/main:gap-8 @3xl/main:px-6">
        <div>
          <h2 className="text-[17px] leading-6 font-semibold tracking-[-0.02em]">
            Hosted MCP (<code className="data text-[14px]">/api/mcp</code>)
          </h2>
          <p className="mt-2 text-[14px] leading-6 text-muted-foreground">
            Remote agent calls cross the network to run the engine.
          </p>
        </div>
        <div className="max-w-[68ch] space-y-3 text-[14px] leading-6 text-muted-foreground">
          <p className="text-foreground">
            Hosted MCP calls to <code className="data text-[12px]">/api/mcp</code> send the tool
            input text (up to 50,000 characters) and optional voice profile to the server so it can
            compute and return edits and flags.
          </p>
          <p>
            TLKit has no database and disables verbose logs and telemetry on the MCP route, so
            request text is neither stored nor logged by the app. If you prefer text never to leave
            your machine, run the local stdio server (<code className="data text-[12px] text-foreground">node mcp/stdio.ts</code>) listed on{" "}
            <Link href="/agents" className="text-foreground underline">
              Use with agents
            </Link>
            .
          </p>
        </div>
      </section>

      <section className="grid grid-cols-1 gap-6 border-t border-rule px-3 py-8 @3xl/main:grid-cols-[260px_minmax(0,1fr)] @3xl/main:gap-8 @3xl/main:px-6">
        <div>
          <h2 className="text-[17px] leading-6 font-semibold tracking-[-0.02em]">
            Optional account sync
          </h2>
          <p className="mt-2 text-[14px] leading-6 text-muted-foreground">
            Every tool works signed out. Accounts only sync your voice numbers.
          </p>
        </div>
        <div className="max-w-[68ch] space-y-3 text-[14px] leading-6 text-muted-foreground">
          <p>
            If you choose to sign in with Clerk, your validated voice profile JSON (capped at 6 KB)
            is stored in your Clerk account metadata so you can use the same voice across browsers.
            Drafts, humanized results, and sample text are never uploaded.
          </p>
        </div>
      </section>

      <section className="grid grid-cols-1 gap-6 border-t border-rule px-3 py-8 @3xl/main:grid-cols-[260px_minmax(0,1fr)] @3xl/main:gap-8 @3xl/main:px-6">
        <div>
          <h2 className="text-[17px] leading-6 font-semibold tracking-[-0.02em]">
            Public default voice
          </h2>
          <p className="mt-2 text-[14px] leading-6 text-muted-foreground">
            What is committed in the open repository.
          </p>
        </div>
        <div className="max-w-[68ch] space-y-3 text-[14px] leading-6 text-muted-foreground">
          <p>
            The built-in default voice contains only aggregate ratios and counts from a fixed list
            of common openers and plain words. No private messages, names, or projects are included.
          </p>
        </div>
      </section>
    </div>
  );
}
