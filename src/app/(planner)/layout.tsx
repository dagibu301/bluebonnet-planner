import type { Metadata } from "next";
import { PlannerRoot } from "./planner-root";

// Without a person's data these pages are empty, so they aren't worth listing. The landing pages say otherwise.
export const metadata: Metadata = { robots: { index: false, follow: true } };

export default function PlannerLayout({ children }: { children: React.ReactNode }) {
  return <PlannerRoot>{children}</PlannerRoot>;
}
