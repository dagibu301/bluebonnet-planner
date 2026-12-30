import type { Metadata } from "next";
import { NotesPage } from "@/features/notes/notes-page";

export const metadata: Metadata = { title: "Notes" };

// The data lives in the browser: the server can't prerender this page to validate it.
export const instant = false;

export default function Page() {
  return <NotesPage />;
}
