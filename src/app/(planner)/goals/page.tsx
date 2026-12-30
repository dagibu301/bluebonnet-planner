import type { Metadata } from "next";
import { GoalsPage } from "@/features/goals/goals-page";

export const metadata: Metadata = { title: "Goals" };

// The data lives in the browser: the server can't prerender this page to validate it.
export const instant = false;

export default function Page() {
  return <GoalsPage />;
}
