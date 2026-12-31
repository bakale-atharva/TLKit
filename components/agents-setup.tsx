"use client";

import { CheckIcon, CopyIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { useMounted } from "@/lib/use-mounted";

function CopyBlock({
  label,
  code,
}: {
  label: string;
  code: string;
}) {
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timer.current !== null) clearTimeout(timer.current);
    };
  }, []);

  async function onCopy() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setError(false);
      if (timer.current !== null) clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), 1600);
    } catch {
      setError(true);
    }
  }

  return (
    <div className="border border-rule">
      <div className="flex h-10 items-center justify-between border-b border-border px-3">
        <span className="signal-label">{label}</span>
        <Button type="button" variant="outline" size="sm" onClick={onCopy}>
          {copied ? <CheckIcon aria-hidden /> : <CopyIcon aria-hidden />}
          {copied ? "Copied" : "Copy"}
        </Button>
      </div>
      <pre className="data overflow-x-auto bg-popover p-3 text-[12px] leading-5">
        <code>{code}</code>
      </pre>
      {error && (
        <p role="alert" className="border-t border-destructive/50 px-3 py-2 text-[13px] text-destructive">
          Clipboard access was blocked. Select and copy the snippet manually.
        </p>
      )}
    </div>
  );
}

const TOOLS = [
  {
    name: "humanizer_rewrite",
    args: "text, preset?, profile?",
    description:
      "Rewrites prose using deterministic rules and a voice profile while preserving numbers, names, quotes, citations, negations, and qualifiers.",
  },
  {
    name: "humanizer_check",
    args: "text, preset?, profile?",
    description:
      "Returns flags (vague claims, unnamed sources, chat leftovers, contrast set-ups, lists of three) and suggested edits without changing the text.",
  },
] as const;

export function AgentsSetup() {
  const mounted = useMounted();
  const origin = mounted ? window.location.origin : "https://your-tlkit-host";
  const endpoint = `${origin}/api/mcp`;

  const httpConfig = JSON.stringify(
    {
      mcpServers: {
        tlkit: {
          type: "http",
          url: endpoint,
        },
      },
    },
    null,
    2,
  );

  const stdioConfig = JSON.stringify(
    {
      mcpServers: {
        tlkit: {
          command: "node",
          args: ["mcp/stdio.ts"],
          cwd: "/path/to/TLKit",
        },
      },
    },
    null,
    2,
  );

  return (
    <div className="pb-12">
      <section className="grid grid-cols-1 gap-6 border-t border-rule px-3 py-8 @3xl/main:grid-cols-[260px_minmax(0,1fr)] @3xl/main:gap-8 @3xl/main:px-6">
        <div>
          <h2 className="text-[17px] leading-6 font-semibold tracking-[-0.02em]">
            Hosted endpoint (HTTP)
          </h2>
          <p className="mt-2 text-[14px] leading-6 text-muted-foreground">
            Connect any MCP client over Streamable HTTP. Text is processed in memory and never stored
            or logged. Calls are capped at 50,000 characters.
          </p>
        </div>
        <div className="grid min-w-0 gap-4">
          <CopyBlock label="Endpoint URL" code={endpoint} />
          <CopyBlock label="MCP client config" code={httpConfig} />
        </div>
      </section>

      <section className="grid grid-cols-1 gap-6 border-t border-rule px-3 py-8 @3xl/main:grid-cols-[260px_minmax(0,1fr)] @3xl/main:gap-8 @3xl/main:px-6">
        <div>
          <h2 className="text-[17px] leading-6 font-semibold tracking-[-0.02em]">
            Local server (stdio)
          </h2>
          <p className="mt-2 text-[14px] leading-6 text-muted-foreground">
            Run TLKit directly on your machine with Node 24+ so drafts stay local. Replace the path
            with your local clone folder.
          </p>
        </div>
        <div className="grid min-w-0 gap-4">
          <CopyBlock label="Command" code="node mcp/stdio.ts" />
          <CopyBlock label="Local MCP config" code={stdioConfig} />
        </div>
      </section>

      <section aria-labelledby="mcp-tools-heading" className="border-t border-rule">
        <div className="border-b border-border px-3 pt-6 pb-3 @3xl/main:px-6">
          <h2 id="mcp-tools-heading" className="signal-label flex items-center gap-3">
            <span className="text-foreground">Tools</span>
            <span aria-label={`${TOOLS.length} items`}>/ 02</span>
          </h2>
        </div>
        <ul className="flex flex-col">
          {TOOLS.map((tool) => (
            <li
              key={tool.name}
              className="grid min-h-11 grid-cols-1 items-baseline gap-2 border-b border-border px-3 py-3 text-[14px] leading-6 hover:bg-tile @3xl/main:grid-cols-[220px_190px_minmax(0,1fr)] @3xl/main:gap-4 @3xl/main:px-6"
            >
              <span className="data text-[12px] font-medium">{tool.name}</span>
              <span className="data text-[12px] text-muted-foreground">{tool.args}</span>
              <span className="text-muted-foreground">{tool.description}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="grid grid-cols-1 gap-6 px-3 py-8 @3xl/main:grid-cols-[260px_minmax(0,1fr)] @3xl/main:gap-8 @3xl/main:px-6">
        <div>
          <h2 className="text-[17px] leading-6 font-semibold tracking-[-0.02em]">
            Voice profile parameter
          </h2>
          <p className="mt-2 text-[14px] leading-6 text-muted-foreground">
            Omitting <code className="data text-[12px] text-foreground">profile</code> uses
            Atharva&apos;s default voice. To use your own, export JSON from the Voice panel and pass
            that object as <code className="data text-[12px] text-foreground">profile</code>.
          </p>
        </div>
        <div className="border border-rule p-4 text-[14px] leading-6 text-muted-foreground">
          Profiles hold only aggregate sentence numbers and counts from TLKit&apos;s fixed word
          list, never sample text. Invalid or oversized profiles return a clear tool error.
        </div>
      </section>
    </div>
  );
}
