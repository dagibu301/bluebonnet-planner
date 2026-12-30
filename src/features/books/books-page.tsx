"use client";

import { Plus } from "lucide-react";
import { useState } from "react";
import { useBooksData } from "@/application/planner-provider";
import { useI18n } from "@/application/use-i18n";
import { useNow } from "@/application/use-now";
import { useToast } from "@/components/toaster";
import { Button, Empty } from "@/components/ui";
import { moveBookmark } from "@/domain/books";
import { toDateKey } from "@/domain/dates";
import type { Book } from "@/domain/entities";
import { PageHeader } from "@/features/scene/shell";
import { BookSpine } from "./book-cover";
import { BookEditor } from "./book-editor";
import { ReadingCard } from "./reading-card";

export function BooksPage() {
  const { t } = useI18n();
  const books = useBooksData();
  const toast = useToast();
  const today = toDateKey(useNow());
  const [editing, setEditing] = useState<Book | "new" | null>(null);

  const by = (status: Book["status"]) => books.items.filter((b) => b.status === status);
  const reading = by("leyendo");
  const pending = by("pendiente");
  const finished = by("terminado").sort((a, b) => (b.finishedOn ?? "").localeCompare(a.finishedOn ?? ""));
  const year = today.slice(0, 4);
  const thisYear = finished.filter((b) => b.finishedOn?.startsWith(year)).length;

  const add = (
    <Button tone="primary" onClick={() => setEditing("new")}>
      <Plus size={18} aria-hidden /> {t.books.add}
    </Button>
  );

  return (
    <>
      <PageHeader title={t.nav.books}>{books.items.length > 0 && add}</PageHeader>
      {books.items.length === 0 ? (
        <Empty title={t.books.empty} action={add}>
          {t.books.emptyText}
        </Empty>
      ) : (
        <div className="grid gap-12">
          <section>
            <h2 className="mb-5 font-display text-2xl">{t.books.reading}</h2>
            {reading.length === 0 ? (
              <p className="text-soft">{t.books.noneReading}</p>
            ) : (
              <div className="grid gap-x-12 gap-y-8 lg:grid-cols-2">
                {reading.map((book) => (
                  <ReadingCard
                    key={book.id}
                    book={book}
                    onOpen={() => setEditing(book)}
                    onMove={(page) => books.update(book.id, (b) => moveBookmark(b, page, today))}
                  />
                ))}
              </div>
            )}
          </section>
          <Shelf title={t.books.pending} books={pending} onOpen={setEditing} empty={t.books.pendingEmpty} />
          <Shelf
            title={t.books.finished}
            detail={thisYear > 0 ? t.books.inYear(thisYear, year) : undefined}
            books={finished}
            onOpen={setEditing}
            empty={t.books.finishedEmpty}
          />
        </div>
      )}
      {editing && (
        <BookEditor
          book={editing === "new" ? undefined : editing}
          today={today}
          count={books.items.length}
          onSave={books.save}
          onDelete={
            editing === "new"
              ? undefined
              : () => {
                  books.remove(editing.id);
                  toast(t.books.deleted, { label: t.common.undo, run: () => books.save(editing) });
                }
          }
          onClose={() => setEditing(null)}
        />
      )}
    </>
  );
}

function Shelf({
  title,
  detail,
  books,
  empty,
  onOpen,
}: {
  title: string;
  detail?: string;
  books: Book[];
  empty: string;
  onOpen: (book: Book) => void;
}) {
  return (
    <section>
      <h2 className="font-display text-2xl">{title}</h2>
      {detail && <p className="text-soft">{detail}</p>}
      <div className="scroll-thin flex min-h-24 items-end gap-1 overflow-x-auto px-3 pt-5">
        {books.length === 0 ? (
          <p className="self-center text-soft">{empty}</p>
        ) : (
          books.map((book) => <BookSpine key={book.id} book={book} onClick={() => onOpen(book)} />)
        )}
      </div>
      {/* Repisa de piedra caliza, como las orillas del río. */}
      <div className="h-4 rounded-[4px] border-b-4 border-black/20 bg-(--shelf)" />
    </section>
  );
}
