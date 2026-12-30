import type { Metadata } from "next";
import { HabitsPage } from "@/features/habits/habits-page";

export const metadata: Metadata = { title: "Habits" };

// The data lives in the browser: the server can't prerender this page to validate it.
export const instant = false;

export default function Page() {
  return <HabitsPage />;
}
