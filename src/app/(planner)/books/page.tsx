import type { Metadata } from "next";
import { BooksPage } from "@/features/books/books-page";

export const metadata: Metadata = { title: "Books" };

// The data lives in the browser: the server can't prerender this page to validate it.
export const instant = false;

export default function Page() {
  return <BooksPage />;
}
