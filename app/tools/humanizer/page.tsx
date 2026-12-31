import type { Metadata } from "next";
import { HumanizerWorkspace } from "@/modules/humanizer/components/humanizer-workspace";

export const metadata: Metadata = { title: "Humanizer" };

export default function HumanizerPage() {
  return <HumanizerWorkspace />;
}
