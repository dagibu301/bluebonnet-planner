import type { Book, DateKey } from "./entities";

/** Mueve el separador y ajusta el estado: llegar a la última página termina el libro. */
export function moveBookmark(book: Book, page: number, today: DateKey): Book {
  const next = Math.max(0, Math.min(book.pages, Math.round(page)));
  if (next >= book.pages) {
    return { ...book, page: book.pages, status: "terminado", finishedOn: book.finishedOn ?? today };
  }
  return { ...book, page: next, status: "leyendo", finishedOn: null };
}

export function setBookStatus(book: Book, status: Book["status"], today: DateKey): Book {
  if (status === "terminado") return moveBookmark(book, book.pages, today);
  const page = status === "pendiente" || book.page >= book.pages ? 0 : book.page;
  return { ...book, status, page, finishedOn: null };
}
