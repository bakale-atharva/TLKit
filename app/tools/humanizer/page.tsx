import type { Metadata } from "next";
import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";

export const metadata: Metadata = { title: "Humanizer" };

export default function HumanizerPage() {
  return (
    <>
      <PageHeader title="Humanizer" code="HUM" meta="In progress" />
      <div className="px-3 pb-12 @3xl/main:px-6">
        <EmptyState
          title="The humanizer is not ready yet"
          body="It will edit stiff text to sound like you, keep every number, name and quote, and show each change so you can undo it."
        />
      </div>
    </>
  );
}
