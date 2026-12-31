"use client";

import { ArrowLeft, Pin, Plus, Search, Trash2 } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { useAnalytics } from "@/application/analytics";
import { useNotesData } from "@/application/planner-provider";
import { useI18n } from "@/application/use-i18n";
import { useToast } from "@/components/toaster";
import { Button, cx, Empty, IconButton, newId } from "@/components/ui";
import { toDateKey } from "@/domain/dates";
import type { Note } from "@/domain/entities";
import { PageHeader } from "@/features/scene/shell";

export const newNote = (patch: Partial<Note> = {}): Note => {
  const now = new Date().toISOString();
  return { id: newId(), title: "", body: "", pinned: false, createdAt: now, updatedAt: now, ...patch };
};
export const noteTitle = (note: Note) =>
  note.title.trim() || note.body.trim().split("\n")[0].slice(0, 80);

const plain = (text: string) =>
  text.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();

export function NotesPage() {
  const { t, f } = useI18n();
  const notes = useNotesData();
  const { track } = useAnalytics();
  const toast = useToast();
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const list = notes.items
    .filter((n) => plain(`${n.title} ${n.body}`).includes(plain(query.trim())))
    .sort((a, b) => Number(b.pinned) - Number(a.pinned) || b.updatedAt.localeCompare(a.updatedAt));
  const selected = notes.items.find((n) => n.id === selectedId);
  // With room for two columns, the first note is shown; on phones the list comes first.
  const shown = selected ?? list[0];

  const create = () => {
    const note = newNote();
    notes.save(note);
    track("item_created", { item: "note" });
    setQuery("");
    setSelectedId(note.id);
  };
  const add = (
    <Button tone="primary" data-track="add_note" onClick={create}>
      <Plus size={18} aria-hidden /> {t.notes.add}
    </Button>
  );

  return (
    <>
      <PageHeader title={t.nav.notes}>{notes.items.length > 0 && add}</PageHeader>
      {notes.items.length === 0 ? (
        <Empty title={t.notes.empty} action={add}>
          {t.notes.emptyText}
        </Empty>
      ) : (
        <div className="grid gap-5 md:grid-cols-[300px_minmax(0,1fr)]">
          <div className={cx(selected && "max-md:hidden")}>
            <label className="relative mb-3 block">
              <Search size={18} className="absolute top-1/2 left-3.5 -translate-y-1/2 text-soft" aria-hidden />
              <input
                type="search"
                className="field pl-10!"
                aria-label={t.notes.search}
                placeholder={t.notes.searchHint}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </label>
            {list.length === 0 && <p className="px-2 text-soft">{t.notes.noMatch(query)}</p>}
            <ul className="grid gap-1">
              {list.map((note) => (
                <li key={note.id}>
                  <button
                    type="button"
                    aria-current={note.id === shown?.id || undefined}
                    onClick={() => setSelectedId(note.id)}
                    className="w-full rounded-xl px-4 py-3 text-left hover:bg-surface md:aria-[current=true]:bg-surface md:aria-[current=true]:ring-2 md:aria-[current=true]:ring-accent"
                  >
                    <span className="flex items-center gap-1.5 font-semibold">
                      {note.pinned && <Pin size={14} className="shrink-0 fill-current" aria-label={t.notes.pinned} />}
                      <span className="truncate">{noteTitle(note) || t.notes.untitled}</span>
                    </span>
                    <span className="block truncate text-sm text-soft">
                      {f.shortDate(toDateKey(new Date(note.updatedAt)))}
                      {note.title.trim() && note.body.trim() && `: ${note.body.trim().split("\n")[0]}`}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
          <div className={cx("min-w-0", !selected && "max-md:hidden")}>
            {shown ? (
              <NoteEditor
                key={shown.id}
                note={shown}
                focus={shown === selected}
                onChange={(patch) =>
                  notes.update(shown.id, (n) => ({ ...n, ...patch, updatedAt: new Date().toISOString() }))
                }
                onPin={() => notes.update(shown.id, (n) => ({ ...n, pinned: !n.pinned }))}
                onBack={() => setSelectedId(null)}
                onDelete={(note) => {
                  notes.remove(note.id);
                  setSelectedId(null);
                  toast(t.notes.deleted, { label: t.common.undo, run: () => notes.save(note) });
                }}
              />
            ) : (
              <p className="grid min-h-80 place-items-center text-soft">{t.notes.choose}</p>
            )}
          </div>
        </div>
      )}
    </>
  );
}

const SAVE_DELAY = 400;

function NoteEditor({
  note,
  focus,
  onChange,
  onPin,
  onBack,
  onDelete,
}: {
  note: Note;
  /** The person picked it: if it's empty, start writing. */
  focus: boolean;
  onChange: (patch: Pick<Note, "title" | "body">) => void;
  onPin: () => void;
  onBack: () => void;
  onDelete: (note: Note) => void;
}) {
  const { t } = useI18n();
  const [draft, setDraft] = useState({ title: note.title, body: note.body });
  const pending = useRef<{ title: string; body: string } | null>(null);
  const save = useRef(onChange);
  useEffect(() => {
    save.current = onChange;
  });

  const flush = useCallback(() => {
    if (pending.current) save.current(pending.current);
    pending.current = null;
  }, []);

  // Saves when typing stops, when switching notes and when closing the tab.
  useEffect(() => {
    if (!pending.current) return;
    const timer = setTimeout(flush, SAVE_DELAY);
    return () => clearTimeout(timer);
  }, [draft, flush]);
  useEffect(() => {
    window.addEventListener("pagehide", flush);
    return () => {
      window.removeEventListener("pagehide", flush);
      flush();
    };
  }, [flush]);
  const edit = (patch: Partial<typeof draft>) => {
    const next = { ...draft, ...patch };
    pending.current = next;
    setDraft(next);
  };

  return (
    <div className="card flex min-h-[60dvh] flex-col p-3 sm:p-5">
      <div className="mb-2 flex items-center gap-1">
        <IconButton label={t.notes.back} onClick={onBack} className="md:hidden">
          <ArrowLeft size={20} />
        </IconButton>
        <span className="mr-auto" />
        <IconButton label={note.pinned ? t.notes.unpin : t.notes.pin} aria-pressed={note.pinned} data-track="pin_note" onClick={onPin}>
          <Pin size={18} className={cx(note.pinned && "fill-current text-ink")} />
        </IconButton>
        <IconButton
          label={t.notes.deleteNote}
          data-track="delete_note"
          onClick={() => {
            pending.current = null;
            onDelete({ ...note, ...draft });
          }}
        >
          <Trash2 size={18} />
        </IconButton>
      </div>
      <input
        aria-label={t.common.title}
        placeholder={t.common.title}
        maxLength={160}
        autoFocus={focus && !note.title && !note.body}
        value={draft.title}
        onChange={(e) => edit({ title: e.target.value })}
        className="min-h-11 w-full rounded-md bg-transparent px-2 font-display text-3xl placeholder:text-soft"
      />
      <textarea
        aria-label={t.notes.text}
        placeholder={t.notes.textHint}
        value={draft.body}
        onChange={(e) => edit({ body: e.target.value })}
        className="mt-3 w-full flex-1 resize-none rounded-md bg-transparent px-2 text-lg leading-relaxed placeholder:text-soft"
      />
    </div>
  );
}
