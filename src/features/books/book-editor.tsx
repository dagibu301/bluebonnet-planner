"use client";

import { useState, type FormEvent } from "react";
import { useI18n } from "@/application/use-i18n";
import { Button, ColorPicker, Dialog, Field, newId, Segmented } from "@/components/ui";
import { moveBookmark, setBookStatus } from "@/domain/books";
import { COLORS, type Book, type DateKey } from "@/domain/entities";

export function BookEditor({
  book,
  today,
  count,
  onSave,
  onDelete,
  onClose,
}: {
  book?: Book;
  today: DateKey;
  count: number;
  onSave: (book: Book) => void;
  onDelete?: () => void;
  onClose: () => void;
}) {
  const { t } = useI18n();
  const [draft, setDraft] = useState<Book>(
    () =>
      book ?? {
        id: newId(), title: "", author: "", pages: 300, page: 0, status: "reading",
        color: COLORS[count % COLORS.length], notes: "", finishedOn: null, addedOn: today,
      },
  );
  const [pages, setPages] = useState(book ? String(book.pages) : "");
  const [page, setPage] = useState(String(draft.page));
  const set = (patch: Partial<Book>) => setDraft((d) => ({ ...d, ...patch }));

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const title = draft.title.trim();
    if (!title) return;
    const base = {
      ...draft,
      title,
      author: draft.author.trim(),
      pages: Math.max(1, Math.round(Number(pages)) || 1),
    };
    onSave(
      base.status === "reading"
        ? moveBookmark(base, Number(page) || 0, today)
        : base.status === book?.status
          ? { ...base, page: base.status === "finished" ? base.pages : 0 }
          : setBookStatus(base, base.status, today),
    );
    onClose();
  };

  return (
    <Dialog title={book ? t.books.editTitle : t.books.add} onClose={onClose}>
      <form onSubmit={submit} className="grid gap-5">
        <Field label={t.common.title}>
          <input className="field" required autoFocus={!book} maxLength={160} value={draft.title} onChange={(e) => set({ title: e.target.value })} />
        </Field>
        <Field label={t.books.author}>
          <input className="field" maxLength={120} value={draft.author} onChange={(e) => set({ author: e.target.value })} />
        </Field>
        <Segmented
          label={t.books.status}
          value={draft.status}
          onChange={(status) => {
            if (status === "reading" && draft.status === "finished") setPage("0");
            set({ status });
          }}
          options={[
            { value: "unread", label: t.books.pending },
            { value: "reading", label: t.books.reading },
            { value: "finished", label: t.books.finished },
          ]}
        />
        <div className="grid grid-cols-2 gap-3">
          <Field label={t.books.pages}>
            <input className="field" type="number" inputMode="numeric" min={1} max={20000} required value={pages} onChange={(e) => setPages(e.target.value)} />
          </Field>
          {draft.status === "reading" && (
            <Field label={t.books.onPage}>
              <input className="field" type="number" inputMode="numeric" min={0} value={page} onChange={(e) => setPage(e.target.value)} />
            </Field>
          )}
        </div>
        <ColorPicker value={draft.color} onChange={(color) => set({ color })} />
        <Field label={t.common.notes}>
          <textarea className="field min-h-24" rows={3} value={draft.notes} onChange={(e) => set({ notes: e.target.value })} />
        </Field>
        <div className="flex flex-wrap justify-end gap-2">
          {onDelete && (
            <Button tone="danger" data-track="delete_book" className="mr-auto" onClick={() => { onDelete(); onClose(); }}>
              {t.common.remove}
            </Button>
          )}
          <Button onClick={onClose}>{t.common.cancel}</Button>
          <Button type="submit" tone="primary">
            {book ? t.common.save : t.common.add}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
