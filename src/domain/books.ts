import type { Book, DateKey } from "./entities";

/** Moves the bookmark and updates the status: reaching the last page finishes the book. */
export function moveBookmark(book: Book, page: number, today: DateKey): Book {
  const next = Math.max(0, Math.min(book.pages, Math.round(page)));
  if (next >= book.pages) {
    return { ...book, page: book.pages, status: "finished", finishedOn: book.finishedOn ?? today };
  }
  return { ...book, page: next, status: "reading", finishedOn: null };
}

export function setBookStatus(book: Book, status: Book["status"], today: DateKey): Book {
  if (status === "finished") return moveBookmark(book, book.pages, today);
  const page = status === "unread" || book.page >= book.pages ? 0 : book.page;
  return { ...book, status, page, finishedOn: null };
}
