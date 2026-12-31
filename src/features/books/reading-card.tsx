"use client";

import { useState, type CSSProperties } from "react";
import { useI18n } from "@/application/use-i18n";
import { Button } from "@/components/ui";
import type { Book } from "@/domain/entities";
import { BookCover } from "./book-cover";

/** Current book, with a bookmark you drag to the page you're on. */
export function ReadingCard({
  book,
  onMove,
  onOpen,
}: {
  book: Book;
  onMove: (page: number) => void;
  onOpen?: () => void;
}) {
  const { t } = useI18n();
  // While dragging it only changes here; it is saved on release.
  const [dragging, setDragging] = useState<number | null>(null);
  const page = dragging ?? book.page;
  const commit = () => {
    if (dragging !== null) onMove(dragging);
    setDragging(null);
  };
  return (
    <article className="flex gap-5">
      {onOpen ? (
        <button type="button" data-track="edit_book" onClick={onOpen} aria-label={t.common.edit(book.title)} className="shrink-0 self-start text-left">
          <BookCover book={book} className="w-28 sm:w-32" />
        </button>
      ) : (
        <BookCover book={book} className="w-28 self-start sm:w-32" />
      )}
      <div className="flex min-w-0 flex-1 flex-col">
        <h3 className="font-display text-xl leading-tight break-words">{book.title}</h3>
        {book.author && <p className="text-soft">{book.author}</p>}
        <p className="mt-auto pt-3">
          {t.books.page} <strong>{page}</strong> {t.books.pageOf(book.pages)}
        </p>
        <input
          type="range"
          min={0}
          max={book.pages}
          value={page}
          aria-label={t.books.bookmark(book.title)}
          onChange={(e) => setDragging(Number(e.target.value))}
          onPointerUp={commit}
          onKeyUp={commit}
          onBlur={commit}
          style={{ "--filled": `${(100 * page) / Math.max(1, book.pages)}%` } as CSSProperties}
          className="h-11 w-full cursor-grab accent-(--accent) active:cursor-grabbing"
        />
        <div className="flex flex-wrap gap-2">
          <Button data-track="book_plus_ten" onClick={() => onMove(book.page + 10)}>{t.books.plusTen}</Button>
          <Button data-track="book_finish" onClick={() => onMove(book.pages)}>{t.books.finish}</Button>
        </div>
      </div>
    </article>
  );
}
