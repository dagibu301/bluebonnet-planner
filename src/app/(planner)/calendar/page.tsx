import type { Metadata } from "next";
import { CalendarPage } from "@/features/calendar/calendar-page";

export const metadata: Metadata = { title: "Calendar" };

// The data lives in the browser: the server can't prerender this page to validate it.
export const instant = false;

export default function Page() {
  return <CalendarPage />;
}
