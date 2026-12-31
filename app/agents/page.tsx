import type { Metadata } from "next";
import { AgentsSetup } from "@/components/agents-setup";
import { PageHeader } from "@/components/page-header";

export const metadata: Metadata = { title: "Use with agents" };

export default function AgentsPage() {
  return (
    <>
      <PageHeader title="Use with agents" code="MCP" meta="02 TOOLS · STDIO + HTTP" />
      <AgentsSetup />
    </>
  );
}
