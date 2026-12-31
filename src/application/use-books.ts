"use client";

import { moveBookmark } from "@/domain/books";
import type { Book, DateKey } from "@/domain/entities";
import { useAnalytics } from "./analytics";
import { useBooksData } from "./planner-provider";

export function useBooks() {
  const books = useBooksData();
  const { track } = useAnalytics();
  const report = (next: Book) => {
    const before = books.items.find((book) => book.id === next.id);
    if (!before) track("item_created", { item: "book" });
    if (next.status === "finished" && before?.status !== "finished") track("item_completed", { item: "book" });
  };
  return {
    items: books.items,
    remove: books.remove,
    /** Puts back one that was just deleted. */
    restore: books.save,
    save(book: Book) {
      report(book);
      books.save(book);
    },
    move(book: Book, page: number, today: DateKey) {
      report(moveBookmark(book, page, today));
      books.update(book.id, (current) => moveBookmark(current, page, today));
    },
  };
}
